import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import Cropper from 'react-easy-crop';

// UI Library Imports
import { ActionIcon, Box, Button, Group, Modal, Slider, Stack, Tooltip } from '@mantine/core';

// Local imports
import Img from '@/components/img';
import { IconEdit, IconUpload } from '@/components/icons';
import { getCroppedImage } from '@/utils/cropImage';
import { error } from '@/utils/notifications';
import classes from './imageEditor.module.css';
//--------------------------------

// Reusable image control: shows the image cropped to `aspectRatio`, and on
// hover reveals two actions -- pick a different file, or open a crop/zoom
// editor (react-easy-crop) for the current image. Used anywhere a book,
// author, series, etc. cover/photo is edited, with a different aspectRatio
// per call site.
const ImageEditor = ({
    t,
    src,
    alt,
    fallback = null,
    aspectRatio = 1,
    width = 260,
    onChange = () => { },
}) => {
    const inputRef = useRef(null);
    const fileNameRef = useRef('image.jpg');
    const [previewUrl, setPreviewUrl] = useState(null);
    const [editorOpened, setEditorOpened] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [isCropping, setIsCropping] = useState(false);

    const displaySrc = previewUrl ?? src;

    const onPickFile = () => inputRef.current?.click();

    const onFileSelected = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }
        if (!file.type.startsWith('image/')) {
            error({ message: t('errors.imageRequired') });
            return;
        }
        fileNameRef.current = file.name;
        setPreviewUrl(URL.createObjectURL(file));
        onChange(file);
    };

    const openEditor = () => {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setEditorOpened(true);
    };

    const applyCrop = async () => {
        if (!croppedAreaPixels) {
            setEditorOpened(false);
            return;
        }
        setIsCropping(true);
        try {
            const blob = await getCroppedImage(displaySrc, croppedAreaPixels, fileNameRef.current);
            setPreviewUrl(URL.createObjectURL(blob));
            onChange(blob);
            setEditorOpened(false);
        } catch {
            error({ message: t('imageEditor.error') });
        } finally {
            setIsCropping(false);
        }
    };

    return (<>
        <Box className={classes.wrapper} style={{ aspectRatio, width, maxWidth: '100%' }}>
            <Img src={displaySrc} alt={alt} fallback={fallback} w="100%" h="100%" fit="cover" />
            <Group className={classes.overlay} gap="sm">
                <Tooltip label={t('imageEditor.changeImage')}>
                    <ActionIcon className={classes.overlayButton} size="lg" radius="xl" onClick={onPickFile}>
                        <IconUpload style={{ width: '60%', height: '60%' }} />
                    </ActionIcon>
                </Tooltip>
                <Tooltip label={t('imageEditor.editImage')}>
                    <ActionIcon className={classes.overlayButton} size="lg" radius="xl" disabled={!displaySrc} onClick={openEditor}>
                        <IconEdit style={{ width: '60%', height: '60%' }} />
                    </ActionIcon>
                </Tooltip>
            </Group>
        </Box>
        <input ref={inputRef} type="file" accept="image/*" className={classes.hiddenInput} onChange={onFileSelected} />

        <Modal opened={editorOpened} onClose={() => setEditorOpened(false)} title={t('imageEditor.title')} size="lg">
            <Stack>
                <Box className={classes.cropArea}>
                    <Cropper
                        image={displaySrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspectRatio}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                    />
                </Box>
                <Slider
                    label={t('imageEditor.zoom')}
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={setZoom}
                />
                <Group justify="flex-end">
                    <Button variant="light" onClick={() => setEditorOpened(false)}>{t('actions.cancel')}</Button>
                    <Button onClick={applyCrop} loading={isCropping}>{t('imageEditor.apply')}</Button>
                </Group>
            </Stack>
        </Modal>
    </>);
}

ImageEditor.propTypes = {
    t: PropTypes.func.isRequired,
    src: PropTypes.string,
    alt: PropTypes.string,
    fallback: PropTypes.any,
    aspectRatio: PropTypes.number,
    width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    onChange: PropTypes.func,
};

export default ImageEditor;
