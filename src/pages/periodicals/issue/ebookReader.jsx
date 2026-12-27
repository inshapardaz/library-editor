import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { languages } from '@/i18n';
import { useGetPeriodicalByIdQuery } from '@/store/slices/periodicals.api';
import { useGetIssueQuery, useGetIssuePagesQuery } from '@/store/slices/issues.api';
import { useGetIssueArticlesQuery } from '@/store/slices/issueArticles.api';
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

const IssueEBookReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, periodicalId, volumeNumber, issueNumber } = useParams();
    const [searchParams] = useSearchParams();
    const requestedMode = searchParams.get('mode');
    const requestedFileId = searchParams.get('fileId');
    const requestedArticleId = searchParams.get('articleId');
    const appThemeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const accentOverride = accentOverrides?.[appThemeName] ?? null;
    const mantineTheme = useMemo(() => createAppTheme(appThemeName, accentOverride), [appThemeName, accentOverride]);

    // qari's <Reader> is a controlled component for every reading preference (theme, font,
    // layout/columns, zoom, ...): see useReaderSettings for why this is required for its own
    // settings panel to have any visible effect.
    const { settings: readerSettings, updateSettings: onReaderSettingsChange } = useReaderSettings();

    const {
        data: periodical,
        error: errorLoadingPeriodical,
        isFetching: loadingPeriodical,
        refetch: refetchPeriodical
    } = useGetPeriodicalByIdQuery({
        libraryId,
        periodicalId
    });

    const {
        data: issue,
        error: errorLoadingIssue,
        isFetching: loadingIssue,
        refetch: refetchIssue
    } = useGetIssueQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber
    });

    const selectedLanguage = useMemo(() => periodical?.language ?? "ur", [periodical]);

    // A specific file from the issue's files tab, e.g. ?fileId=123 - takes
    // priority over the default priority-based selection below, and must
    // itself be an epub/pdf (that tab only offers reading for those).
    const selectedFileContent = useMemo(() => requestedFileId
        ? issue?.contents?.find((c) => String(c.id) === requestedFileId)
        : null, [issue?.contents, requestedFileId]);

    const epubContent = useMemo(() => issue?.contents?.find(isEpubFile), [issue?.contents]);
    const pdfContent = useMemo(() => issue?.contents?.find(isPdfFile), [issue?.contents]);

    // Same priority order as the read button's default choice: epub, pdf, articles-as-markdown,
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
        if (issue?.articleCount > 0) return 'markdown';
        if (issue?.pageCount > 0) return 'pages';
        return null;
    }, [requestedFileId, selectedFileContent, requestedMode, epubContent, pdfContent, issue?.articleCount, issue?.pageCount]);

    // Epub/pdf/markdown/pages content all carry no reliable direction metadata of their own
    // (and qari's own content-sniffing auto-detection can get it wrong, e.g. for scanned page
    // images or short articles) - take direction from the periodical's own language instead,
    // for every mode.
    const direction = languages[periodical?.language]?.dir ?? 'auto';

    const {
        data: articles,
        error: errorLoadingArticles,
        isFetching: loadingArticles,
        refetch: refetchArticles
    } = useGetIssueArticlesQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        pageSize: issue?.articleCount
    }, { skip: mode !== 'markdown' || loadingIssue || errorLoadingIssue || !issue?.id });

    const {
        data: pages,
        error: errorLoadingPages,
        isFetching: loadingPages,
        refetch: refetchPages
    } = useGetIssuePagesQuery({
        url: issue?.links?.pages,
        status: PageStatus.All,
        pageSize: issue?.pageCount,
    }, { skip: mode !== 'pages' || loadingIssue || errorLoadingIssue || !issue?.links?.pages });

    const [source, setSource] = useState(null);
    const [initialChapter, setInitialChapter] = useState(undefined);
    const [loadingContent, setLoadingContent] = useState(false);
    const [contentError, setContentError] = useState(false);

    // qari auto-splits a markdown source into chapters at each top-level heading (see its
    // markdown-parser), so the whole issue's article list/navigation comes for free out of one
    // "# {article title}\n\n{article markdown}" concatenation - no epub needs building.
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
            if (!articles?.data?.length) return;

            setLoadingContent(true);
            Promise.all(articles.data.map((article) =>
                axiosPrivate({
                    url: `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}/articles/${article.sequenceNumber}/contents`,
                    method: 'get',
                    params: { language: selectedLanguage },
                }).then((response) => `# ${article.title}\n\n${response.data?.text ?? ''}`)
            ))
                .then((articleMarkdowns) => {
                    if (!cancelled) setSource({ type: 'markdown', content: articleMarkdowns.join('\n\n') });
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
            // sharing the same issue article are grouped under their article's own heading,
            // so qari still auto-splits them into real chapters (see its markdown-parser) -
            // this also gives a specific article's pages an index to jump to via
            // `initialChapter` below, rather than the whole thing being one giant chapter.
            const sortedPages = pages.data.slice().sort((a, b) => a.sequenceNumber - b.sequenceNumber);
            const runs = [];
            for (const page of sortedPages) {
                const articleId = page.articleId ?? null;
                const last = runs[runs.length - 1];
                if (last && last.articleId === articleId) {
                    last.pages.push(page);
                } else {
                    runs.push({ articleId, pages: [page] });
                }
            }

            const markdown = runs.map((run) => {
                const title = run.pages[0].articleName || t('pages.label', { sequenceNumber: run.pages[0].sequenceNumber });
                const images = run.pages.map((page) => `![${page.sequenceNumber}](${page.links?.image})`).join('\n\n');
                return `# ${title}\n\n${images}`;
            }).join('\n\n');

            if (requestedArticleId) {
                const targetArticleId = Number(requestedArticleId);
                const targetRunIndex = runs.findIndex((run) => run.articleId === targetArticleId);
                if (!cancelled && targetRunIndex >= 0) setInitialChapter(targetRunIndex);
            }
            setSource({ type: 'markdown', content: markdown });
        }

        return () => {
            cancelled = true;
        };
    };

    useEffect(loadContent, [mode, articles, pages, epubContent, pdfContent, selectedFileContent, requestedFileId, requestedArticleId, libraryId, periodicalId, volumeNumber, issueNumber, selectedLanguage, t]);

    const loadingData = loadingPeriodical || loadingIssue ||
        (mode === 'markdown' && (loadingArticles || loadingContent)) ||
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

    if (errorLoadingPeriodical || errorLoadingIssue || errorLoadingArticles || errorLoadingPages || contentError || !mode || !source) {
        return (<Container fluid mt="sm">
            <Error title={t('issue.error.loading.title')}
                detail={t('issue.error.loading.detail')}
                onRetry={() => {
                    refetchPeriodical();
                    refetchIssue();
                    refetchArticles();
                    refetchPages();
                    loadContent();
                }}
                onBack={() => navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}`)} />
        </Container>);
    }

    return (<div className={classes.reader}>
        <Reader
            source={source}
            bookInfo={{ title: periodical?.title }}
            direction={direction}
            initialChapter={initialChapter}
            {...readerSettings}
            onSettingsChange={onReaderSettingsChange}
            mantineTheme={mantineTheme}
            showCloseButton
            onClose={() => navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}?section=${requestedFileId ? 'files' : 'articles'}`)}
            onError={(e) => {
                console.error(e);
                showError({ message: t('issue.error.loading.detail') });
            }}
        />
    </div>)
}

export default IssueEBookReaderPage;
