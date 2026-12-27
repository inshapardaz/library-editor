import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library Imports
import { ActionIcon, Checkbox, Group, Text, Tooltip } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconWriting, IconEdit, IconReaderText, IconWriter, IconReviewer } from '@/components/icons';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import WritingDeleteButton from './writingDeleteButton';
import WritingAssignButton from './writingAssignButton';
import IconText from '@/components/iconText';
import WritingEditForm from './writingEditForm';
import EditingStatusIcon from '@/components/editingStatusIcon';
//-------------------------------------
const ACTION_SIZE = 36;

const WritingListItem = ({ libraryId, writing, t, showAuthor = true, showSelection = true, isSelected = false, onSelectChanged = () => { } }) => {

    const icon = <IconWriting width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/writings/${writing.id}/contents/edit`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const otherFacts = renderMetaSegments([
        writing.writerAccountId && (
            <IconText key="writer" text={writing.writerAccountName} size="sm"
                icon={<IconWriter style={iconStyle} />} />
        ),
        writing.reviewerAccountId && (
            <IconText key="reviewer" text={writing.reviewerAccountName} size="sm"
                icon={<IconReviewer style={iconStyle} />} />
        ),
    ]);

    const meta = (
        <Group gap="sm" wrap="nowrap">
            <If condition={showAuthor}>
                <AuthorsAvatar libraryId={libraryId} authors={writing?.authors} size="sm" />
            </If>
            {otherFacts}
            <span style={{ flex: 1 }}></span>
            <Group gap={6} wrap="nowrap">
                <EditingStatusIcon editingStatus={writing.status} width={16} style={iconStyle} />
                <Text c="dimmed" size="sm">{t(`editingStatus.${writing.status}`)}</Text>
            </Group>
        </Group>
    );

    return (
        <EntityListItem
            to={link}
            name={writing.title}
            image={writing?.links?.image}
            icon={icon}
            height={90}
            coverWidth={90}
            nameSize="md"
            titleLeading={
                <If condition={showSelection}>
                    <Checkbox size="sm" checked={isSelected}
                        onChange={e => onSelectChanged(e.currentTarget.checked)} />
                </If>
            }
            titleExtra={<FavoriteButton article={writing} size={16} />}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <Tooltip label={t('writing.actions.read.title')}>
                        <ActionIcon component={Link} to={`/libraries/${libraryId}/writings/${writing.id}/`} variant="default" size={ACTION_SIZE}>
                            <IconReaderText height={16} />
                        </ActionIcon>
                    </Tooltip>
                    <If condition={writing.links?.update}>
                        <WritingAssignButton t={t} libraryId={libraryId} articles={[writing]} type="default"
                            buttonStyle={{ width: ACTION_SIZE, height: ACTION_SIZE, padding: 0 }} />
                    </If>
                    <If condition={writing.links?.update}>
                        <WritingEditForm libraryId={libraryId} article={writing}>
                            <Tooltip label={t('actions.edit')}>
                                <ActionIcon variant="default" size={ACTION_SIZE}>
                                    <IconEdit height={16} />
                                </ActionIcon>
                            </Tooltip>
                        </WritingEditForm>
                    </If>
                    <If condition={writing.links?.delete != null}>
                        <WritingDeleteButton libraryId={libraryId} writing={writing} t={t} type="actionIcon" variant="default" size={ACTION_SIZE} />
                    </If>
                </ActionIcon.Group>
            } />
    );
}

WritingListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    showAuthor: PropTypes.bool,
    showSelection: PropTypes.bool,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    writing: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        type: PropTypes.string,
        isPublic: PropTypes.bool,
        authors: PropTypes.array,
        categories: PropTypes.array,
        status: PropTypes.string,
        writerAccountId: PropTypes.number,
        writerAccountName: PropTypes.string,
        reviewerAccountId: PropTypes.number,
        reviewerAccountName: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
            image: PropTypes.string
        })
    })
}

export default WritingListItem;
