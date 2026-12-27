import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import cx from 'clsx';

// UI library imports
import {
    Button,
    Checkbox,
    Group,
    Stack,
    Text,
    Tooltip
} from '@mantine/core';
import { Draggable } from '@hello-pangea/dnd';

// Local imports
import { IconEdit, IconReaderText, IconGripVertical, IconWriter, IconReviewer } from '@/components/icons';
import classes from './items.module.css';
import IconText from '@/components/iconText';
import If from '@/components/if';
import ChapterEditForm from './chapterEditForm';
import ChapterDeleteButton from './chapterDeleteButton';

//---------------------------------------------
const BookChapterListItem = ({ t, libraryId, book, chapter, index, isSelected = false, onSelectChanged = () => { } }) => {
    // Prefer the chapter's own typed content; if it has none but scanned
    // pages have been assigned to it, read those instead (opening on the
    // chapter's first page), rather than linking to an empty text reader.
    const hasChapterContent = chapter.contents?.length > 0;
    const hasChapterPages = chapter.firstPageIndex != null;
    const readLink = hasChapterContent
        ? `/libraries/${libraryId}/books/${book.id}/chapters/${chapter.chapterNumber}`
        : hasChapterPages
            ? `/libraries/${libraryId}/books/${book.id}/ebook?mode=pages&chapterId=${chapter.id}`
            : null;

    return (
        <Draggable key={chapter.id} index={index} draggableId={`${chapter.id}`}>
            {(provided, snapshot) => (
                <div
                    className={cx(classes.item, { [classes.itemDragging]: snapshot.isDragging })}
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                >
                    <div {...provided.dragHandleProps} className={classes.dragHandle}>
                        <IconGripVertical size={18} stroke={1.5} />
                    </div>
                    <Checkbox className={classes.selection}
                        checked={isSelected}
                        onChange={(e) => onSelectChanged(e.currentTarget.checked)} />
                    <Text c="accent" className={classes.symbol}>{chapter.chapterNumber}</Text>
                    <Group className={classes.details}>
                        <Stack gap="sm">
                            <Text fw={700} component={Link} to={`/libraries/${libraryId}/books/${book.id}/chapters/${chapter.chapterNumber}/contents/edit`}>
                                {chapter.title}
                            </Text>
                        </Stack>
                        <span style={{ flex: 1 }}></span>
                        <If condition={chapter.writerAccountId}>
                            <IconText text={chapter.writerAccountName} size="sm"
                                icon={<IconWriter style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <If condition={chapter.reviewerAccountId}>
                            <IconText text={chapter.reviewerAccountName} size="sm"
                                icon={<IconReviewer style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <Text c="dimmed" size="sm">
                            {t(`editingStatus.${chapter.status}`)}
                        </Text>
                        <If condition={readLink}>
                            <Button component={Link} to={readLink}
                                variant='light' color='accent' radius='xl' size='xs'
                                leftSection={<IconReaderText height={14} />}>
                                {t('book.actions.read.title')}
                            </Button>
                        </If>
                        <If condition={chapter.links.update || chapter.links.delete}>
                            <Button.Group>
                                <If condition={chapter.links.update}>
                                    <ChapterEditForm libraryId={libraryId} bookId={book.id} chapter={chapter}>
                                        <Tooltip label={t('actions.edit')}>
                                            <Button variant='default' size='xs'>
                                                <IconEdit height={14} />
                                            </Button>
                                        </Tooltip>
                                    </ChapterEditForm>
                                </If>
                                <If condition={chapter.links.delete}>
                                    <ChapterDeleteButton chapters={[chapter]} t={t} type='default' size='xs' />
                                </If>
                            </Button.Group>
                        </If>
                    </Group>
                </div>
            )}
        </Draggable>
    );
};


BookChapterListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    book: PropTypes.shape({
        id: PropTypes.number,
    }),
    index: PropTypes.number,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    chapter: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        chapterNumber: PropTypes.number,
        status: PropTypes.string,
        description: PropTypes.string,
        writerAccountId: PropTypes.number,
        writerAccountName: PropTypes.string,
        reviewerAccountId: PropTypes.number,
        reviewerAccountName: PropTypes.string,
        firstPageIndex: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.object),
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
        }),
        publisher: PropTypes.string,
        language: PropTypes.string,
        isPublic: PropTypes.bool,
        copyrights: PropTypes.string,
        pageCount: PropTypes.number,
        pageStatus: PropTypes.arrayOf(PropTypes.shape({
            status: PropTypes.string,
            count: PropTypes.number,
            percentage: PropTypes.number
        })),
    }),
    isLoading: PropTypes.object,
    writerAssignmentFilter: PropTypes.string,
    reviewerAssignmentFilter: PropTypes.string,
    sortBy: PropTypes.string,
    sortDirection: PropTypes.string,
    status: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
};

export default BookChapterListItem;