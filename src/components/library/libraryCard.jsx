import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Box, Card, Center, Group, Text, Tooltip } from '@mantine/core';

// Local Imports
import { IconLibrary, IconLanguage, IconLibraryEditor } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import Img from '@/components/img';
import LibraryDeleteButton from './libraryDeleteButton';
//-------------------------------------

// Same card shape as library-ui's browse page: an icon tile, name + language, a public/members
// badge, a short description and the counts the API reports, ending in a View button - with the
// edit/delete actions this authoring app needs added alongside it.
const LibraryCard = ({ library }) => {
    const { t } = useTranslation();
    const counts = [
        ['bookCount', 'library.bookCount'],
        ['authorCount', 'library.authorCount'],
        ['seriesCount', 'library.seriesCount'],
    ].filter(([field]) => typeof library[field] === 'number');

    return (<Card padding="lg" h="100%" shadow="xs">
        <Group justify="space-between" align="flex-start" wrap="nowrap" mb="sm">
            <Group wrap="nowrap" align="flex-start" gap="md" style={{ minWidth: 0 }}>
                <Center w={44} h={44} style={{ flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--mantine-radius-md)', background: 'var(--paper-deep)' }}>
                    <Img w={44} h={44} src={library.links?.image} style={{ objectFit: 'cover' }}
                        fallback={<IconLibrary height={24} style={{ color: 'var(--ink-soft)' }} />} />
                </Center>
                <Box style={{ minWidth: 0 }}>
                    <Text component={Link} to={`/libraries/${library.id}`} fw={600} fz="lg" lineClamp={2}>{library.name}</Text>
                    {library.language && (
                        <Group gap={4} wrap="nowrap">
                            <IconLanguage height={14} style={{ color: 'var(--ink-soft)' }} />
                            <Text size="sm" c="dimmed">{t(`languages.${library.language}`)}</Text>
                        </Group>
                    )}
                </Box>
            </Group>
            <Badge variant={library.public ? 'light' : 'filled'} color={library.public ? 'accent' : 'gray'} style={{ flexShrink: 0 }}>
                {library.public ? t('library.visibility.public') : t('library.visibility.members')}
            </Badge>
        </Group>

        <If condition={library?.description} elseChildren={
            <Text size="sm" fs="italic" c="dimmed" lineClamp={2} mb="sm">{t('library.noDescription')}</Text>
        }>
            <Tooltip label={library.description} withArrow>
                <Text size="sm" c="dimmed" lineClamp={2} mb="sm">{library.description}</Text>
            </Tooltip>
        </If>

        <If condition={counts.length > 0}>
            <Group gap="md" mb="md">
                {counts.map(([field, key]) => (
                    <Text key={field} size="sm">{t(key, { count: library[field] })}</Text>
                ))}
            </Group>
        </If>

        <Group justify="space-between" mt="auto">
            <Group gap="xs">
                <If condition={library.links.update}>
                    <IconText
                        tooltip={t('actions.edit')}
                        link={`/libraries/${library.id}/edit`}
                        icon={<IconLibraryEditor height={16} style={{ color: 'var(--ink-soft)' }} />} />
                </If>
                <If condition={library.links.delete != null}>
                    <LibraryDeleteButton library={library} t={t} />
                </If>
            </Group>
            <Text component={Link} to={`/libraries/${library.id}`} size="sm" fw={500} c="accent">{t('actions.view')}</Text>
        </Group>
    </Card>)
}

LibraryCard.propTypes = {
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

export default LibraryCard;
