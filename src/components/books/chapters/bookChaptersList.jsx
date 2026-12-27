import PropTypes from 'prop-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Button,
    Checkbox,
    Group,
    Tooltip,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

// Local imports
import { useGetBookChaptersQuery, useUpdateChapterSequenceMutation } from '@/store/slices/books.api';
import { IconAdd } from '@/components/icons';
import DataView from '@/components/dataView';
import ChapterEditForm from './chapterEditForm';
import ChapterDeleteButton from './chapterDeleteButton';
import ChapterAssignButton from './chapterAssignButton';
import ChapterStatusButton from './chapterStatusButton';
import BookChapterListItem from './bookChapterListItem';
import AddChapterListItem from './addChapterListItem';
import { error, success } from '@/utils/notifications';

//------------------------------------------------------

const ADD_CHAPTER_ITEM_ID = '__add-chapter__';

const BookChaptersList = ({ libraryId, book, isLoading }) => {
    const { t } = useTranslation();
    const [selection, setSelection] = useState([]);
    const [selectedChapters, setSelectedChapters] = useState([]);
    const isNarrow = useMediaQuery('(max-width: 48em)');
    const actionSize = isNarrow ? 'xs' : undefined;

    //--- Data operations -------------------------
    const {
        data: chapters,
        error: errorLoadingChapters,
        isFetching: loadingChapters,
        refetch
    } = useGetBookChaptersQuery({
        libraryId,
        bookId: book?.id
    }, { skip: isLoading || !libraryId || book === null || book?.id === null });

    const [updateChapterSequence, { isLoading: isUpdatingSequence }] =
        useUpdateChapterSequenceMutation();

    const onOrderChanged = ({ destination, source }) => {
        const fromIndex = source.index;
        const toIndex = destination.index;
        let payload = [...chapters.data];
        if (fromIndex !== toIndex) {
            const element = payload[fromIndex];
            payload.splice(fromIndex, 1);
            payload.splice(toIndex, 0, element);

            payload = payload.map((item, index) => ({
                id: item.id,
                chapterNumber: index + 1,
            }));

            return updateChapterSequence({ libraryId, bookId: book.id, payload })
                .unwrap()
                .then(() =>
                    success({ message: t("chapter.actions.reorder.success") })
                )
                .catch(() =>
                    error({ message: t("chapter.actions.reorder.error") })
                );
        }
    }

    //--- Selection ------------------------------------
    const onSelectChanged = (selectedChapter, checked) => {
        const newSelection = [...selection];

        if (checked) {
            newSelection.push(selectedChapter.chapterNumber);
        } else {
            const currentIndex = selection.indexOf(selectedChapter.chapterNumber);
            newSelection.splice(currentIndex, 1);
        }

        setSelection(newSelection);
        setSelectedChapters(
            chapters.data.filter((p) => newSelection.includes(p.chapterNumber))
        );
    };

    const clearSelection = () => {
        setSelection([]);
        setSelectedChapters([]);
    }

    const onSelectAll = () => {
        if (chapters.data.length > 0 && selection.length === chapters.data.length) {
            clearSelection();
        } else {
            setSelection(chapters.data.map((p) => p.chapterNumber));
            setSelectedChapters(chapters.data);
        }
    };

    const hasAllSelected = selection.length === chapters?.data.length;
    const hasPartialSelection =
        selection.length > 0 && selection.length < chapters?.data.length;
    //------------------------------------------------------

    return <DataView
        emptyText={t('pages.empty.title')}
        dataSource={chapters ? { ...chapters, data: [...chapters.data, { id: ADD_CHAPTER_ITEM_ID }] } : chapters}
        isFetching={Boolean(isLoading | loadingChapters | isUpdatingSequence)}
        isError={errorLoadingChapters}
        draggable
        droppableId="draggable-books-chapters"
        onOrderChanged={onOrderChanged}
        errorTitle={t('book.error.loading.title')}
        errorDetail={t('book.error.loading.detail')}
        showViewToggle={false}
        defaultViewType="list"
        viewToggleKey="book-chapter-list"
        showPagination={false}
        onReload={refetch}
        listItemRender={(chapter, index) => chapter.id === ADD_CHAPTER_ITEM_ID
            ? <AddChapterListItem key="add-chapter" t={t} libraryId={libraryId} bookId={book.id} />
            : <BookChapterListItem t={t}
                libraryId={libraryId}
                book={book}
                key={chapter.id}
                index={index}
                chapter={chapter}
                isSelected={selection.indexOf(
                    chapter.chapterNumber
                ) >= 0}
                onSelectChanged={(checked) => onSelectChanged(chapter, checked)} />}
        showSearch={false}
        actions={
            <Group wrap="nowrap" gap={isNarrow ? 'xs' : undefined}>
                <Checkbox
                    size={isNarrow ? 'xs' : undefined}
                    onChange={onSelectAll}
                    checked={hasAllSelected}
                    indeterminate={hasPartialSelection} />
                <Button.Group>
                    <ChapterEditForm libraryId={libraryId} bookId={book.id} >
                        <Tooltip label={t('chapter.actions.add.label')}>
                            <Button variant='default' size={actionSize}>
                                <IconAdd />
                            </Button>
                        </Tooltip>
                    </ChapterEditForm>
                    <ChapterDeleteButton chapters={selectedChapters} t={t} type='default' size={actionSize} onDeleted={clearSelection} />
                    <ChapterAssignButton libraryId={libraryId} chapters={selectedChapters} t={t} type='default' buttonSize={actionSize} onCompleted={clearSelection} />
                    <ChapterStatusButton chapters={selectedChapters} t={t} type='default' buttonSize={actionSize} onCompleted={clearSelection} />
                </Button.Group>
            </Group>
        }
        cols={{ base: 1, xs: 2, sm: 2, md: 3, lg: 3, xl: 4 }}

    />;
}

BookChaptersList.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        authors: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
        }),
        publisher: PropTypes.string,
        language: PropTypes.string,
        isPublic: PropTypes.bool,
        copyrights: PropTypes.string,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
    }),
    isLoading: PropTypes.bool
};

export default BookChaptersList;