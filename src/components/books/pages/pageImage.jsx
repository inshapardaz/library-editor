import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef, useState } from 'react';

// UI Library Import
import { ActionIcon, Center, FileButton, Stack, Switch, Text, Toolbar, Tooltip, useMantineColorScheme } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';

// Local imports
import { IconZoomIn, IconZoomOut, IconPage, IconUpload } from '@/components/icons';
import If from '@/components/if';
import Img from '@/components/img';

//----------------------------
const MIN_ZOOM = 10;
const MAX_ZOOM = 200;
const ZOOM_STEP = 10;

const PageImage = ({ page, t, image, onChange = () => { } }) => {
    const { colorScheme } = useMantineColorScheme();
    const [darkenImage, setDarkenImage] = useLocalStorage({
        key: "page-editor-darken-image",
        defaultValue: false
    })
    const [zoom, setZoom] = useLocalStorage({
        key: "page-editor-image-zoom",
        defaultValue: 100
    });

    const icon = <Center h={450}><IconPage width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;

    const getImage = () => {
        if (image) {
            return image;
        } else if (page && page.links.image) {
            return page.links.image;
        }

        return null;
    };

    const imageSrc = getImage();

    // Measured once per image (not on every container resize) so the displayed size
    // tracks the zoom level the user picked, instead of stretching when the splitter
    // pane is dragged to a new width.
    const containerRef = useRef(null);
    const [baseWidth, setBaseWidth] = useState(null);

    useEffect(() => {
        setBaseWidth(null);
        const frame = requestAnimationFrame(() => {
            const el = containerRef.current;
            if (el) {
                setBaseWidth(el.clientWidth);
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [imageSrc]);

    const setImage = (file) => {
        const fileReader = new FileReader();
        fileReader.addEventListener("load", () => {
            onChange(fileReader.result);
        });
        fileReader.readAsDataURL(file);
    }

    //----------- Zoom functions ------------------------

    const canZoomIn = useMemo(() => zoom < MAX_ZOOM, [zoom]);
    const canZoomOut = useMemo(() => zoom > MIN_ZOOM, [zoom]);

    const resetZoom = () => {
        setZoom(100);
    }

    const zoomIn = () => {
        if (canZoomIn) {
            setZoom(z => z + ZOOM_STEP);
        }
    }

    const zoomOut = () => {
        if (canZoomOut) {
            setZoom(z => z - ZOOM_STEP);
        }
    }

    //----------- Render ------------------------

    return (<Stack h="100%" gap="xs" style={{ overflow: 'hidden' }}>
        <Toolbar withBorder={false} bg="var(--paper-deep)" style={{ flex: '0 0 auto' }}>
            <FileButton onChange={setImage} accept="image/png,image/jpeg">
                {(props) => <Tooltip label={t("page.actions.uploadImage.label")}>
                    <ActionIcon {...props} variant="default" size="lg">
                        <IconUpload height={18} />
                    </ActionIcon>
                </Tooltip>}
            </FileButton>
            <span style={{ flex: '1' }} />
            <If condition={colorScheme === 'dark'}>
                <Switch size="md"
                    label={t('page.actions.darkenImage.label')}
                    checked={darkenImage}
                    onChange={(event) => setDarkenImage(event.currentTarget.checked)}
                />
                <Toolbar.Divider />
            </If>
            <Tooltip label={t("actions.zoonIn")}>
                <ActionIcon variant="default" size="lg" onClick={zoomIn} disabled={!canZoomIn}>
                    <IconZoomIn height={18} />
                </ActionIcon>
            </Tooltip>
            <Tooltip label={t("actions.zoonReset")}>
                <ActionIcon variant="default" size="lg" onClick={resetZoom} w={56}>
                    <Text size="xs">{`${zoom}%`}</Text>
                </ActionIcon>
            </Tooltip>
            <Tooltip label={t("actions.zoonOut")}>
                <ActionIcon variant="default" size="lg" onClick={zoomOut} disabled={!canZoomOut}>
                    <IconZoomOut height={18} />
                </ActionIcon>
            </Tooltip>
        </Toolbar>
        <div ref={containerRef} style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
            <Img
                src={imageSrc}
                radius="0"
                fallback={icon}
                height="auto"
                width="auto"
                fit={null}
                style={{
                    width: baseWidth ? `${baseWidth * zoom / 100}px` : 'auto',
                    height: 'auto',
                    filter: `invert(${darkenImage && colorScheme === 'dark' ? '90%' : '0'})`
                }}
            />
        </div>
    </Stack>)
}

PageImage.propTypes = {
    t: PropTypes.any,
    page: PropTypes.shape({
        links: PropTypes.shape({
            image: PropTypes.string
        })
    }),
    image: PropTypes.string,
    onChange: PropTypes.func,
};

export default PageImage;