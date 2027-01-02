import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import Cropper from 'react-easy-crop';

// UI Library Imports
import { Box, Button, Group, Modal, Slider, Stack } from '@mantine/core';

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
    const [isDragOver, setIsDragOver] = useState(false);

    const displaySrc = previewUrl ?? src;

    const onPickFile = () => inputRef.current?.click();

    const openEditor = () => {
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setEditorOpened(true);
    };

    // Reads the image's natural dimensions so we can tell whether it already
    // matches aspectRatio, or needs the crop editor before it's usable.
    const getImageDimensions = (url) => new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve({ width: image.naturalWidth, height: image.naturalHeight }));
        image.addEventListener('error', reject);
        image.src = url;
    });

    const handleFile = async (file) => {
        if (!file) {
            return;
        }
        if (!file.type.startsWith('image/')) {
            error({ message: t('errors.imageRequired') });
            return;
        }
        fileNameRef.current = file.name;
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        try {
            const { width, height } = await getImageDimensions(objectUrl);
            const actualRatio = width / height;
            const matchesRatio = Math.abs(actualRatio - aspectRatio) < 0.01;
            if (!matchesRatio) {
                openEditor();
                return;
            }
        } catch {
            // If dimensions can't be read, fall through and accept the image as-is.
        }
        onChange(file);
    };

    const onFileSelected = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        handleFile(file);
    };

    const onDragOver = (event) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const onDragLeave = (event) => {
        event.preventDefault();
        setIsDragOver(false);
    };

    const onDrop = (event) => {
        event.preventDefault();
        setIsDragOver(false);
        const file = event.dataTransfer.files?.[0];
        handleFile(file);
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
        <Box
            className={`${classes.wrapper} ${isDragOver ? classes.dragOver : ''}`}
            style={{ aspectRatio, width, maxWidth: '100%' }}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
        >
            <Img src={displaySrc} alt={alt} fallback={fallback} w="100%" h="100%" fit="cover" />
            <Stack className={classes.overlay} gap="sm" px="md">
                <Button
                    className={classes.overlayButton}
                    size="md"
                    fullWidth
                    leftSection={<IconUpload style={{ width: '1.1em', height: '1.1em' }} />}
                    onClick={onPickFile}
                >
                    {t('imageEditor.changeImage')}
                </Button>
                <Button
                    className={classes.overlayButton}
                    size="md"
                    fullWidth
                    disabled={!displaySrc}
                    leftSection={<IconEdit style={{ width: '1.1em', height: '1.1em' }} />}
                    onClick={openEditor}
                >
                    {t('imageEditor.editImage')}
                </Button>
            </Stack>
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
