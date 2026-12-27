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
const ACTION_SIZE = 36;

const PoetryListItem = ({ libraryId, poetry, t, showAuthor = true, showSelection = true, isSelected = false, onSelectChanged = () => { } }) => {

    const icon = <IconPoetry width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/poetry/${poetry.id}/contents/edit`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const otherFacts = renderMetaSegments([
        poetry.writerAccountId && (
            <IconText key="writer" text={poetry.writerAccountName} size="sm"
                icon={<IconWriter style={iconStyle} />} />
        ),
        poetry.reviewerAccountId && (
            <IconText key="reviewer" text={poetry.reviewerAccountName} size="sm"
                icon={<IconReviewer style={iconStyle} />} />
        ),
    ]);

    const meta = (
        <Group gap="sm" wrap="nowrap">
            <If condition={showAuthor}>
                <AuthorsAvatar libraryId={libraryId} authors={poetry?.authors} size="sm" />
            </If>
            {otherFacts}
            <span style={{ flex: 1 }}></span>
            <Group gap={6} wrap="nowrap">
                <EditingStatusIcon editingStatus={poetry.status} width={16} style={iconStyle} />
                <Text c="dimmed" size="sm">{t(`editingStatus.${poetry.status}`)}</Text>
            </Group>
        </Group>
    );

    return (
        <EntityListItem
            to={link}
            name={poetry.title}
            image={poetry?.links?.image}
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
            titleExtra={<FavoriteButton poetry={poetry} size={16} />}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <Tooltip label={t('poetry.actions.read.title')}>
                        <ActionIcon component={Link} to={`/libraries/${libraryId}/poetry/${poetry.id}/`} variant="default" size={ACTION_SIZE}>
                            <IconReaderText height={16} />
                        </ActionIcon>
                    </Tooltip>
                    <If condition={poetry.links?.update}>
                        <PoetryAssignButton t={t} libraryId={libraryId} articles={[poetry]} type="default"
                            buttonStyle={{ width: ACTION_SIZE, height: ACTION_SIZE, padding: 0 }} />
                    </If>
                    <If condition={poetry.links?.update}>
                        <PoetryEditForm libraryId={libraryId} article={poetry}>
                            <Tooltip label={t('actions.edit')}>
                                <ActionIcon variant="default" size={ACTION_SIZE}>
                                    <IconEdit height={16} />
                                </ActionIcon>
                            </Tooltip>
                        </PoetryEditForm>
                    </If>
                    <If condition={poetry.links?.delete != null}>
                        <PoetryDeleteButton libraryId={libraryId} poetry={poetry} t={t} type="actionIcon" variant="default" size={ACTION_SIZE} />
                    </If>
                </ActionIcon.Group>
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
