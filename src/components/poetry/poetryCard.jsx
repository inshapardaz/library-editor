import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library import
import { ActionIcon, Checkbox, Group, Tooltip } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconPoetry, IconEdit, IconReaderText } from '@/components/icons';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import EditingStatusIcon from '@/components/editingStatusIcon';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import PoetryAssignButton from './poetryAssignButton';
import PoetryDeleteButton from './poetryDeleteButton';
import PoetryEditForm from './poetryEditForm';
//---------------------------------------

const PoetryCard = ({ libraryId, poetry, t, width, isSelected = false, onSelectChanged = () => { } }) => {
    const iconStyle = { color: 'var(--ink-soft)' };

    return (
        <EntityCard
            to={`/libraries/${libraryId}/poetry/${poetry.id}/contents/edit`}
            name={poetry.title}
            image={poetry?.links?.image}
            icon={<IconPoetry width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            meta={
                <>
                    <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                        <Group gap="xs" wrap="nowrap">
                            <Checkbox size="sm" checked={isSelected}
                                onChange={e => onSelectChanged(e.currentTarget.checked)} />
                            <EditingStatusIcon editingStatus={poetry.status} width={16} style={iconStyle} />
                        </Group>
                        <FavoriteButton poetry={poetry} size={16} />
                    </Group>
                    <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                        <AuthorsAvatar libraryId={libraryId} authors={poetry?.authors} size="sm" />
                        <ActionIcon.Group>
                            <Tooltip label={t('poetry.actions.read.title')}>
                                <ActionIcon component={Link} to={`/libraries/${libraryId}/poetry/${poetry.id}/`}
                                    variant="subtle" size="sm">
                                    <IconReaderText height={14} />
                                </ActionIcon>
                            </Tooltip>
                            <If condition={poetry.links?.update}>
                                <PoetryAssignButton t={t} libraryId={libraryId}
                                    articles={[poetry]} type="subtle" buttonSize="sm" />
                            </If>
                            <If condition={poetry.links?.update}>
                                <PoetryEditForm libraryId={libraryId} article={poetry}>
                                    <Tooltip label={t('actions.edit')}>
                                        <ActionIcon variant="subtle" size="sm">
                                            <IconEdit height={14} />
                                        </ActionIcon>
                                    </Tooltip>
                                </PoetryEditForm>
                            </If>
                            <If condition={poetry.links?.delete != null}>
                                <PoetryDeleteButton libraryId={libraryId} poetry={poetry} t={t} type="actionIcon" variant="subtle" size="sm" />
                            </If>
                        </ActionIcon.Group>
                    </Group>
                </>
            } />
    );
}

PoetryCard.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    width: PropTypes.number,
    isSelected: PropTypes.bool,
    onSelectChanged: PropTypes.func,
    poetry: PropTypes.shape({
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

export default PoetryCard
