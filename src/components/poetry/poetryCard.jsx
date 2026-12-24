import PropTypes from 'prop-types';

// Ui Library import
import { ActionIcon, Checkbox, Group, Menu, Stack, Text } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconPoetry, IconEdit, IconDotsVertical, IconWriter, IconReviewer } from '@/components/icons';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import EditingStatusIcon from '@/components/editingStatusIcon';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import PoetryAssignButton from './poetryAssignButton';
import PoetryDeleteButton from './poetryDeleteButton';
import PoetryEditForm from './poetryEditForm';
//---------------------------------------

const PoetryCard = ({ libraryId, poetry, t, width, showAuthor = true, showSelection = true, isSelected = false, onSelectChanged = () => { } }) => {
    const iconStyle = { color: 'var(--ink-soft)' };

    return (
        <EntityCard
            to={`/libraries/${libraryId}/poetry/${poetry.id}/contents/edit`}
            name={poetry.title}
            image={poetry?.links?.image}
            icon={<IconPoetry width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            overlay={<FavoriteButton poetry={poetry} size={16} />}
            hoverContent={
                <Stack gap={4}>
                    <Group gap={4} wrap="nowrap">
                        <EditingStatusIcon editingStatus={poetry.status} width={14} style={{ color: 'white' }} />
                        <Text size="xs" c="white">{t(`editingStatus.${poetry.status}`)}</Text>
                    </Group>
                    <If condition={poetry.writerAccountId}>
                        <Group gap={4} wrap="nowrap">
                            <IconWriter height={14} style={{ color: 'white' }} />
                            <Text size="xs" c="white">{poetry.writerAccountName}</Text>
                        </Group>
                    </If>
                    <If condition={poetry.reviewerAccountId}>
                        <Group gap={4} wrap="nowrap">
                            <IconReviewer height={14} style={{ color: 'white' }} />
                            <Text size="xs" c="white">{poetry.reviewerAccountName}</Text>
                        </Group>
                    </If>
                    <If condition={poetry.links?.update}>
                        <PoetryAssignButton t={t} libraryId={libraryId}
                            articles={[poetry]} type="white" buttonSize="xs" />
                    </If>
                </Stack>
            }
            titleActions={
                <If condition={poetry.links?.update || poetry.links?.delete != null}>
                    <Menu shadow="md" width={180} position="bottom-end">
                        <Menu.Target>
                            <ActionIcon variant="transparent" color="accent" size="sm">
                                <IconDotsVertical height={16} />
                            </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                            <If condition={poetry.links?.update}>
                                <PoetryEditForm libraryId={libraryId} article={poetry}>
                                    <Menu.Item leftSection={<IconEdit height={16} />}>
                                        {t('actions.edit')}
                                    </Menu.Item>
                                </PoetryEditForm>
                            </If>
                            <If condition={poetry.links?.delete != null}>
                                <PoetryDeleteButton libraryId={libraryId} poetry={poetry} t={t} type="menuItem" />
                            </If>
                        </Menu.Dropdown>
                    </Menu>
                </If>
            }
            meta={
                <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                    <If condition={showSelection}>
                        <Checkbox size="sm" checked={isSelected}
                            onChange={e => onSelectChanged(e.currentTarget.checked)} />
                    </If>
                    <If condition={showAuthor}>
                        <AuthorsAvatar libraryId={libraryId} authors={poetry?.authors} size="sm" />
                    </If>
                </Group>
            } />
    );
}

PoetryCard.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    width: PropTypes.number,
    showAuthor: PropTypes.bool,
    showSelection: PropTypes.bool,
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
};

export default PoetryCard
