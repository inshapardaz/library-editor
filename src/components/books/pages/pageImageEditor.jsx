import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';

// UI Library Imports
import { Box, Button, Center, Group, Slider, Stack, Switch, Text, Tooltip } from "@mantine/core";

// Local imports
import { IconSave, IconPage, IconSplitVertical } from '@/components/icons';
import Img from '@/components/img';
import If from '@/components/if';
import { useHotkeys } from '@mantine/hooks';
//-------------------------------
const max = 1000;
const marks = [{ value: 500 }];
const maxCrop = 45;
const defaultCropValue = { top: 0, left: 0, right: 0, bottom: 0 };
//-------------------------------
const PageImageEditor = ({ t, image, onChange = () => { }, onDirtyChange = () => { }, zoom, isRtl }) => {
    const [dirty, setDirty] = useState(false);
    const [checked, setChecked] = useState(false);
    const [sliderValue, setSliderValue] = useState(Number((max / 2).toFixed()));
    const [sliderValueBottom, setSliderValueBottom] = useState(Number((max / 2).toFixed()));
    const [cropChecked, setCropChecked] = useState(false);
    const [cropValue, setCropValue] = useState(defaultCropValue);
    const boxRef = useRef(null);
    const [baseWidth, setBaseWidth] = useState(null);

    // Measured once per image (not on every container resize) so the displayed size
    // tracks the zoom level the user picked, instead of stretching when the splitter
    // pane is dragged to a new width.
    useEffect(() => {
        setBaseWidth(null);
        const frame = requestAnimationFrame(() => {
            const parent = boxRef.current?.parentElement;
            if (parent) {
                setBaseWidth(parent.clientWidth);
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [image?.data]);


    const onChangeSplit = (chk) => {
        setChecked(chk);
        setDirty(true)
    };

    // Moving the top slider keeps the line vertical (both ends move together);
    // the bottom slider only moves itself, which is what lets the two ends
    // diverge into a non-vertical (slanted) split line.
    const onChangeSplitValue = (newValue) => {
        setSliderValue(newValue);
        setSliderValueBottom(newValue);
        setDirty(true)
    };

    const onChangeSplitValueBottom = (newValue) => {
        setSliderValueBottom(newValue);
        setDirty(true)
    };

    const onChangeCrop = (chk) => {
        setCropChecked(chk);
        setDirty(true)
    };

    const onChangeCropValue = (edge, value) => {
        setCropValue(prev => ({ ...prev, [edge]: value }));
        setDirty(true)
    };

    const save = () => {
        if (dirty) {
            var newImage = { ...image };
            newImage.split = checked;
            newImage.splitValue = (sliderValue / max) * 100;
            newImage.splitValueBottom = (sliderValueBottom / max) * 100;
            newImage.crop = cropChecked;
            newImage.cropValue = cropValue;
            onChange(newImage);
        }
    };

    useEffect(() => {
        setChecked(image?.split);
        const topValue = Number((image?.splitValue ? (image.splitValue * max) / 100 : max / 2).toFixed());
        setSliderValue(topValue);
        setSliderValueBottom(Number((image?.splitValueBottom != null ? (image.splitValueBottom * max) / 100 : topValue).toFixed()));
        setCropChecked(Boolean(image?.crop));
        setCropValue(image?.cropValue ?? defaultCropValue);
        setDirty(false)
    }, [image, image?.split, image?.splitValue, image?.splitValueBottom, image?.crop, image?.cropValue]);

    useEffect(() => {
        onDirtyChange(dirty);
    }, [dirty, onDirtyChange]);

    //------------------------------------------------------

    useHotkeys([
        [isRtl ? 'mod+shift+ArrowLeft' : 'mod+shift+ArrowRight', () => checked && onChangeSplitValue(sliderValue + 10)],
        [isRtl ? 'mod+shift+ArrowRight' : 'mod+shift+ArrowLeft', () => checked && onChangeSplitValue(sliderValue - 10)],
        ['mod+shift+D', () => onChangeSplit(!checked)],
        ['mod+shift+X', () => dirty && save()]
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
        <Stack style={{ flex: 1, overflow: 'hidden' }}>
            <Group>
                <Tooltip label={t('actions.save')} >
                    <Button variant="default" disabled={!dirty} onClick={save}><IconSave /></Button>
                </Tooltip>
                <Switch label={t('book.actions.split.title')}
                    checked={checked}
                    onChange={(event) => onChangeSplit(event.currentTarget.checked)}
                />
                <Switch label={t('book.actions.crop.title')}
                    checked={cropChecked}
                    onChange={(event) => onChangeCrop(event.currentTarget.checked)}
                />
            </Group>
            <If condition={cropChecked}>
                <Group grow>
                    <Stack gap={0}>
                        <Text size="xs">{t('book.actions.crop.top')}</Text>
                        <Slider min={0} max={maxCrop} value={cropValue.top} onChange={(v) => onChangeCropValue('top', v)} />
                    </Stack>
                    <Stack gap={0}>
                        <Text size="xs">{t('book.actions.crop.bottom')}</Text>
                        <Slider min={0} max={maxCrop} value={cropValue.bottom} onChange={(v) => onChangeCropValue('bottom', v)} />
                    </Stack>
                    <Stack gap={0}>
                        <Text size="xs">{t('book.actions.crop.left')}</Text>
                        <Slider min={0} max={maxCrop} value={cropValue.left} onChange={(v) => onChangeCropValue('left', v)} />
                    </Stack>
                    <Stack gap={0}>
                        <Text size="xs">{t('book.actions.crop.right')}</Text>
                        <Slider min={0} max={maxCrop} value={cropValue.right} onChange={(v) => onChangeCropValue('right', v)} />
                    </Stack>
                </Group>
            </If>
            <Box ref={boxRef} style={{ flex: 1, width: displayWidth, position: 'relative' }} >
                <If condition={checked}>
                    <Slider min={0} max={max} marks={marks} color="accent"
                        thumbChildren={<IconSplitVertical height={32} />}
                        thumbSize={32}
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
                        thumbChildren={<IconSplitVertical height={32} />}
                        thumbSize={32}
                        onChange={onChangeSplitValueBottom}
                        value={typeof sliderValueBottom === 'number' ? sliderValueBottom : 0} />
                </If>
            </Box>
        </Stack>);
}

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
    onDirtyChange: PropTypes.func,
    zoom: PropTypes.number,
    isRtl: PropTypes.bool,
};

export default PageImageEditor;