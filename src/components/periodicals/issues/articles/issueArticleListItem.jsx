import PropTypes from 'prop-types';
import { useMemo } from 'react';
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
import { IconEdit, IconDelete, IconReaderText, IconGripVertical, IconWriter, IconReviewer } from '@/components/icons';
import classes from './items.module.css';
import IconText from '@/components/iconText';
import If from '@/components/if';
import IssueArticleDeleteButton from './issueArticleDeleteButton';
import IssueArticleEditForm from './issueArticleEditForm';
import { useGetIssuePagesQuery } from '@/store/slices/issues.api';
import { PageStatus } from '@/models';

//---------------------------------------------
const IssueArticleListItem = ({ t, libraryId, periodicalId, issue, article, index, isSelected = false, onSelectChanged = () => { } }) => {
    // Prefer the article's own typed content; if it has none but scanned pages have been
    // assigned to it, read those instead (opening on the article's first page), rather than
    // linking to an empty text reader.
    const hasArticleContent = article.contents?.length > 0;
    const { data: pages } = useGetIssuePagesQuery({
        url: issue?.links?.pages,
        status: PageStatus.All,
        pageSize: issue?.pageCount,
    }, { skip: hasArticleContent || !issue?.links?.pages || !(issue?.pageCount > 0) });
    const hasArticlePages = useMemo(() => pages?.data?.some(p => p.articleId === article.id) ?? false, [pages, article.id]);
    const readLink = hasArticleContent
        ? `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/articles/${article.sequenceNumber}`
        : hasArticlePages
            ? `/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/ebook?mode=pages&articleId=${article.id}`
            : null;

    return (
        <Draggable key={article.id} index={index} draggableId={`${article.id}`}>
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
                    <Text c="accent" className={classes.symbol}>{article.sequenceNumber}</Text>
                    <Group className={classes.details}>
                        <Stack gap="sm">
                            <Group gap="xs">
                                <Text fw={700} component={Link} to={`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/articles/${article.sequenceNumber}/contents/edit`}>
                                    {article.title}
                                </Text>
                                <If condition={article.authors && article.authors.length > 0}>
                                    <Text c="dimmed" size="sm">
                                        {article.authors?.map(a => a.name).join(', ')}
                                    </Text>
                                </If>
                            </Group>
                        </Stack>
                        <span style={{ flex: 1 }}></span>
                        <If condition={article.writerAccountId}>
                            <IconText text={article.writerAccountName} size="sm"
                                icon={<IconWriter style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <If condition={article.reviewerAccountId}>
                            <IconText text={article.reviewerAccountName} size="sm"
                                icon={<IconReviewer style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <Text c="dimmed" size="sm">
                            {t(`editingStatus.${article.status}`)}
                        </Text>
                        <If condition={readLink}>
                            <Button component={Link} to={readLink}
                                variant='light' color='accent' radius='xl' size='xs'
                                leftSection={<IconReaderText height={14} />}>
                                {t('issueArticle.actions.read.title')}
                            </Button>
                        </If>
                        <If condition={article.links.update || article.links.delete}>
                            <Button.Group>
                                <If condition={article.links.update}>
                                    <IssueArticleEditForm libraryId={libraryId} issue={issue} article={article}>
                                        <Tooltip label={t('actions.edit')}>
                                            <Button variant='default' size='xs'>
                                                <IconEdit height={14} />
                                            </Button>
                                        </Tooltip>
                                    </IssueArticleEditForm>
                                </If>
                                <If condition={article.links.delete}>
                                    <IssueArticleDeleteButton t={t} issueArticle={article} type='default' variant='default' size='xs'
                                        label="" icon={<IconDelete height={14} />} />
                                </If>
                            </Button.Group>
                        </If>
                    </Group>
                </div>
            )}
        </Draggable>
    );
};


IssueArticleListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    periodicalId: PropTypes.any,
    index: PropTypes.number,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    issue: PropTypes.shape({
        id: PropTypes.number,
        issueNumber: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueDate: PropTypes.string,
        periodicalId: PropTypes.number,
        periodicalName: PropTypes.string,
        pageCount: PropTypes.number,
        articleCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            pages: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    }),
    article: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        sequenceNumber: PropTypes.number,
        status: PropTypes.string,
        description: PropTypes.string,
        contents: PropTypes.arrayOf(PropTypes.object),
        writerAccountId: PropTypes.number,
        writerAccountName: PropTypes.string,
        reviewerAccountId: PropTypes.number,
        reviewerAccountName: PropTypes.string,
        authors: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string
        })),
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
        }),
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

export default IssueArticleListItem;