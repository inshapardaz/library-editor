import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import cx from 'clsx';

// UI library imports
import {
    ActionIcon,
    Button,
    Checkbox,
    Group,
    HoverCard,
    Stack,
    Text,
    Tooltip
} from '@mantine/core';
import { Draggable } from '@hello-pangea/dnd';

// Local imports
import { IconEdit, IconEye, IconReaderText, IconGripVertical, IconWriter, IconReviewer } from '@/components/icons';
import classes from './items.module.css';
import IconText from '@/components/iconText';
import If from '@/components/if';
import Img from '@/components/img';
import PageEditForm from './pageEditForm';
import PageDeleteButton from './pageDeleteButton';

//---------------------------------------------
const PageListItem = ({ t, libraryId, book, page, index, isSelected = false, onSelectChanged = () => { } }) => {
    return (
        <Draggable key={page.sequenceNumber} index={index} draggableId={`${page.sequenceNumber}`}>
            {(provided, snapshot) => (
                <div
                    className={cx(classes.item, { [classes.itemDragging]: snapshot.isDragging })}
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                >
                    <div {...provided.dragHandleProps} className={classes.dragHandle}>
                        <IconGripVertical size={18} stroke={1.5} />
                    </div>
                    <Checkbox className={classes.selection} checked={isSelected}
                        onChange={e => onSelectChanged(e.currentTarget.checked)} />
                    <Text c="accent" className={classes.symbol}>{page.sequenceNumber}</Text>
                    <Group className={classes.details}>
                        <Stack gap="sm">
                            <Group gap="xs" wrap="nowrap">
                                <Text fw={700} component={Link} to={`/libraries/${libraryId}/books/${book.id}/pages/${page.sequenceNumber}/contents/edit`}>
                                    {page.chapterTitle || t('pages.label', { sequenceNumber: page.sequenceNumber })}
                                </Text>
                                <If condition={page?.links?.image}>
                                    <HoverCard width={200} shadow="md" withArrow position="right">
                                        <HoverCard.Target>
                                            <ActionIcon className={classes.imagePreviewButton} variant='subtle' color='accent' size='sm'>
                                                <IconEye height={14} />
                                            </ActionIcon>
                                        </HoverCard.Target>
                                        <HoverCard.Dropdown p={4}>
                                            <Img w={192} fit="contain" src={page?.links?.image} />
                                        </HoverCard.Dropdown>
                                    </HoverCard>
                                </If>
                            </Group>
                        </Stack>
                        <span style={{ flex: 1 }}></span>
                        <If condition={page.writerAccountId}>
                            <IconText text={page.writerAccountName} size="sm"
                                icon={<IconWriter style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <If condition={page.reviewerAccountId}>
                            <IconText text={page.reviewerAccountName} size="sm"
                                icon={<IconReviewer style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <Text c="dimmed" size="sm">
                            {t(`editingStatus.${page.status}`)}
                        </Text>
                        <Button component={Link} to={`/libraries/${libraryId}/books/${book.id}/pages/${page.sequenceNumber}`}
                            variant='light' color='accent' radius='xl' size='xs'
                            leftSection={<IconReaderText height={14} />}>
                            {t('book.actions.read.title')}
                        </Button>
                        <If condition={page.links.update || page.links.delete}>
                            <Button.Group>
                                <If condition={page.links.update}>
                                    <PageEditForm libraryId={libraryId} bookId={book.id} page={page}>
                                        <Tooltip label={t('actions.edit')}>
                                            <Button variant='default' size='xs'>
                                                <IconEdit height={14} />
                                            </Button>
                                        </Tooltip>
                                    </PageEditForm>
                                </If>
                                <If condition={page.links.delete}>
                                    <PageDeleteButton pages={[page]} t={t} type='default' size='xs' />
                                </If>
                            </Button.Group>
                        </If>
                    </Group>
                </div>
            )}
        </Draggable>
    );
};

PageListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    book: PropTypes.shape({
        id: PropTypes.number,
    }),
    index: PropTypes.number,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    page: PropTypes.shape({
        sequenceNumber: PropTypes.number,
        status: PropTypes.string,
        description: PropTypes.string,
        writerAccountId: PropTypes.number,
        writerAccountName: PropTypes.string,
        reviewerAccountId: PropTypes.number,
        reviewerAccountName: PropTypes.string,
        chapterId: PropTypes.number,
        chapterTitle: PropTypes.string,
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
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
export default PageListItem;