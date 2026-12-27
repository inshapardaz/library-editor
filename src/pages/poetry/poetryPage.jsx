import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { languages } from '@/i18n';
import { useGetArticleQuery, useGetArticleContentsQuery } from "@/store/slices/articles.api";
import Error from '@/components/error';
import { error as showError } from '@/utils/notifications';
import { selectedTheme, selectedAccentOverrides } from '@/store/slices/uiSlice';
import { createAppTheme } from '@/theme';
import useReaderSettings from '@/components/reader/useReaderSettings';
import classes from './poetryPage.module.css';
//----------------------------------
const getLanguage = (article, language) => {
    if (article && article.contents && article.contents[0]) {
        if (language) {
            var foundContent = article.contents.find(d => d.language === language);
            return foundContent?.language ?? 'ur';
        }
        return article.contents[0].language;
    }

    return 'ur';
}

//----------------------------------
const PoetryPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, poetryId } = useParams();
    const [searchParams] = useSearchParams();
    const requestedLanguage = searchParams.get("language");

    const appThemeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const accentOverride = accentOverrides?.[appThemeName] ?? null;
    const mantineTheme = useMemo(() => createAppTheme(appThemeName, accentOverride), [appThemeName, accentOverride]);

    // qari's <Reader> is a controlled component for every reading preference (theme, font,
    // layout/columns, zoom, ...): see useReaderSettings for why this is required for its own
    // settings panel to have any visible effect.
    const { settings: readerSettings, updateSettings: onReaderSettingsChange } = useReaderSettings();

    const {
        refetch,
        data: article,
        isError: isErrorLoadingArticle,
        isFetching: isLoadingArticle,
    } = useGetArticleQuery({
        libraryId, articleId: poetryId
    });

    const contentLanguage = useMemo(() => getLanguage(article, requestedLanguage), [article, requestedLanguage]);

    const {
        refetch: refetchContent,
        data: articleContent,
        isError: isErrorLoadingContent,
        isFetching: isLoadingContent,
    } = useGetArticleContentsQuery({
        libraryId,
        articleId: poetryId,
        language: contentLanguage
    }, {
        skip: isLoadingArticle || isErrorLoadingArticle || !libraryId || poetryId == null || contentLanguage == null
    });

    const direction = languages[contentLanguage]?.dir ?? 'auto';

    if (isLoadingArticle || isLoadingContent) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (isErrorLoadingArticle || isErrorLoadingContent || !articleContent?.text) {
        return (<Container fluid mt="sm">
            <Error title={t('poetry.error.loading.title')}
                detail={t('poetry.error.loading.detail')}
                onRetry={() => { refetch(); refetchContent(); }}
                onBack={() => navigate(`/libraries/${libraryId}/poetry`)} />
        </Container>);
    }

    return (<div className={classes.reader}>
        <Reader
            source={{ type: 'markdown', content: articleContent.text }}
            bookInfo={{ title: article.title, author: article.authors?.map(a => a.name).join(', ') }}
            direction={direction}
            {...readerSettings}
            onSettingsChange={onReaderSettingsChange}
            mantineTheme={mantineTheme}
            enableChapterList={false}
            showCloseButton
            onClose={() => navigate(`/libraries/${libraryId}/poetry`)}
            onError={(e) => {
                console.error(e);
                showError({ message: t('poetry.error.loading.detail') });
            }}
        />
    </div>)
}

export default PoetryPage;
