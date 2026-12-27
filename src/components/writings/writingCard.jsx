import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library import
import { ActionIcon, Checkbox, Group, Menu, Stack, Text } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconWriting, IconEdit, IconDotsVertical, IconReaderText, IconWriter, IconReviewer } from '@/components/icons';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import EditingStatusIcon from '@/components/editingStatusIcon';
import FavoriteButton from './favoriteButton';
import If from '@/components/if';
import WritingAssignButton from './writingAssignButton';
import WritingDeleteButton from './writingDeleteButton';
import WritingEditForm from './writingEditForm';
//---------------------------------------

const WritingCard = ({ libraryId, writing, t, width, showAuthor = true, showSelection = true, isSelected = false, onSelectChanged = () => { } }) => {
    const iconStyle = { color: 'var(--ink-soft)' };

    return (
        <EntityCard
            to={`/libraries/${libraryId}/writings/${writing.id}/contents/edit`}
            name={writing.title}
            image={writing?.links?.image}
            icon={<IconWriting width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            overlay={<FavoriteButton article={writing} size={16} />}
            hoverContent={
                <>
                    <ActionIcon component={Link} to={`/libraries/${libraryId}/writings/${writing.id}/`}
                        variant="outline" size="lg"
                        style={{
                            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                            backgroundColor: 'transparent', borderColor: 'white', color: 'white'
                        }}>
                        <IconReaderText height={20} />
                    </ActionIcon>
                    <Stack gap={4}>
                        <Group gap={4} wrap="nowrap">
                            <EditingStatusIcon editingStatus={writing.status} width={14} style={{ color: 'white' }} />
                            <Text size="xs" c="white">{t(`editingStatus.${writing.status}`)}</Text>
                        </Group>
                        <If condition={writing.writerAccountId}>
                            <Group gap={4} wrap="nowrap">
                                <IconWriter height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{writing.writerAccountName}</Text>
                            </Group>
                        </If>
                        <If condition={writing.reviewerAccountId}>
                            <Group gap={4} wrap="nowrap">
                                <IconReviewer height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{writing.reviewerAccountName}</Text>
                            </Group>
                        </If>
                    </Stack>
                </>
            }
            titleActions={
                <Menu shadow="md" width={180} position="bottom-end">
                    <Menu.Target>
                        <ActionIcon variant="transparent" color="accent" size="sm">
                            <IconDotsVertical height={16} />
                        </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                        <If condition={writing.links?.update}>
                            <WritingEditForm libraryId={libraryId} article={writing}>
                                <Menu.Item leftSection={<IconEdit height={16} />}>
                                    {t('actions.edit')}
                                </Menu.Item>
                            </WritingEditForm>
                        </If>
                        <If condition={writing.links?.update}>
                            <WritingAssignButton t={t} libraryId={libraryId}
                                articles={[writing]} type="menuItem" />
                        </If>
                        <If condition={writing.links?.delete != null}>
                            <WritingDeleteButton libraryId={libraryId} writing={writing} t={t} type="menuItem" />
                        </If>
                    </Menu.Dropdown>
                </Menu>
            }
            meta={
                <Group gap="xs" mt="xs" wrap="nowrap" justify="space-between">
                    <If condition={showSelection}>
                        <Checkbox size="sm" checked={isSelected}
                            onChange={e => onSelectChanged(e.currentTarget.checked)} />
                    </If>
                    <If condition={showAuthor}>
                        <AuthorsAvatar libraryId={libraryId} authors={writing?.authors} size="sm" />
                    </If>
                </Group>
            } />
    );
}

WritingCard.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    width: PropTypes.number,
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
};

export default WritingCard
