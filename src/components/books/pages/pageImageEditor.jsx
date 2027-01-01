import PropTypes from 'prop-types';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

// UI Library Imports
import { Box, Button, Center, Group, Modal, Slider, Stack } from "@mantine/core";

// Local imports
import { IconChevronDown, IconChevronUp, IconPage } from '@/components/icons';
import Img from '@/components/img';
import If from '@/components/if';
import { useHotkeys } from '@mantine/hooks';
import { error } from '@/utils/notifications';
//-------------------------------
const max = 1000;
const marks = [{ value: 500 }];
const defaultCropValue = { top: 0, left: 0, right: 0, bottom: 0 };
const minCropSize = 5; // smallest crop region kept, as a % of width/height
const maxCropBoxWidth = 700;
const maxCropBoxHeight = 480;

const clamp = (value, min, maxValue) => Math.min(Math.max(value, min), maxValue);

// Reads the image's natural pixel size: the crop popup sizes its box to the
// same aspect ratio, so its drag handles work directly in percentages with
// no separate pixel<->percent conversion needed.
const getImageDimensions = (url) => new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve({ width: img.naturalWidth, height: img.naturalHeight }));
    img.addEventListener('error', reject);
    img.src = url;
});

// Bakes the crop rectangle (top/left/right/bottom %, relative to the
// image's natural size) into the image itself, returning a new PNG data
// URL -- the crop is applied to the source immediately rather than stored
// as metadata applied later at render time.
const cropImageData = (dataUrl, cropPct, naturalSize) => new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => {
        const { width: fullW, height: fullH } = naturalSize;
        const x = (cropPct.left / 100) * fullW;
        const y = (cropPct.top / 100) * fullH;
        const w = Math.max(1, fullW - x - (cropPct.right / 100) * fullW);
        const h = Math.max(1, fullH - y - (cropPct.bottom / 100) * fullH);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
    });
    img.addEventListener('error', reject);
    img.src = dataUrl;
});

// One draggable handle on an edge of the crop rectangle; dragging it moves
// only that edge's inset (top/left/right/bottom), expressed as a % of the
// crop box, by listening on window so the drag keeps tracking outside the
// small handle itself.
const CropHandle = ({ edge, cropBoxRef, cropDraft, setCropDraft }) => {
    const onPointerDown = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const box = cropBoxRef.current;
        if (!box) return;
        const rect = box.getBoundingClientRect();
        const startX = event.clientX;
        const startY = event.clientY;
        const start = { ...cropDraft };

        const onMove = (moveEvent) => {
            const dxPct = ((moveEvent.clientX - startX) / rect.width) * 100;
            const dyPct = ((moveEvent.clientY - startY) / rect.height) * 100;
            setCropDraft((prev) => {
                const next = { ...prev };
                if (edge === 'left') next.left = clamp(start.left + dxPct, 0, 100 - start.right - minCropSize);
                else if (edge === 'right') next.right = clamp(start.right - dxPct, 0, 100 - start.left - minCropSize);
                else if (edge === 'top') next.top = clamp(start.top + dyPct, 0, 100 - start.bottom - minCropSize);
                else if (edge === 'bottom') next.bottom = clamp(start.bottom - dyPct, 0, 100 - start.top - minCropSize);
                return next;
            });
        };
        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    };

    const horizontal = edge === 'left' || edge === 'right';
    const style = {
        position: 'absolute',
        touchAction: 'none',
        cursor: horizontal ? 'ew-resize' : 'ns-resize',
        background: 'var(--mantine-color-accent-6, var(--mantine-color-blue-6))',
        border: '2px solid white',
        borderRadius: 4,
        ...(horizontal
            ? { top: '50%', [edge]: 0, width: 10, height: 36, transform: `translate(${edge === 'left' ? '-50%' : '50%'}, -50%)` }
            : { left: '50%', [edge]: 0, width: 36, height: 10, transform: `translate(-50%, ${edge === 'top' ? '-50%' : '50%'})` }),
    };

    return <div style={style} onPointerDown={onPointerDown} />;
};

