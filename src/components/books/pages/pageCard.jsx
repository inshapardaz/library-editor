import PropTypes from 'prop-types';
import { Link } from "react-router-dom";
import cx from 'clsx';

// Ui Library Imports
import { Draggable } from "@hello-pangea/dnd";
import { Button, Card, Center, Checkbox, Group, Stack, Text, Tooltip } from "@mantine/core";

// Local imports
import { IconEdit, IconImage } from '@/components/icons'
import classes from './items.module.css';
import Img from "@/components/img";
import If from '@/components/if';
import EditingStatusIcon from '@/components/editingStatusIcon';
import PageEditForm from './pageEditForm';
import PageDeleteButton from './pageDeleteButton';
import PageOcrButton from './pageOcrButton';
import PageAssignButton from './pageAssignButton';
import PageStatusButton from './pageStatusButton';

//-------------------------------------------
const IMAGE_HEIGHT = 290;
const IMAGE_WIDTH = 200;

const PageCard = ({ t, libraryId, book, page, index,
    isSelected = false,
    onSelectChanged = () => { } }) => {
    const icon = <Center h={IMAGE_HEIGHT}><IconImage width={IMAGE_WIDTH / 2} style={{ color: 'var(--ink-soft)' }} /></Center>;

    return (
        <Draggable key={page.sequenceNumber} index={index} draggableId={`${page.sequenceNumber}`}>
            {(provided, snapshot) => (
                <Card padding={0} radius="md" withBorder w={IMAGE_WIDTH}
                    className={cx(classes.pageCard, { [classes.itemDragging]: snapshot.isDragging })}
                    ref={provided.innerRef}
                    {...provided.draggableProps}>
                    <Card.Section className={classes.pageCardCover}>
                        <Link to={`/libraries/${libraryId}/books/${book.id}/pages/${page.sequenceNumber}/contents/edit`}
                            className={classes.pageCardImageLink}
                            {...provided.dragHandleProps}>
                            <Img h={IMAGE_HEIGHT} w={IMAGE_WIDTH} radius={0} fit="cover" src={page?.links?.image} fallback={icon} />
                        </Link>
                        <div className={classes.pageCardOverlay}>
                            <Stack gap="xs">
                                <If condition={page.links.update}>
                                    <PageEditForm libraryId={libraryId} bookId={book.id} page={page}>
                                        <Tooltip label={t('actions.edit')} openDelay={2000}>
                                            <Button fullWidth variant='outline' color='white' size='xs'>
                                                <IconEdit height={14} />
                                            </Button>
                                        </Tooltip>
                                    </PageEditForm>
                                </If>
                                <If condition={page.links.delete}>
                                    <PageDeleteButton pages={[page]} t={t} type='outline' color='white' size='xs' fullWidth tooltipOpenDelay={2000} />
                                </If>
                                <If condition={page.links.update}>
                                    <PageOcrButton book={book} pages={[page]} t={t} type='outline' color='white' size='xs' fullWidth tooltipOpenDelay={2000} />
                                </If>
                                <If condition={page.links.assign}>
                                    <PageAssignButton libraryId={libraryId} pages={[page]} t={t} type='outline' color='white' size='xs' fullWidth tooltipOpenDelay={2000} />
                                </If>
                                <If condition={page.links.update}>
                                    <PageStatusButton pages={[page]} t={t} type='outline' color='white' size='xs' fullWidth tooltipOpenDelay={2000} />
                                </If>
                            </Stack>
                        </div>
                    </Card.Section>
                    <Card.Section className={classes.pageCardFooter}>
                        <Stack gap={2} px="xs" py={4}>
                            <Group gap={6} wrap="nowrap">
                                <Checkbox size="xs" checked={isSelected}
                                    onChange={e => onSelectChanged(e.currentTarget.checked)} />
                                <Text size="sm" fw={700} c="accent" component={Link}
                                    to={`/libraries/${libraryId}/books/${book.id}/pages/${page.sequenceNumber}/contents/edit`}>
                                    {page.sequenceNumber}
                                </Text>
                                <Tooltip label={t(`editingStatus.${page.status}`)}>
                                    <EditingStatusIcon editingStatus={page.status} width={16} style={{ color: 'var(--ink-soft)' }} />
                                </Tooltip>
                            </Group>
                            <If condition={page.chapterTitle}>
                                <Tooltip label={page.chapterTitle} openDelay={500}>
                                    <Text size="xs" c="dimmed" component={Link} truncate="end"
                                        to={`/libraries/${libraryId}/books/${book.id}/pages/${page.sequenceNumber}/contents/edit`}>
                                        {page.chapterTitle}
                                    </Text>
                                </Tooltip>
                            </If>
                        </Stack>
                    </Card.Section>
                </Card>)
            }
        </Draggable >
    )
};

PageCard.propTypes = {
    t: PropTypes.any,
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
    }),
    index: PropTypes.number,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    page: PropTypes.shape({
        sequenceNumber: PropTypes.number,
        status: PropTypes.string,
        chapterTitle: PropTypes.string,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
            assign: PropTypes.string,
        }),
    }),
};

export default PageCard;
