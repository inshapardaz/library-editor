import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { ActionIcon, Box, Container, Loader, LoadingOverlay, Splitter, Text, Toolbar, Tooltip } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";

// Local imports
import {
    useGetBookQuery,
    useGetBookPageQuery,
    useAddBookPageMutation,
    useUpdateBookPageMutation,
    useUpdateBookPageImageMutation,
} from '@/store/slices/books.api';
import { selectedLanguage } from "@/store/slices/uiSlice";
import { EditingStatus } from '@/models';
import Error from '@/components/error';
import If from '@/components/if';
import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames';
import { IconLeft, IconRight, IconDone, IconFullScreenExit, IconFullScreen, IconImage, IconNoImage } from "@/components/icons";
import Editor from "@/components/editor";
import PageImage from "@/components/books/pages/pageImage";
import PageAssignButton from '@/components/books/pages/pageAssignButton';
import PageStatusButton from '@/components/books/pages/pageStatusButton';
import PageChapterButton from '@/components/books/pages/pageChapterButton';
import PageOcrButton from "@/components/books/pages/pageOcrButton";
import { error, success } from '@/utils/notifications';
import useFullscreen from '@/hooks/useFullscreen';
//-------------------------------

const BookPageEditPage = () => {
    const { t } = useTranslation();
    const { ref, toggle, fullscreen } = useFullscreen();
    const { libraryId, bookId, pageNumber } = useParams();
    const lang = useSelector(selectedLanguage);
    const navigate = useNavigate();
    const [isBusy, setIsBusy] = useState(false)
    const [image, setImage] = useState();
    const editorRef = useRef(null);
    const [showImge, setShowImage] = useLocalStorage({
        key: "page-editor-view-image",
        defaultValue: true
    });
    const [splitterSizes, setSplitterSizes] = useLocalStorage({
        key: "page-content-edit-splitter-sizes",
        defaultValue: ["50%", "50%"]
    });
    // Data operations
    const [addBookPage, { isLoading: isAddingPage }] = useAddBookPageMutation();
    const [updateBookPage, { isLoading: isUpdatingPage }] = useUpdateBookPageMutation();
    const [updateBookPageImage, { isLoading: isUpdatingImage }] = useUpdateBookPageImageMutation();

    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch: refetchBook
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    const language = useMemo(() => book?.language ?? lang?.key ?? 'en', [book?.language, lang?.key]);

    const {
        data: page,
        error: pageError,
        isFetching: loadingPage,
        refetch: refetchPage
    } = useGetBookPageQuery(
        { libraryId, bookId, pageNumber, language },
        { skip: !book || !pageNumber || !language }
    );

    // The last page object known to be correct: seeded from the query and
    // refreshed with the server's own response whenever a save succeeds, so
    // it never goes stale (or briefly undefined, like the query's `data` can
    // while a save's own cache-invalidation refetch is in flight) between a
    // save and a "mark complete" click. `onComplete` below must build its
    // payload from this rather than the raw query `page`.
    const lastKnownPageRef = useRef(page);
    useEffect(() => {
        if (page) lastKnownPageRef.current = page;
    }, [page]);

    // ----------------------------------------
    const isNewContent = useMemo(() => page && pageError?.status === 404, [page, pageError?.status]);

    const uploadImage = async (_page) => {
        if (image) {
            await updateBookPageImage({
                page: _page,
                payload: image,
            }).unwrap();
        }
    };

    const onEditorSave = (_content) => {
        if (isNewContent) {
            setIsBusy(true)
            let newPage = null;
            return addBookPage({
                libraryId,
                bookId,
                payload: {
                    bookId,
                    text: _content,
                },
            }).unwrap()
                .then(r => {
                    newPage = r
                    return uploadImage(r)
                })
                .then(() => setImage(null))
                .then(() => success({ message: t("page.actions.edit.success") }))
                .then(() => navigate(
                    `/libraries/${libraryId}/books/${bookId}/pages/${newPage.sequenceNumber}/edit`
                ))
                .catch(() => error({ message: t("page.actions.edit.error") }))
                .finally(() => setIsBusy(false));
        } else if (page) {
            setIsBusy(true)
            const payload = {
                bookId: page.bookId,
                chapterId: page.chapterId,
                reviewerAccountId: page.reviewerAccountId,
                reviewerAssignTimeStamp: page.reviewerAssignTimeStamp,
                sequenceNumber: page.sequenceNumber,
                status: page.status,
                text: _content,
                links: page.links,
            };
            return updateBookPage({ page: payload })
                .unwrap()
                .then((saved) => {
                    lastKnownPageRef.current = saved;
                    return uploadImage(saved);
                })
                .then(() => setImage(null))
                .then(() => success({ message: t("page.actions.add.success") }))
                .catch(() => error({ message: t("page.actions.add.error") }))
                .finally(() => setIsBusy(false));
        }
    };

    const canComplete = useMemo(() => page && (page.status === EditingStatus.Typing || page.status === EditingStatus.InReview), [page]);

    const onComplete = () => {
        if (canComplete && !isBusy) {
            const base = lastKnownPageRef.current ?? page;
            // Prefer the editor's live content over `base.text` so unsaved edits
            // aren't lost - but only when it is non-empty: getContent() returns
            // '' (not undefined/null) whenever the editor has no loaded state
            // (e.g. briefly after a remount), and '' is a valid value, so a plain
            // `?? base.text` would never fall back to it and would instead wipe
            // the page's actual content.
            const liveText = editorRef.current?.getContent('markdown');
            const text = liveText ? liveText : base.text;
            const payload = {
                bookId: base.bookId,
                chapterId: base.chapterId,
                reviewerAccountId: base.reviewerAccountId,
                reviewerAssignTimeStamp: base.reviewerAssignTimeStamp,
                sequenceNumber: base.sequenceNumber,
                status: base.status === EditingStatus.Typing ? EditingStatus.Typed : EditingStatus.Completed,
                text,
                links: base.links,
            };
            return updateBookPage({ page: payload })
                .unwrap()
                .then((saved) => {
                    lastKnownPageRef.current = saved;
                    success({ message: t("page.actions.edit.success") });
                })
                .catch(() => error({ message: t("page.actions.edit.error") }));
        }
    };

    //------------ Render ----------------------------
    const actions = page ? <Toolbar withBorder={false} bg="transparent">
        {canComplete && (
            <Tooltip label={t("actions.done")}>
                <ActionIcon variant="outline" color="green" size="lg" disabled={isBusy} onClick={onComplete}>
                    <IconDone height={20} />
                </ActionIcon>
            </Tooltip>
        )}
        <Toolbar.Group>
            {page && page.links.assign && (
                <PageAssignButton
                    type="default"
                    libraryId={libraryId}
                    pages={[page]}
                    t={t}
                    showDetails={false}
                />
            )}
            {page && page.links.update && (
                <PageChapterButton
                    type="default"
                    libraryId={libraryId}
                    bookId={bookId}
                    pages={[page]}
                    t={t}
                />
            )}
            {page && page.links.update && (
                <PageStatusButton
                    type="default"
                    libraryId={libraryId}
                    pages={[page]}
                    t={t}
                />
            )}
            {page && page.links.update && (
                <PageOcrButton
                    book={book}
                    pages={[page]}
                    t={t}
                    type='default' />
            )}
        </Toolbar.Group>
        <Toolbar.Divider />
        <Toolbar.Group>
            <Tooltip key="showImage" label={t("page.editor.showImage")}>
                <ActionIcon variant="default" size="lg" onClick={() => setShowImage((v) => !v)}>
                    {showImge ? <IconImage height={18} stroke={2.5} /> : <IconNoImage height={18} stroke={2.5} />}
                </ActionIcon>
            </Tooltip>
            <Tooltip key="previous" label={t("actions.previous")}>
                <ActionIcon variant="default" size="lg" disabled={!page || !page.links.previous} component={Link} data-disabled={!page || !page.links.previous}
                    onClick={(event) => !page || !page.links.previous ? event.preventDefault() : null}
                    to={`/libraries/${libraryId}/books/${bookId}/pages/${page.sequenceNumber - 1}/contents/edit`}>
                    {lang.isRtl ? <IconRight height={20} /> : <IconLeft height={20} />}
                </ActionIcon>
            </Tooltip>
            <Text dir="ltr" px="xs" style={{ fontSize: 'calc(var(--mantine-font-size-sm) - 2px)', display: 'flex', alignItems: 'center' }}>{page.sequenceNumber} / {book.pageCount}</Text>
            <Tooltip key="next" label={t("actions.next")}>
                <ActionIcon variant="default" size="lg" disabled={!page || !page.links.next} component={Link} data-disabled={!page || !page.links.next}
                    onClick={(event) => !page || !page.links.next ? event.preventDefault() : null}
                    to={`/libraries/${libraryId}/books/${bookId}/pages/${page.sequenceNumber + 1}/contents/edit`}>
                    {lang.isRtl ? <IconLeft height={20} /> : <IconRight height={20} />}
                </ActionIcon>
            </Tooltip>
        </Toolbar.Group>
        <Toolbar.Divider />
        <Tooltip key="fullscreen" label={t(fullscreen ? "actions.fullscreenExit" : "actions.fullscreen")}>
            <ActionIcon variant="default" size="lg" onClick={toggle} >
                {fullscreen ? <IconFullScreenExit height={20} /> : <IconFullScreen height={20} />}
            </ActionIcon>
        </Tooltip>
    </Toolbar> : null;

    if (loadingBook || loadingPage) {
        return (
            <div style={{ position: 'fixed', top: '50%', left: '50%' }}>
                <Loader />
            </div>
        );
    }

    if (errorLoadingBook) {
        return (<Container fluid mt="sm">
            <Error title={t('page.error.loading.title')}
                detail={t('page.error.loading.detail')}
                onRetry={() => {
                    refetchBook();
                    refetchPage();
                }} />
        </Container>)
    }
    const title = page ? page.sequenceNumber : t('page.actions.add.title');

    const editor = <Editor
        ref={editorRef}
        key={`book-page-${libraryId}-${bookId}-${page?.id ?? pageNumber}`}
        language={language}
        documentId={`book-page-${libraryId}-${bookId}-${page?.id ?? pageNumber}`}
        initialContent={{ format: 'markdown', value: page?.text ?? '' }}
        featurePreset="standard"
        height="100%"
        onSave={onEditorSave} />;

    return (<Container fluid ref={ref} bg="var(--mantine-color-body)" style={{
        // Sized to exactly fill the viewport below AppShell's fixed header (60px;
        // gone once fullscreened, since the fullscreened element then covers the
        // whole screen), as a flex column: PageHeader keeps its natural height and
        // the Box below takes whatever is left via flex/minHeight, instead of this
        // page having to guess PageHeader's rendered height with a second magic
        // number - any mismatch there is exactly what used to leave a page-level
        // scrollbar.
        height: `calc(100dvh - ${fullscreen ? '0px' : '60px'})`,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    }}>
        <LoadingOverlay visible={isBusy || isAddingPage || isUpdatingPage || isUpdatingImage} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
        <PageHeader
            compact
            height={50}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.books'), href: `/libraries/${libraryId}/books`, icon: IconNames.Books },
                { title: book.title, href: `/libraries/${libraryId}/books/${bookId}`, icon: IconNames.Book },
                { title: t('book.pages'), href: `/libraries/${libraryId}/books/${bookId}?section=pages`, icon: IconNames.Pages },
                ...(page?.chapterTitle ? [{ title: page.chapterTitle, icon: IconNames.Chapters }] : []),
                { title: `${title}`, icon: IconNames.Page }
            ]}
            actions={actions}
        />
        <Box style={{
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            position: 'relative',
            margin: '0 calc(var(--mantine-spacing-md) * -1)',
        }} bg="var(--mantine-color-body)" >
            <If condition={showImge}>
                <Splitter orientation="horizontal" sizes={splitterSizes} onSizeChange={setSplitterSizes} style={{ height: '100%' }}>
                    <Splitter.Pane>
                        {editor}
                    </Splitter.Pane>
                    <Splitter.Pane>
                        <PageImage t={t} page={page} image={image} onChange={setImage} />
                    </Splitter.Pane>
                </Splitter>
            </If>
            <If condition={!showImge}>
                {editor}
            </If>
        </Box>
    </Container >);
}

export default BookPageEditPage;
