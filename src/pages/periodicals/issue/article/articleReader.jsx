import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { languages } from '@/i18n';
import { useGetPeriodicalByIdQuery } from '@/store/slices/periodicals.api';
import { useGetIssueArticleQuery, useGetIssueArticleContentQuery } from '@/store/slices/issueArticles.api';
import Error from '@/components/error';
import { error as showError } from '@/utils/notifications';
import { selectedTheme, selectedAccentOverrides } from '@/store/slices/uiSlice';
import { createAppTheme } from '@/theme';
import useReaderSettings from '@/components/reader/useReaderSettings';
import classes from './articleReader.module.css'
//------------------------------------------------------

const IssueArticleReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, periodicalId, volumeNumber, issueNumber, articleNumber } = useParams();
    const appThemeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const accentOverride = accentOverrides?.[appThemeName] ?? null;
    const mantineTheme = useMemo(() => createAppTheme(appThemeName, accentOverride), [appThemeName, accentOverride]);

    // qari's <Reader> is a controlled component for every reading preference (theme, font,
    // layout/columns, zoom, ...): its own settings UI never updates these itself, it only
    // calls `onSettingsChange` and expects the host to feed the merged result back in as
    // props - otherwise every click on its theme/layout/font/zoom controls is a silent no-op.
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

    const selectedLanguage = useMemo(() => periodical?.language ?? "ur", [periodical]);

    const {
        data: article,
        error: errorLoadingArticle,
        isFetching: loadingArticle,
        refetch: refetchArticle
    } = useGetIssueArticleQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        articleNumber
    }, { skip: loadingPeriodical || errorLoadingPeriodical || !libraryId || !periodicalId || !volumeNumber || !issueNumber || !articleNumber });

    const {
        data: articleContent,
        error: errorLoadingContent,
        isFetching: loadingContent,
        refetch: refetchContent
    } = useGetIssueArticleContentQuery({
        libraryId,
        periodicalId,
        volumeNumber,
        issueNumber,
        articleNumber,
        language: selectedLanguage
    }, {
        skip: loadingPeriodical || errorLoadingPeriodical || loadingArticle || errorLoadingArticle || !libraryId || !periodicalId || !volumeNumber || !issueNumber || !articleNumber || !selectedLanguage
    });

    // Article text carries no reliable direction metadata of its own, so take direction from
    // the periodical's own language instead, same as the issue-level reader.
    const direction = languages[periodical?.language]?.dir ?? 'auto';

    if (loadingPeriodical || loadingArticle || loadingContent) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (errorLoadingPeriodical || errorLoadingArticle || errorLoadingContent) {
        return (<Container fluid mt="sm">
            <Error title={t('issueArticle.error.loading.title')}
                detail={t('issueArticle.error.loading.detail')}
                onRetry={() => {
                    refetchPeriodical();
                    refetchArticle();
                    refetchContent();
                }}
                onBack={() => navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}?section=articles`)} />
        </Container>);
    }

    return (<div className={classes.reader}>
        {articleContent && (
            <Reader
                source={{ type: 'markdown', content: articleContent.text }}
                bookInfo={{ title: article.title, author: article.authors?.map(a => a.name).join(', ') }}
                direction={direction}
                {...readerSettings}
                onSettingsChange={onReaderSettingsChange}
                mantineTheme={mantineTheme}
                enableChapterList={false}
                enableBookmarks={false}
                enableNotes={false}
                enableSearch={false}
                showCloseButton
                onClose={() => navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeNumber}/issues/${issueNumber}?section=articles`)}
                onError={(e) => {
                    console.error(e);
                    showError({ message: t('issueArticle.error.loading.detail') });
                }}
            />
        )}
    </div>)
}

export default IssueArticleReaderPage;
