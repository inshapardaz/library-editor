import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library Imports
import { ActionIcon, Checkbox, Group, Text, Tooltip } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconPoetry, IconEdit, IconReaderText, IconWriter, IconReviewer } from '@/components/icons';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import FavoriteButton from './favoriteButton';
import PoetryEditForm from './poetryEditForm';
import PoetryAssignButton from './poetryAssignButton';
import PoetryDeleteButton from './poetryDeleteButton';
import IconText from '@/components/iconText';
import If from '@/components/if';
import EditingStatusIcon from '@/components/editingStatusIcon';
//-------------------------------------
const PoetryListItem = ({ libraryId, poetry, t, showAuthor = true, showSelection = true, isSelected = false, onSelectChanged = () => { } }) => {

    const icon = <IconPoetry width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/poetry/${poetry.id}/contents/edit`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const meta = renderMetaSegments([
        <Group key="status" gap={6} wrap="nowrap">
            <EditingStatusIcon editingStatus={poetry.status} width={16} style={iconStyle} />
            <Text c="dimmed" size="sm">{t(`editingStatus.${poetry.status}`)}</Text>
        </Group>,
        showAuthor && <AuthorsAvatar key="authors" libraryId={libraryId} authors={poetry?.authors} size="sm" />,
        poetry.writerAccountId && (
            <IconText key="writer" text={poetry.writerAccountName} size="sm"
                icon={<IconWriter style={iconStyle} />} />
        ),
        poetry.reviewerAccountId && (
            <IconText key="reviewer" text={poetry.reviewerAccountName} size="sm"
                icon={<IconReviewer style={iconStyle} />} />
        ),
    ]);

    return (
        <EntityListItem
            to={link}
            name={poetry.title}
            image={poetry?.links?.image}
            icon={icon}
            titleExtra={
                <Group gap="xs" wrap="nowrap">
                    <If condition={showSelection}>
                        <Checkbox size="sm" checked={isSelected}
                            onChange={e => onSelectChanged(e.currentTarget.checked)} />
                    </If>
                    <FavoriteButton poetry={poetry} size={16} />
                </Group>
            }
            meta={meta}
            actions={
                <Group gap="xs" wrap="nowrap" visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={poetry.links?.update}>
                        <PoetryAssignButton t={t} libraryId={libraryId} articles={[poetry]} type="default" buttonSize="lg" />
                    </If>
                    <ActionIcon.Group>
                        <If condition={poetry.links?.update}>
                            <PoetryEditForm libraryId={libraryId} article={poetry}>
                                <Tooltip label={t('actions.edit')}>
                                    <ActionIcon variant="default" size="lg">
                                        <IconEdit height={16} />
                                    </ActionIcon>
                                </Tooltip>
                            </PoetryEditForm>
                        </If>
                        <If condition={poetry.links?.delete != null}>
                            <PoetryDeleteButton libraryId={libraryId} poetry={poetry} t={t} type="actionIcon" variant="default" size="lg" />
                        </If>
                        <Tooltip label={t('poetry.actions.read.title')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/poetry/${poetry.id}/`} variant="light" size="lg">
                                <IconReaderText height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </ActionIcon.Group>
                </Group>
            } />
    );
}

PoetryListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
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
}

export default PoetryListItem;
