import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library import
import { ActionIcon, Checkbox, Group, Tooltip } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconWriting, IconEdit, IconReaderText } from '@/components/icons';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import EditingStatusIcon from '@/components/editingStatusIcon';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import WritingAssignButton from './writingAssignButton';
import WritingDeleteButton from './writingDeleteButton';
import WritingEditForm from './writingEditForm';
//---------------------------------------

const WritingCard = ({ libraryId, writing, t, width, isSelected = false, onSelectChanged = () => { } }) => {
    const iconStyle = { color: 'var(--ink-soft)' };

    return (
        <EntityCard
            to={`/libraries/${libraryId}/writings/${writing.id}/contents/edit`}
            name={writing.title}
            image={writing?.links?.image}
            icon={<IconWriting width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            meta={
                <>
                    <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                        <Group gap="xs" wrap="nowrap">
                            <Checkbox size="sm" checked={isSelected}
                                onChange={e => onSelectChanged(e.currentTarget.checked)} />
                            <EditingStatusIcon editingStatus={writing.status} width={16} style={iconStyle} />
                        </Group>
                        <FavoriteButton article={writing} size={16} />
                    </Group>
                    <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                        <AuthorsAvatar libraryId={libraryId} authors={writing?.authors} size="sm" />
                        <ActionIcon.Group>
                            <Tooltip label={t('writing.actions.read.title')}>
                                <ActionIcon component={Link} to={`/libraries/${libraryId}/writings/${writing.id}/`}
                                    variant="subtle" size="sm">
                                    <IconReaderText height={14} />
                                </ActionIcon>
                            </Tooltip>
                            <If condition={writing.links?.update}>
                                <WritingAssignButton t={t} libraryId={libraryId}
                                    articles={[writing]} type="subtle" buttonSize="sm" />
                            </If>
                            <If condition={writing.links?.update}>
                                <WritingEditForm libraryId={libraryId} article={writing}>
                                    <Tooltip label={t('actions.edit')}>
                                        <ActionIcon variant="subtle" size="sm">
                                            <IconEdit height={14} />
                                        </ActionIcon>
                                    </Tooltip>
                                </WritingEditForm>
                            </If>
                            <If condition={writing.links?.delete != null}>
                                <WritingDeleteButton libraryId={libraryId} writing={writing} t={t} type="actionIcon" variant="subtle" size="sm" />
                            </If>
                        </ActionIcon.Group>
                    </Group>
                </>
            } />
    );
}

WritingCard.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    width: PropTypes.number,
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
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
            image: PropTypes.string
        })
    })
};

export default WritingCard