CropHandle.propTypes = {
    edge: PropTypes.oneOf(['top', 'bottom', 'left', 'right']).isRequired,
    cropBoxRef: PropTypes.object.isRequired,
    cropDraft: PropTypes.object.isRequired,
    setCropDraft: PropTypes.func.isRequired,
};
//-------------------------------
// Split/crop toggles live in the main toolbar (process.jsx), which drives
// this component via `ref` (toggleSplit, toggleCrop) and is kept in sync via
// onStateChange -- this component stays the source of truth for the current
// image's editing state. Every change is applied (saved) immediately.
const PageImageEditor = forwardRef(({ t, image, onChange = () => { }, onStateChange = () => { }, zoom, isRtl }, ref) => {
    const [checked, setChecked] = useState(false);
    const [sliderValue, setSliderValue] = useState(Number((max / 2).toFixed()));
    const [sliderValueBottom, setSliderValueBottom] = useState(Number((max / 2).toFixed()));
    const [cropChecked, setCropChecked] = useState(false);
    const [cropValue, setCropValue] = useState(defaultCropValue);
    const boxRef = useRef(null);
    const [baseWidth, setBaseWidth] = useState(null);

    const [cropModalOpened, setCropModalOpened] = useState(false);
    const [cropDraft, setCropDraft] = useState(defaultCropValue);
    const [cropNaturalSize, setCropNaturalSize] = useState(null);
    const cropBoxRef = useRef(null);

    // Measured once per image (not on every container resize) so the displayed size
    // tracks the zoom level the user picked, instead of stretching when the splitter
    // pane is dragged to a new width.
    useEffect(() => {
        setBaseWidth(null);
        const frame = requestAnimationFrame(() => {
            // Box's own clientWidth (while its width is still 'auto', before this
            // sets an explicit pixel width below) already excludes the Stack's
            // padding -- using the parent's clientWidth instead would double count
            // that padding and leave the split sliders short of the image's edges.
            if (boxRef.current) {
                setBaseWidth(boxRef.current.clientWidth);
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [image?.data]);


    // Applies an edit immediately (auto-save) using current state as the
    // baseline, with the just-changed field(s) overridden.
    const commit = (overrides) => {
        const next = {
            split: checked,
            sliderValue,
            sliderValueBottom,
            crop: cropChecked,
            cropValue,
            data: image?.data,
            ...overrides,
        };
        onChange({
            ...image,
            data: next.data,
            split: next.split,
            splitValue: (next.sliderValue / max) * 100,
            splitValueBottom: (next.sliderValueBottom / max) * 100,
            crop: next.crop,
            cropValue: next.cropValue,
        });
    };

    const onChangeSplit = (chk) => {
        setChecked(chk);
        commit({ split: chk });
    };

    // Moving the top slider keeps the line vertical (both ends move together);
    // the bottom slider only moves itself, which is what lets the two ends
    // diverge into a non-vertical (slanted) split line.
    const onChangeSplitValue = (newValue) => {
        setSliderValue(newValue);
        setSliderValueBottom(newValue);
        commit({ sliderValue: newValue, sliderValueBottom: newValue });
    };

    const onChangeSplitValueBottom = (newValue) => {
        setSliderValueBottom(newValue);
        commit({ sliderValueBottom: newValue });
    };

    // Crop is edited in a popup: drag the rectangle's edges to resize it or
    // drag inside it to move it, with no fixed aspect ratio. Always starts
    // from an uncropped selection, since applying bakes the crop into the
    // image itself (see applyCrop) rather than leaving anything to re-edit.
    const openCropEditor = async () => {
        try {
            const size = await getImageDimensions(image.data);
            setCropNaturalSize(size);
        } catch {
            setCropNaturalSize(null);
        }
        setCropDraft(defaultCropValue);
        setCropModalOpened(true);
    };

    const [applyingCrop, setApplyingCrop] = useState(false);

    // Crops are destructive: applying bakes the selected rectangle into the
    // image's own pixels right away (a new PNG), rather than keeping it as
    // separate split/crop metadata for the render worker to apply later.
    const applyCrop = async () => {
        if (!cropNaturalSize) {
            setCropModalOpened(false);
            return;
        }
        setApplyingCrop(true);
        try {
            const newData = await cropImageData(image.data, cropDraft, cropNaturalSize);
            setCropChecked(false);
            setCropValue(defaultCropValue);
            commit({ crop: false, cropValue: defaultCropValue, data: newData });
            setCropModalOpened(false);
        } catch {
            error({ message: t('imageEditor.error') });
        } finally {
            setApplyingCrop(false);
        }
    };

    // Dragging inside the crop rectangle (not on a handle, which stops the
    // event before it gets here) moves the whole selection, keeping its
    // width/height fixed.
    const onCropMoveStart = (event) => {
        event.preventDefault();
        const box = cropBoxRef.current;
        if (!box) return;
        const rect = box.getBoundingClientRect();
        const startX = event.clientX;
        const startY = event.clientY;
        const start = { ...cropDraft };
        const width = 100 - start.left - start.right;
        const height = 100 - start.top - start.bottom;

        const onMove = (moveEvent) => {
            const dxPct = ((moveEvent.clientX - startX) / rect.width) * 100;
            const dyPct = ((moveEvent.clientY - startY) / rect.height) * 100;
            const left = clamp(start.left + dxPct, 0, 100 - width);
            const top = clamp(start.top + dyPct, 0, 100 - height);
            setCropDraft({ left, right: 100 - width - left, top, bottom: 100 - height - top });
        };
        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
    };

    useEffect(() => {
        setChecked(image?.split);
        const topValue = Number((image?.splitValue ? (image.splitValue * max) / 100 : max / 2).toFixed());
        setSliderValue(topValue);
        setSliderValueBottom(Number((image?.splitValueBottom != null ? (image.splitValueBottom * max) / 100 : topValue).toFixed()));
        setCropChecked(Boolean(image?.crop));
        setCropValue(image?.cropValue ?? defaultCropValue);
    }, [image, image?.split, image?.splitValue, image?.splitValueBottom, image?.crop, image?.cropValue]);

    useEffect(() => {
        onStateChange({ checked, cropChecked });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [checked, cropChecked]);

    useImperativeHandle(ref, () => ({
        toggleSplit: () => onChangeSplit(!checked),
        toggleCrop: () => openCropEditor(),
    }));

    //------------------------------------------------------

    useHotkeys([
        [isRtl ? 'mod+shift+ArrowLeft' : 'mod+shift+ArrowRight', () => checked && onChangeSplitValue(sliderValue + 10)],
        [isRtl ? 'mod+shift+ArrowRight' : 'mod+shift+ArrowLeft', () => checked && onChangeSplitValue(sliderValue - 10)],
        ['mod+shift+D', () => onChangeSplit(!checked)],
    ])
    //------------------------------------------------------


    if (!image) return;

    const icon = <Center h={450}><IconPage width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;
    const displayWidth = baseWidth ? `${baseWidth * zoom / 100}px` : 'auto';

    const topPct = sliderValue * 100 / max;
    const bottomPct = sliderValueBottom * 100 / max;
    const topSvgX = isRtl ? 100 - topPct : topPct;
    const bottomSvgX = isRtl ? 100 - bottomPct : bottomPct;

    return (
        <Stack p="md" style={{ flex: 1, overflow: 'hidden' }}>
            <Box ref={boxRef} style={{ flex: 1, width: displayWidth, position: 'relative' }} >
                <If condition={checked}>
                    <Slider min={0} max={max} marks={marks} color="accent"
                        thumbChildren={<IconChevronDown height={14} />}
                        thumbSize={18}
                        onChange={onChangeSplitValue}
                        value={typeof sliderValue === 'number' ? sliderValue : 0} />
                </If>
                <svg style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    visibility: checked ? 'visible' : 'hidden',
                    pointerEvents: 'none',
                    zIndex: 1000
                }} viewBox="0 0 100 100" preserveAspectRatio="none">
                    <line x1={topSvgX} y1={0} x2={bottomSvgX} y2={100} stroke="magenta" strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
                </svg>
                <div style={{
                    position: 'absolute',
                    left: `${cropValue.left}%`,
                    right: `${cropValue.right}%`,
                    top: `${cropValue.top}%`,
                    bottom: `${cropValue.bottom}%`,
                    border: '2px dashed lime',
                    visibility: cropChecked ? 'visible' : 'hidden',
                    pointerEvents: 'none',
                    zIndex: 999
                }} />
                <Img src={image?.data}
                    radius="0"
                    fallback={icon}
                    height="auto"
                    width="auto"
                    fit={null}
                    style={{ width: displayWidth }}
                />

                <If condition={checked}>
                    <Slider min={0} max={max} marks={marks} color="accent"
                        thumbChildren={<IconChevronUp height={14} />}
                        thumbSize={18}
                        onChange={onChangeSplitValueBottom}
                        value={typeof sliderValueBottom === 'number' ? sliderValueBottom : 0} />
                </If>
            </Box>
            <Modal opened={cropModalOpened} onClose={() => setCropModalOpened(false)} title={t('book.actions.crop.title')} size="lg">
                <Stack>
                    {cropModalOpened && (() => {
                        const aspect = cropNaturalSize ? cropNaturalSize.width / cropNaturalSize.height : 1;
                        let boxWidth = maxCropBoxWidth;
                        let boxHeight = boxWidth / aspect;
                        if (boxHeight > maxCropBoxHeight) {
                            boxHeight = maxCropBoxHeight;
                            boxWidth = boxHeight * aspect;
                        }
                        return (
                            <Box ref={cropBoxRef} mx="auto" style={{
                                position: 'relative',
                                width: boxWidth,
                                height: boxHeight,
                                maxWidth: '100%',
                                overflow: 'hidden',
                                backgroundColor: 'var(--paper-deep)',
                            }}>
                                <Img src={image?.data} radius="0" fallback={null} height="100%" width="100%" fit={null} style={{ width: '100%', height: '100%' }} />
                                <div onPointerDown={onCropMoveStart} style={{
                                    position: 'absolute',
                                    left: `${cropDraft.left}%`,
                                    right: `${cropDraft.right}%`,
                                    top: `${cropDraft.top}%`,
                                    bottom: `${cropDraft.bottom}%`,
                                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
                                    border: '2px dashed white',
                                    cursor: 'move',
                                    touchAction: 'none',
                                }}>
                                    <CropHandle edge="top" cropBoxRef={cropBoxRef} cropDraft={cropDraft} setCropDraft={setCropDraft} />
                                    <CropHandle edge="bottom" cropBoxRef={cropBoxRef} cropDraft={cropDraft} setCropDraft={setCropDraft} />
                                    <CropHandle edge="left" cropBoxRef={cropBoxRef} cropDraft={cropDraft} setCropDraft={setCropDraft} />
                                    <CropHandle edge="right" cropBoxRef={cropBoxRef} cropDraft={cropDraft} setCropDraft={setCropDraft} />
                                </div>
                            </Box>
                        );
                    })()}
                    <Group justify="flex-end">
                        <Button variant="light" onClick={() => setCropModalOpened(false)}>{t('actions.cancel')}</Button>
                        <Button onClick={applyCrop} loading={applyingCrop}>{t('imageEditor.apply')}</Button>
                    </Group>
                </Stack>
            </Modal>
        </Stack>);
});

PageImageEditor.displayName = 'PageImageEditor';

PageImageEditor.propTypes = {
    image: PropTypes.shape({
        index: PropTypes.number,
        data: PropTypes.any,
        selected: PropTypes.bool,
        split: PropTypes.bool,
        splitValue: PropTypes.number,
        splitValueBottom: PropTypes.number,
        crop: PropTypes.bool,
        cropValue: PropTypes.shape({
            top: PropTypes.number,
            left: PropTypes.number,
            right: PropTypes.number,
            bottom: PropTypes.number
        })
    }),
    t: PropTypes.any,
    onChange: PropTypes.func,
    onStateChange: PropTypes.func,
    zoom: PropTypes.number,
    isRtl: PropTypes.bool,
};

export default PageImageEditor;