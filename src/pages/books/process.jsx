import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

// UI Library Imports
import { ActionIcon, Alert, Button, Card, Checkbox, Container, Divider, Group, Image, LoadingOverlay, Popover, Progress, ScrollArea, Splitter, Stack, Switch, Text, Title, Toolbar, Tooltip, useMantineTheme } from "@mantine/core";

// Local Import
import { useGetBookQuery, booksApi } from '@/store/slices/books.api';
import {
    IconProcessDocument,
    IconZoomIn,
    IconZoomOut,
    IconLeft,
    IconRight,
    IconFilePdf,
    IconSettingApplyAll,
    IconSettingApplyDown,
    IconSettingApplyUp,
    IconFullScreenExit,
    IconFullScreen,
    IconSave,
    IconCrop,
    IconHelp,
    IconAlert,
    IconDownloadDocument,
    IconPages,
    IconUploadDocument
} from '@/components/icons';
import IconNames from '@/components/iconNames';
import PageHeader from "@/components/pageHeader";
import Error from '@/components/error';
import If from '@/components/if';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import PageImageEditor from '../../components/books/pages/pageImageEditor';
import { selectedLanguage } from "@/store/slices/uiSlice";
import { languages } from '@/store/slices/uiSlice';
import { error, success } from '@/utils/notifications';
import useFullscreen from '@/hooks/useFullscreen';
import { axiosPublic } from '@/utils/axios.helpers';
import BookFileProcessorWorker from '@/workers/bookFileProcessor.worker.js?worker';
//---------------------------
const busyIcons = {
    downloadingFile: IconDownloadDocument,
    loadingPages: IconPages,
    savingPages: IconUploadDocument,
};

const BusyContent = ({ processingProgress, t }) => {
    if (processingProgress.type === 'idle') return null;

    const BusyIcon = busyIcons[processingProgress.type] ?? IconFilePdf;

    return (<Card withBorder style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Stack align="center" w={300}>
            <BusyIcon height={64} style={{ color: 'var(--ink-soft)' }} />
            <Progress size={40} striped animated value={processingProgress.value} w="100%" />
            <Text size="md" ta="center">
                {t(`book.actions.loadFileImages.messages.${processingProgress.type}`)}
            </Text>
        </Stack>
    </Card>);
}

BusyContent.propTypes = {
    processingProgress: PropTypes.shape({
        type: PropTypes.string,
        value: PropTypes.number
    }),
    t: PropTypes.any
}

//---------------------------
const Help = ({ t }) => {
    return (<Popover width={200} position="bottom" withArrow shadow="md" zIndex={10001}>
        <Popover.Target>
            <Tooltip label={t("actions.help")}>
                <ActionIcon variant="default" size="lg" >
                    <IconHelp />
                </ActionIcon>
            </Tooltip>
        </Popover.Target>
        <Popover.Dropdown>
            <Stack>
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.processAndSave.title")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + Alt + S
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("actions.previous")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + Up
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("actions.next")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + Down
                    </Text>
                </Group>
                <Divider />
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.applySplitToAll.title")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + A
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.applySplitToAllBelow.title")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + N
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.applySplitToAllAbove.title")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + P
                    </Text>
                </Group>
                <Divider />
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.split.title")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + D
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.split.moveLeft")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + Left
                    </Text>
                </Group>
                <Group justify="space-between" wrap="nowrap">
                    {t("book.actions.split.moveRight")}
                    <Text size="xs" c="dimmed">
                        ⌘ + Shift + Right
                    </Text>
                </Group>
            </Stack>
        </Popover.Dropdown>
    </Popover>)
}
Help.propTypes = {
    t: PropTypes.any,
}
//---------------------------

