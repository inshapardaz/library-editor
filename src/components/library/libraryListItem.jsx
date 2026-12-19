import PropTypes from 'prop-types';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Box, Divider, Group, Paper, Stack, Text, Tooltip } from '@mantine/core';

// Local Imports
import { IconLibrary, IconLanguage, IconLibraryEditor } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import Img from '@/components/img';
import LibraryDeleteButton from './libraryDeleteButton';
import shared from './libraryListItem.module.css';
//-------------------------------------

// Same bordered card-row shape as library-ui's libraryListItem - a cover tile, title with the
// public/members badge, description, and a meta row (language, counts) - with the editor's own
// edit/delete actions added alongside the View link.
const LibraryListItem = ({ library }) => {
    const { t } = useTranslation();
    const link = `/libraries/${library.id}`;
    const counts = [
        ['bookCount', 'library.bookCount'],
        ['authorCount', 'library.authorCount'],
        ['seriesCount', 'library.seriesCount'],
    ].filter(([field]) => typeof library[field] === 'number');

    const metaSegments = [
        library.language && (
            <Group key="language" gap={4} wrap="nowrap">
                <IconLanguage height={16} style={{ color: 'var(--ink-soft)' }} />
                <Text size="sm" c="dimmed">{t(`languages.${library.language}`)}</Text>
            </Group>
        ),
        ...counts.map(([field, key]) => (
            <Text key={field} size="sm">{t(key, { count: library[field] })}</Text>
        )),
    ].filter(Boolean);

    return (
        <Paper withBorder radius="md" className={shared.item}>
            <Group gap="md" wrap="nowrap" align="stretch" className={shared.row}>
                <div className={shared.cover}>
                    <Img w="100%" h="100%" style={{ objectFit: 'cover' }} src={library.links?.image}
                        fallback={
                            <div className={shared.coverFallback}>
                                <IconLibrary width={40} style={{ color: 'var(--ink-soft)' }} />
                            </div>
                        } />
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" wrap="nowrap" justify="flex-start">
                        <Text component={Link} to={link} truncate="end" fw={700} size="lg" maw="75%">{library.name}</Text>
                        <Badge variant={library.public ? 'light' : 'filled'} color={library.public ? 'accent' : 'gray'}>
                            {library.public ? t('library.visibility.public') : t('library.visibility.members')}
                        </Badge>
                    </Group>
                    <Box visibleFrom="sm" className={shared.description}>
                        {library.description ? (
                            <Tooltip label={library.description} withArrow>
                                <Text size="sm" c="dimmed" lineClamp={2}>{library.description}</Text>
                            </Tooltip>
                        ) : (
                            <Text size="sm" fs="italic" c="dimmed">{t('library.noDescription')}</Text>
                        )}
                    </Box>
                    <If condition={metaSegments.length > 0}>
                        <Group gap="sm" wrap="wrap" mt="auto">
                            {metaSegments.map((segment, index) => (
                                <Fragment key={index}>
                                    {index > 0 && <Divider orientation="vertical" />}
                                    {segment}
                                </Fragment>
                            ))}
                        </Group>
                    </If>
                </Stack>
                <Group gap="xs" wrap="nowrap" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={library.links.update}>
                        <IconText
                            tooltip={t('actions.edit')}
                            link={`/libraries/${library.id}/edit`}
                            icon={<IconLibraryEditor height={16} style={{ color: 'var(--ink-soft)' }} />} />
                    </If>
                    <If condition={library.links.delete != null}>
                        <LibraryDeleteButton library={library} t={t} />
                    </If>
                    <Text component={Link} to={link} size="sm" fw={500} c="accent" visibleFrom="xs">{t('actions.view')}</Text>
                </Group>
            </Group>
        </Paper>
    );
};

LibraryListItem.propTypes = {
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
        language: PropTypes.string,
        public: PropTypes.bool,
        bookCount: PropTypes.number,
        authorCount: PropTypes.number,
        seriesCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default LibraryListItem;
