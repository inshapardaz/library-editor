import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { languages } from '@/i18n';
import { useGetBookQuery, useGetBookChaptersQuery, useGetBookPagesQuery } from '@/store/slices/books.api';
import { axiosPrivate } from '@/utils/axios.helpers';
import { fetchFileArrayBuffer } from '@/utils/fetchFileArrayBuffer';
import isEpubFile from '@/components/files/isEpubFile';
import isPdfFile from '@/components/files/isPdfFile';
import { PageStatus } from '@/models';
import Error from '@/components/error';
import { error as showError } from '@/utils/notifications';
import { selectedTheme, selectedAccentOverrides } from '@/store/slices/uiSlice';
import { createAppTheme } from '@/theme';
import useReaderSettings from '@/components/reader/useReaderSettings';
import classes from './ebookReader.module.css'
//------------------------------------------------------

const EBookReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, bookId } = useParams();
    const [searchParams] = useSearchParams();
    const requestedMode = searchParams.get('mode');
    const requestedFileId = searchParams.get('fileId');
    const requestedChapterId = searchParams.get('chapterId');
    const appThemeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const accentOverride = accentOverrides?.[appThemeName] ?? null;
    const mantineTheme = useMemo(() => createAppTheme(appThemeName, accentOverride), [appThemeName, accentOverride]);

    // qari's <Reader> is a controlled component for every reading preference (theme, font,
    // layout/columns, zoom, ...): see useReaderSettings for why this is required for its own
    // settings panel to have any visible effect.
    const { settings: readerSettings, updateSettings: onReaderSettingsChange } = useReaderSettings();

    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch: refetchBook
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    const selectedLanguage = useMemo(() => book?.language ?? "ur", [book]);

    // A specific file from the book's files tab, e.g. ?fileId=123 - takes
    // priority over the default priority-based selection below, and must
    // itself be an epub/pdf (that tab only offers reading for those).
    const selectedFileContent = useMemo(() => requestedFileId
        ? book?.contents?.find((c) => String(c.id) === requestedFileId)
        : null, [book?.contents, requestedFileId]);

    const epubContent = useMemo(() => book?.contents?.find(isEpubFile), [book?.contents]);
    const pdfContent = useMemo(() => book?.contents?.find(isPdfFile), [book?.contents]);

    // Same priority order as the read button's default choice: epub, pdf, chapters-as-markdown,
    // then scanned pages.
    const mode = useMemo(() => {
        if (requestedFileId) {
            if (isEpubFile(selectedFileContent)) return 'epub';
            if (isPdfFile(selectedFileContent)) return 'pdf';
            return null;
        }
        if (requestedMode) return requestedMode;
        if (epubContent) return 'epub';
        if (pdfContent) return 'pdf';
        if (book?.chapterCount > 0) return 'markdown';
        if (book?.pageCount > 0) return 'pages';
        return null;
    }, [requestedFileId, selectedFileContent, requestedMode, epubContent, pdfContent, book?.chapterCount, book?.pageCount]);

    // Epub/pdf/markdown/pages content all carry no reliable direction metadata
    // of their own (and qari's own content-sniffing auto-detection can get it
    // wrong, e.g. for scanned page images or short chapters) - take direction
    // from the book's own language instead, for every mode.
    const direction = languages[book?.language]?.dir ?? 'auto';

    const {
        data: chapters,
        error: errorLoadingChapters,
        isFetching: loadingChapters,
        refetch: refetchChapters
    } = useGetBookChaptersQuery({
        libraryId,
        bookId: book?.id
    }, { skip: mode !== 'markdown' || loadingBook || errorLoadingBook || !book?.id });

    const {
        data: pages,
        error: errorLoadingPages,
        isFetching: loadingPages,
        refetch: refetchPages
    } = useGetBookPagesQuery({
        libraryId,
        bookId: book?.id,
        status: PageStatus.All,
        pageSize: book?.pageCount,
    }, { skip: mode !== 'pages' || loadingBook || errorLoadingBook || !book?.id });

    const [source, setSource] = useState(null);
    const [initialChapter, setInitialChapter] = useState(undefined);
    const [loadingContent, setLoadingContent] = useState(false);
    const [contentError, setContentError] = useState(false);

    // qari auto-splits a markdown source into chapters at each top-level heading (see its
    // markdown-parser), so the whole book's chapter list/navigation comes for free out of one
    // "# {chapter title}\n\n{chapter markdown}" concatenation - no epub needs building.
    const loadContent = () => {
        if (!mode) return;

        let cancelled = false;
        setContentError(false);
        setSource(null);
        setInitialChapter(undefined);

        if (mode === 'epub' || mode === 'pdf') {
            const content = requestedFileId ? selectedFileContent : (mode === 'epub' ? epubContent : pdfContent);
            if (!content?.links?.download) return;

            setLoadingContent(true);
            fetchFileArrayBuffer(content.links.download)
                .then((data) => {
                    if (!cancelled) setSource({ type: mode, data });
                })
                .catch((e) => {
                    console.error(e);
                    if (!cancelled) setContentError(true);
                })
                .finally(() => {
                    if (!cancelled) setLoadingContent(false);
                });
        } else if (mode === 'markdown') {
            if (!chapters?.data?.length) return;

            setLoadingContent(true);
            Promise.all(chapters.data.map((chapter) =>
                axiosPrivate({
                    url: `/libraries/${libraryId}/books/${bookId}/chapters/${chapter.chapterNumber}/contents`,
                    method: 'get',
                    params: { language: selectedLanguage },
                }).then((response) => `# ${chapter.title}\n\n${response.data?.text ?? ''}`)
            ))
                .then((chapterMarkdowns) => {
                    if (!cancelled) setSource({ type: 'markdown', content: chapterMarkdowns.join('\n\n') });
                })
                .catch((e) => {
                    console.error(e);
                    if (!cancelled) setContentError(true);
                })
                .finally(() => {
                    if (!cancelled) setLoadingContent(false);
                });
        } else if (mode === 'pages') {
            if (!pages?.data?.length) return;

            // qari has no dedicated "page images" source: feeding it a markdown document
            // of one image per page renders the scanned pages as a book. Consecutive pages
            // sharing the same book chapter are grouped under their chapter's own heading,
            // so qari still auto-splits them into real chapters (see its markdown-parser) -
            // this also gives a specific chapter's pages an index to jump to via
            // `initialChapter` below, rather than the whole thing being one giant chapter.
            const sortedPages = pages.data.slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber);
            const runs = [];
            for (const page of sortedPages) {
                const chapterId = page.chapterId ?? null;
                const last = runs[runs.length - 1];
                if (last && last.chapterId === chapterId) {
                    last.pages.push(page);
                } else {
                    runs.push({ chapterId, pages: [page] });
                }
            }

            const markdown = runs.map((run) => {
                const title = run.pages[0].chapterTitle || t('pages.label', { sequenceNumber: run.pages[0].sequenceNumber });
                const images = run.pages.map((page) => `![${page.sequenceNumber}](${page.links?.image})`).join('\n\n');
                return `# ${title}\n\n${images}`;
            }).join('\n\n');

            if (requestedChapterId) {
                const targetChapterId = Number(requestedChapterId);
                const targetRunIndex = runs.findIndex((run) => run.chapterId === targetChapterId);
                if (!cancelled && targetRunIndex >= 0) setInitialChapter(targetRunIndex);
            }
            setSource({ type: 'markdown', content: markdown });
        }

        return () => {
            cancelled = true;
        };
    };

    useEffect(loadContent, [mode, chapters, pages, epubContent, pdfContent, selectedFileContent, requestedFileId, requestedChapterId, libraryId, bookId, selectedLanguage, t]);

    const loadingData = loadingBook ||
        (mode === 'markdown' && (loadingChapters || loadingContent)) ||
        (mode === 'pages' && loadingPages) ||
        ((mode === 'epub' || mode === 'pdf') && loadingContent);

    if (loadingData) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (errorLoadingBook || errorLoadingChapters || errorLoadingPages || contentError || !mode || !source) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={() => {
                    refetchBook();
                    refetchChapters();
                    refetchPages();
                    loadContent();
                }} />
        </Container>);
    }

    return (<div className={classes.reader}>
        <Reader
            source={source}
            bookInfo={{ title: book.title, author: book.authors?.map(a => a.name).join(', ') }}
            direction={direction}
            initialChapter={initialChapter}
            {...readerSettings}
            onSettingsChange={onReaderSettingsChange}
            mantineTheme={mantineTheme}
            showCloseButton
            onClose={() => navigate(`/libraries/${libraryId}/books/${book.id}?section=${requestedFileId ? 'files' : 'chapters'}`)}
            onError={(e) => {
                console.error(e);
                showError({ message: t('book.error.loading.detail') });
            }}
        />
    </div>)
}

export default EBookReaderPage;
