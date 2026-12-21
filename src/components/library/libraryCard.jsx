import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Badge, Button, Card, Center, Group, Stack, Text, Tooltip } from '@mantine/core';

// Local Imports
import { IconLibrary, IconLanguage, IconLibraryEditor } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import Img from '@/components/img';
import LibraryDeleteButton from './libraryDeleteButton';
//-------------------------------------

// A compact card: badge on one side, a small icon tile next to the name on the other, language
// underneath, an optional short description, then the edit/delete actions and an "Open library"
// pill button.
const LibraryCard = ({ library }) => {
    const { t } = useTranslation();

    return (<Card padding="md" radius="md" shadow="xs" h="100%" style={{ display: 'flex', flexDirection: 'column' }}>
        <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
                <Center w={48} h={48} style={{ flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--mantine-radius-md)', background: 'var(--paper-deep)' }}>
                    <Img w={48} h={48} src={library.links?.image} style={{ objectFit: 'cover' }}
                        fallback={<IconLibrary height={24} style={{ color: 'var(--ink-soft)' }} />} />
                </Center>
                <Stack gap={2} style={{ minWidth: 0 }}>
                    <Text component={Link} to={`/libraries/${library.id}`} fw={700} lineClamp={1}>{library.name}</Text>
                    {library.language && (
                        <Group gap={4} wrap="nowrap" justify="flex-end">
                            <IconLanguage height={14} style={{ color: 'var(--ink-soft)' }} />
                            <Text size="xs" c="dimmed">{t(`languages.${library.language}`)}</Text>
                        </Group>
                    )}
                </Stack>
            </Group>
            <Badge variant={library.public ? 'light' : 'filled'} color={library.public ? 'accent' : 'gray'} style={{ flexShrink: 0 }}>
                {library.public ? t('library.visibility.public') : t('library.visibility.members')}
            </Badge>
        </Group>

        <If condition={library?.description}>
            <Tooltip label={library.description} withArrow>
                <Text size="sm" c="dimmed" lineClamp={2} mt="sm">{library.description}</Text>
            </Tooltip>
        </If>

        <Group justify="space-between" align="center" mt="auto" pt="md">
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
            <Button component={Link} to={`/libraries/${library.id}`} variant="light" color="accent" radius="md" size="xs">
                {t('actions.view')}
            </Button>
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
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default LibraryCard;