const BookProcessPage = () => {
    const { t } = useTranslation();
    const theme = useMantineTheme();
    const dispatch = useDispatch();
    const lang = useSelector(selectedLanguage);
    const { ref, toggle, fullscreen } = useFullscreen();

    const navigate = useNavigate();
    const { libraryId, bookId, fileId } = useParams();
    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [processingProgress, setProcessingProgress] = useState({ type: 'idle', value: 0 });
    const [images, setImages] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);
    const [zoom, setZoom] = useLocalStorage({ key: "page-image-editor-zoom", defaultValue: 100 });
    const [showExistingPagesWarning, setShowExistingPagesWarning] = useState(true);
    // Shared across every book's process page, not per-book, so the split
    // only needs to be set up once.
    const [splitterSizes, setSplitterSizes] = useLocalStorage({ key: "book-process-splitter-sizes", defaultValue: ["20%", "80%"] });
    const pageImageEditorRef = useRef(null);
    const [editorState, setEditorState] = useState({ checked: false, cropChecked: false });

    //-----------Data operations----------------
    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    //-------------Background worker---------------
    // The download, PDF rendering and page-splitting/upload work all happen in
    // this worker so the job keeps running while the tab/window is unfocused
    // (the main thread gets throttled in that state, a worker doesn't).
    const workerRef = useRef(null);
    const requestIdRef = useRef(0);
    const pendingJobRef = useRef(null);

    useEffect(() => {
        const worker = new BookFileProcessorWorker();
        worker.onmessage = async (event) => {
            const msg = event.data;

            if (msg.type === 'need-refresh') {
                try {
                    await axiosPublic.post('/accounts/refresh-token', {});
                    worker.postMessage({ type: 'refresh-result', ok: true });
                } catch (e) {
                    console.error(e);
                    worker.postMessage({ type: 'refresh-result', ok: false });
                }
                return;
            }

            const job = pendingJobRef.current;
            if (!job || msg.requestId !== job.requestId) return;

            if (msg.type === 'progress') {
                if (msg.total > 0) {
                    setProcessingProgress({ type: msg.phase, value: (msg.loaded / msg.total) * 100 });
                }
            } else if (msg.type === 'extract-complete') {
                pendingJobRef.current = null;
                job.resolve(msg.images);
            } else if (msg.type === 'save-complete') {
                pendingJobRef.current = null;
                job.resolve();
            } else if (msg.type === 'error') {
                pendingJobRef.current = null;
                job.reject(new globalThis.Error(msg.message));
            }
        };
        workerRef.current = worker;

        return () => {
            worker.terminate();
            workerRef.current = null;
        };
    }, []);

    const runWorkerJob = (message) => new Promise((resolve, reject) => {
        const requestId = ++requestIdRef.current;
        pendingJobRef.current = { requestId, resolve, reject };
        workerRef.current.postMessage({ ...message, requestId });
    });

    //-------------Editing functions---------------
    const currentFile = useMemo(() => book?.contents?.find(x => x.id == fileId), [book?.contents, fileId]);

    const loadImages = async () => {
        if (loading) return;

        try {
            setLoading(true);
            setProcessingProgress({ type: 'downloadingFile', value: 0 });

            const imagesList = await runWorkerJob({ type: 'extract', url: currentFile.links.download });

            setImages((e) => [...e, ...imagesList]);
            if (imagesList.length > 0) setSelectedImage(imagesList[0]);
            success({ message: t("book.actions.loadFileImages.messages.loaded") })
        }
        catch (e) {
            console.error(e)
            error({ message: t("book.actions.loadFileImages.messages.failedLoading") })
        }
        finally {
            setProcessingProgress({ type: 'idle', value: 0 });
            setLoading(false);
        }
    };

    const updateImage = (newImage) => {
        const currentIndex = images.findIndex(x => x.index === newImage.index);
        if (currentIndex !== -1) {
            const newImages = [...images];
            newImages[currentIndex] = newImage;
            setImages(newImages);
        }

        setSelectedImage(newImage);
    };

    const copySplitAndCropSettings = (target, source) => {
        target.split = source.split;
        target.splitValue = source.splitValue;
        target.splitValueBottom = source.splitValueBottom;
        target.crop = source.crop;
        target.cropValue = source.cropValue;
    };

    const applySettingsToAll = () => {
        if (selectedImage && images && images.length > 0) {
            const newImages = [...images];
            for (var i = 0; i < newImages.length; i++) {
                copySplitAndCropSettings(newImages[i], selectedImage);
            }
            setImages(newImages);
        }
    }

    const applySettingsToAllNext = () => {
        if (selectedImage && images && images.length > 0) {
            const newImages = [...images];
            for (var i = selectedImage.index + 1; i < newImages.length; i++) {
                copySplitAndCropSettings(newImages[i], selectedImage);
            }
            setImages(newImages);
        }
    }

    const applySettingsToAllPrevious = () => {
        if (selectedImage && images && images.length > 0) {
            const newImages = [...images];
            for (var i = 0; i < selectedImage.index; i++) {
                copySplitAndCropSettings(newImages[i], selectedImage);
            }
            setImages(newImages);
        }
    }

    const allImagesSelected = images.length > 0 && images.every(x => x.selected);
    const someImagesSelected = images.some(x => x.selected) && !allImagesSelected;

    const toggleSelectImage = (index) => {
        setImages(prev => prev.map((img, i) => i === index ? { ...img, selected: !img.selected } : img));
    };

    const toggleSelectAllImages = (checked) => {
        setImages(prev => prev.map(img => ({ ...img, selected: checked })));
    };

    const savePages = async () => {
        const selectedImages = images.filter(x => x.selected);
        if (selectedImages.length === 0) {
            return;
        }

        setProcessingProgress({ type: 'savingPages', value: 0 });
        setIsUploading(true);

        try {
            const isRtl = languages[book?.language]?.dir === 'rtl';

            await runWorkerJob({ type: 'save', images: selectedImages, saveUrl: book.links.create_multiple, isRtl });

            dispatch(booksApi.util.invalidateTags(["Book", "BookPages"]));
            setImages([]);
            setSelectedImage(null);
            success({ message: t("pages.actions.upload.success") })
            navigate(`/libraries/${libraryId}/books/${bookId}?section=pages`);
        }
        catch (e) {
            console.error(e)
            error({ message: t("pages.actions.upload.error") })
        }
        finally {
            setProcessingProgress({ type: 'idle', value: 0 });
            setIsUploading(false);
        }
    }

    //----------------Navigation-----------------------
    const canGoNext = useMemo(() => selectedImage && selectedImage.index < images.length - 1, [images.length, selectedImage]);
    const canGoPrevious = useMemo(() => selectedImage && selectedImage.index > 0, [selectedImage]);

    const selectImage = (newImage) => {
        setSelectedImage(newImage);
    }

    const goNext = () => {
        if (canGoNext) {
            const currentIndex = images.findIndex(x => x.index === selectedImage.index);
            selectImage(images[currentIndex + 1]);
        }
    }
    const goPrevious = () => {
        if (canGoPrevious) {
            const currentIndex = images.findIndex(x => x.index === selectedImage.index);
            selectImage(images[currentIndex - 1]);
        }
    }
    //---------------Zoom --------------------------
    const canZoomIn = () => zoom < 200;
    const canZoomOut = () => zoom > 10;
    const resetZoom = () => {
        setZoom(100);
    }
    const zoomIn = () => {
        if (canZoomIn()) {
            setZoom(e => e + 10);
        }
    }
    const zoomOut = () => {
        if (canZoomOut) {
            setZoom(e => e - 10);
        }
    }
    //------------------------------------------------------

    useHotkeys([
        ['mod+shift+ArrowUp', goPrevious],
        ['mod+shift+ArrowDown', goNext],
        ['mod+shift+alt+S', savePages],
        ['mod+shift+A', applySettingsToAll],
        ['mod+shift+N', applySettingsToAllNext],
        ['mod+shift+P', applySettingsToAllPrevious]
    ])
    //-------------Rendering---------------------
    if (errorLoadingBook) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    const busy = loadingBook | loading | isUploading | processingProgress.type !== 'idle';
    const hasImagesLoaded = images && images.length > 0;
    return (<Container fluid p="sm" style={{
        height: 'calc(100dvh - var(--app-shell-header-height, 60px) - (var(--mantine-spacing-sm) * 2))',
        maxWidth: '100%',
        marginInline: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    }}>
        <LoadingOverlay visible={loadingBook} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
        <PageHeader
            title={t('book.actions.loadFileImages.title')}
            defaultIcon={IconNames.Pages}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.books'), href: `/libraries/${libraryId}/books`, icon: IconNames.Books },
                { title: t(book?.title), href: `/libraries/${libraryId}/books/${bookId}`, icon: IconNames.Book },
                { title: t('book.files.title'), href: `/libraries/${libraryId}/books/${bookId}?section=files`, icon: IconNames.Files },
                {
                    title: currentFile?.fileName ?? t('book.actions.loadFileImages.title'), icon: IconNames.Pages, items: book?.contents?.filter(c => c.mimeType === 'application/pdf').map(c => ({
                        title: c.fileName,
                        key: c.id,
                        icon: IconNames.File,
                        href: `/libraries/${libraryId}/books/${bookId}/files/${c.id}/process`
                    }))
                },
            ]} />
        <If condition={Boolean(book?.pageCount) && showExistingPagesWarning}>
            <Alert variant="light" color="yellow" icon={<IconAlert />} mb="sm" withCloseButton
                onClose={() => setShowExistingPagesWarning(false)}
                title={t('book.actions.loadFileImages.existingPagesWarning', { count: book?.pageCount })} />
        </If>
        <If condition={!busy && currentFile && !hasImagesLoaded}>
            <Card withBorder style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Stack align="center" w="100%" maw={420}>
                    <IconFilePdf height={64} style={{ color: 'var(--ink-soft)' }} />
                    <Title order={3} m="lg">
                        {currentFile?.fileName}
                    </Title>
                    <Button leftSection={<IconProcessDocument />} disabled={loading} onClick={() => loadImages()}>
                        {t('book.actions.loadFileImages.title')}
                    </Button>
                </Stack>
            </Card>
        </If>
        <If condition={busy}>
            <BusyContent t={t} processingProgress={processingProgress} />
        </If>
        <If condition={hasImagesLoaded && !busy}>
            <Container fluid p={0} bg="var(--mantine-color-body)" ref={ref}
                style={{
                    flex: 1,
                    minHeight: 0,
                    maxWidth: '100%',
                    marginInline: 0,
                    display: 'flex',
                    flexDirection: 'column',
                }}>
                <Toolbar withBorder={false} bg="var(--paper-deep)" mb="md" mt={fullscreen ? 'md' : 0} style={{ flex: '0 0 auto' }}>
                    <Checkbox
                        ml="xs"
                        checked={allImagesSelected}
                        indeterminate={someImagesSelected}
                        onChange={(event) => toggleSelectAllImages(event.currentTarget.checked)}
                        label={t("actions.selectAll")}
                    />
                    <Toolbar.Divider />
                    <Tooltip label={t("actions.save")}>
                        <ActionIcon variant="default" size="lg" onClick={savePages} >
                            <IconSave />
                        </ActionIcon>
                    </Tooltip>
                    <Toolbar.Divider />
                    <Tooltip label={t("book.actions.applySplitToAll.title")}>
                        <ActionIcon variant="default" size="lg" onClick={applySettingsToAll} >
                            <IconSettingApplyAll />
                        </ActionIcon>
                    </Tooltip>
                    <Tooltip label={t("book.actions.applySplitToAllAbove.title")}>
                        <ActionIcon variant="default" size="lg" onClick={applySettingsToAllPrevious} >
                            <IconSettingApplyUp />
                        </ActionIcon>
                    </Tooltip>
                    <Tooltip label={t("book.actions.applySplitToAllBelow.title")}>
                        <ActionIcon variant="default" size="lg" onClick={applySettingsToAllNext} >
                            <IconSettingApplyDown />
                        </ActionIcon>
                    </Tooltip>
                    <Toolbar.Divider />
                    <Switch ml="xs" label={t("book.actions.split.title")}
                        checked={Boolean(editorState.checked)}
                        onChange={() => pageImageEditorRef.current?.toggleSplit()} />
                    <Tooltip label={t("book.actions.crop.title")}>
                        <ActionIcon ml="xs" size="lg" variant={editorState.cropChecked ? 'filled' : 'default'}
                            onClick={() => pageImageEditorRef.current?.toggleCrop()}>
                            <IconCrop />
                        </ActionIcon>
                    </Tooltip>
                    <span style={{ flex: 1 }} />
                    <Group gap={0} wrap="nowrap">
                        <Tooltip label={t("actions.zoonIn")}>
                            <ActionIcon variant="default" size="lg" onClick={zoomIn}
                                style={{ borderStartEndRadius: 0, borderEndEndRadius: 0, borderInlineEndWidth: 0 }}>
                                <IconZoomIn />
                            </ActionIcon>
                        </Tooltip>
                        <Tooltip label={t("actions.zoonReset")}>
                            <Text dir="ltr" ta="center" miw={48} fz="xs" ff={theme.fontFamily} onClick={resetZoom} style={{
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: 'var(--ai-size-lg, 2.25rem)',
                                border: '1px solid var(--mantine-color-default-border)',
                                borderRadius: 0,
                            }}>
                                {`${zoom}%`}
                            </Text>
                        </Tooltip>
                        <Tooltip label={t("actions.zoonOut")}>
                            <ActionIcon variant="default" size="lg" onClick={zoomOut}
                                style={{ borderStartStartRadius: 0, borderEndStartRadius: 0, borderInlineStartWidth: 0 }}>
                                <IconZoomOut />
                            </ActionIcon>
                        </Tooltip>
                    </Group>
                    <Toolbar.Divider />
                    <Group gap={0} wrap="nowrap">
                        <Tooltip label={t("actions.previous")}>
                            <ActionIcon variant="default" size="lg" disabled={!canGoPrevious} onClick={goPrevious}
                                style={{ borderStartEndRadius: 0, borderEndEndRadius: 0, borderInlineEndWidth: 0 }}>
                                {lang.isRtl ? <IconRight /> : <IconLeft />}
                            </ActionIcon>
                        </Tooltip>
                        <Text dir="ltr" ta="center" miw={60} fz="xs" ff={theme.fontFamily} style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: 'var(--ai-size-lg, 2.25rem)',
                            border: '1px solid var(--mantine-color-default-border)',
                            borderRadius: 0,
                        }}>
                            {selectedImage ? `${selectedImage.index + 1} / ${images.length}` : ''}
                        </Text>
                        <Tooltip label={t("actions.next")}>
                            <ActionIcon variant="default" size="lg" disabled={!canGoNext} onClick={goNext}
                                style={{ borderStartStartRadius: 0, borderEndStartRadius: 0, borderInlineStartWidth: 0 }}>
                                {lang.isRtl ? <IconLeft /> : <IconRight />}
                            </ActionIcon>
                        </Tooltip>
                    </Group>
                    <Toolbar.Divider />
                    <Help t={t} />
                    <Tooltip key="fullscreen" label={t(fullscreen ? "actions.fullscreenExit" : "actions.fullscreen")}>
                        <ActionIcon variant="default" size="lg" onClick={toggle} >
                            {fullscreen ? <IconFullScreenExit /> : <IconFullScreen />}
                        </ActionIcon>
                    </Tooltip>
                </Toolbar>
                <Splitter orientation="horizontal" style={{ flex: '1 1 auto', minHeight: 0 }}
                    onSizeChange={setSplitterSizes}>
                    <Splitter.Pane defaultSize={splitterSizes[0]} minSize="12%" maxSize="40%">
                        <Card withBorder radius={0} h="100%" p={0} style={{ display: 'flex', flexDirection: 'column' }}>
                            <ScrollArea style={{ flex: '1 1 auto', minHeight: 0 }} type="auto">
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                    gap: 'var(--mantine-spacing-sm)',
                                    padding: 'var(--mantine-spacing-sm)',
                                }}>
                                    {images.map((x, index) => (
                                        <Card withBorder key={`image-list-${index}`}
                                            shadow={selectedImage?.index === x.index ? 'md' : null}
                                            style={{ position: 'relative', borderColor: selectedImage?.index === x.index ? theme.colors.blue[6] : theme.colors.gray[6] }}
                                            onClick={() => selectImage(x)} >
                                            <div onClick={(event) => event.stopPropagation()}
                                                style={{ position: 'absolute', top: 6, right: 6, zIndex: 1 }}>
                                                <Checkbox
                                                    checked={Boolean(x.selected)}
                                                    onChange={() => toggleSelectImage(index)}
                                                />
                                            </div>
                                            <Image src={x.data} w="100%" />
                                        </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                        </Card>
                    </Splitter.Pane>
                    <Splitter.Pane defaultSize={splitterSizes[1]} minSize="60%">
                        <Card withBorder radius={0} h="100%" p={0}>
                            <ScrollArea h="100%" type="auto">
                                <PageImageEditor ref={pageImageEditorRef} t={t} isRtl={lang.isRtl}
                                    zoom={zoom}
                                    image={selectedImage}
                                    onNext={goNext}
                                    hasNext={canGoNext}
                                    onPrevious={goPrevious}
                                    canGoPrevious={canGoPrevious}
                                    onChange={updateImage}
                                    onStateChange={setEditorState}
                                />
                            </ScrollArea>
                        </Card>
                    </Splitter.Pane>
                </Splitter>
            </Container>
        </If >
    </Container >);
}

export default BookProcessPage;