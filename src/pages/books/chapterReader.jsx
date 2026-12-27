import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

// UI library import
import { Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { useGetBookQuery, useGetChapterQuery, useGetChapterContentsQuery } from '@/store/slices/books.api';
import Error from '@/components/error';
import { error as showError } from '@/utils/notifications';
import { selectedTheme, selectedAccentOverrides } from '@/store/slices/uiSlice';
import { createAppTheme } from '@/theme';
import useReaderSettings from '@/components/reader/useReaderSettings';
import classes from './chapterReader.module.css'
//------------------------------------------------------

const ChapterReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, bookId, chapterNumber } = useParams();
    const appThemeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const accentOverride = accentOverrides?.[appThemeName] ?? null;
    const mantineTheme = useMemo(() => createAppTheme(appThemeName, accentOverride), [appThemeName, accentOverride]);

    // qari's <Reader> is a controlled component for every reading preference (theme, font,
    // layout/columns, zoom, ...): its own settings UI never updates these itself, it only
    // calls `onSettingsChange` and expects the host to feed the merged result back in as
    // props — otherwise every click on its theme/layout/font/zoom controls is a silent no-op.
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

    const {
        data: chapter,
        error: errorLoadingChapter,
        isFetching: loadingChapter,
        refetch: refetchChapter
    } = useGetChapterQuery({
        libraryId,
        bookId,
        chapterNumber
    }, { skip: loadingBook || errorLoadingBook || !libraryId || !bookId || !chapterNumber });

    const {
        data: chapterContent,
        error: errorLoadingContent,
        isFetching: loadingContent,
        refetch: refetchContent
    } = useGetChapterContentsQuery({
        libraryId,
        bookId,
        chapterNumber,
        language: selectedLanguage
    }, {
        skip: loadingBook || errorLoadingBook || loadingChapter || errorLoadingChapter || !libraryId || !bookId || !chapterNumber || !selectedLanguage
    });

    if (loadingBook || loadingChapter || loadingContent) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (errorLoadingBook || errorLoadingChapter || errorLoadingContent) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={() => {
                    refetchBook();
                    refetchChapter();
                    refetchContent();
                }} />
        </Container>);
    }

    return (<div className={classes.reader}>
        {chapterContent && (
            <Reader
                source={{ type: 'markdown', content: chapterContent.text }}
                bookInfo={{ title: chapter.title, author: book.authors?.map(a => a.name).join(', ') }}
                {...readerSettings}
                onSettingsChange={onReaderSettingsChange}
                mantineTheme={mantineTheme}
                enableChapterList={false}
                enableBookmarks={false}
                enableNotes={false}
                enableSearch={false}
                showCloseButton
                onClose={() => navigate(`/libraries/${libraryId}/books/${book.id}?section=chapters`)}
                onError={(e) => {
                    console.error(e);
                    showError({ message: t('book.error.loading.detail') });
                }}
            />
        )}
    </div>)
}

export default ChapterReaderPage;
