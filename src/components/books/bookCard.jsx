import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { ActionIcon, Box, Card, Text, Group, Stack, Tooltip, Menu, Center } from '@mantine/core';

// Local imports
import {
    IconBook,
    IconPages,
    IconChapters,
    IconEditBook,
    IconFiles,
    IconSeries,
    IconLanguage,
    IconCalendar,
    IconPublisher,
    IconInfo,
    IconDotsVertical,
    IconCopyright
} from '@/components/icons';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import FavoriteButton from '@/components/books/favoriteButton';
import BookDeleteButton from '@/components/books/bookDeleteButton';
import CategoriesList from '@/components/categories/categoriesList';
import { BookStatusIcon, getBookStatusText } from './bookStatusIcon';
import getFileTypeLabel from '@/components/files/fileTypeLabel';
import If from '@/components/if';
import Img from '@/components/img';
import classes from './bookCard.module.css';
//---------------------------------------

const IMAGE_WIDTH = 260;

const COMPACT_WIDTH = 190;
const COMPACT_IMAGE_HEIGHT = 240;

const BookCard = ({ libraryId, book, compact = false, showAuthor = true }) => {
    const { t } = useTranslation();

    if (compact) {
        const compactIcon = <Center h={COMPACT_IMAGE_HEIGHT} w={COMPACT_WIDTH}><IconBook width={COMPACT_WIDTH * 0.6} style={{ color: 'var(--ink-soft)' }} /></Center>;
        return (
            <Card w={COMPACT_WIDTH} shadow="sm" padding={0} radius="md" withBorder>
                <Card.Section className={classes.imageWrap}>
                    <Img h={COMPACT_IMAGE_HEIGHT} w={COMPACT_WIDTH} fit='cover' src={book?.links?.image} fallback={compactIcon} />
                    <FavoriteButton className={classes.favoriteOverlay} book={book} size={16} />
                </Card.Section>
                <Box p="sm">
                    <Text component={Link} to={`/libraries/${libraryId}/books/${book.id}`} truncate="end" fw={500}>{book.title}</Text>
                    <If condition={showAuthor}>
                        <AuthorsAvatar libraryId={libraryId} authors={book?.authors} />
                    </If>
                </Box>
            </Card>
        )
    }

    const icon = <Center h="100%" w="100%"><IconBook width={IMAGE_WIDTH * 0.6} style={{ color: 'var(--ink-soft)' }} /></Center>;
    const fileCount = book?.contents?.length ?? 0;
    const fileTypes = [...new Set((book?.contents ?? []).map(content => getFileTypeLabel(content.mimeType)))].join(', ');

    return (
        <Card w={IMAGE_WIDTH} shadow="sm" padding="sm" radius="md" withBorder>
            <Card.Section className={`${classes.imageWrap} ${classes.coverWrap}`}>
                <Img w="100%" h="100%" fit='cover' radius="sm" src={book?.links?.image} fallback={icon} />
                <FavoriteButton className={classes.favoriteOverlayEnd} book={book} size={16} />
                <div className={classes.hoverInfo}>
                    <Stack gap={4} className={classes.hoverInfoContent}>
                        <If condition={book.description}>
                            <Group gap={4} wrap="nowrap" align="flex-start">
                                <IconInfo height={14} style={{ color: 'white', flexShrink: 0, marginTop: 2 }} />
                                <Text size="xs" c="white" lineClamp={5}>{book.description}</Text>
                            </Group>
                        </If>
                        <If condition={book.seriesName}>
                            <Group gap={4} wrap="nowrap">
                                <IconSeries height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">
                                    {book.seriesName}{book.seriesIndex != null ? ` #${book.seriesIndex}` : ''}
                                </Text>
                            </Group>
                        </If>
                        <If condition={book.language}>
                            <Group gap={4} wrap="nowrap">
                                <IconLanguage height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{t(`languages.${book.language}`)}</Text>
                            </Group>
                        </If>
                        <If condition={book.yearPublished}>
                            <Group gap={4} wrap="nowrap">
                                <IconCalendar height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{book.yearPublished}</Text>
                            </Group>
                        </If>
                        <If condition={book.publisher}>
                            <Group gap={4} wrap="nowrap">
                                <IconPublisher height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{book.publisher}</Text>
                            </Group>
                        </If>
                        <If condition={book.copyrights != null}>
                            <Group gap={4} wrap="nowrap">
                                <IconCopyright height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{t(`copyrights.${book.copyrights}`)}</Text>
                            </Group>
                        </If>
                        <If condition={book.status != null}>
                            <Group gap={4} wrap="nowrap">
                                <BookStatusIcon status={book.status} height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{getBookStatusText({ status: book.status, t })}</Text>
                            </Group>
                        </If>
                        <If condition={book.pageCount > 0}>
                            <Group gap={4} wrap="nowrap">
                                <IconPages height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{book.pageCount}</Text>
                            </Group>
                        </If>
                        <If condition={book.chapterCount > 0}>
                            <Group gap={4} wrap="nowrap">
                                <IconChapters height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{book.chapterCount}</Text>
                            </Group>
                        </If>
                        <If condition={fileCount > 0}>
                            <Tooltip label={fileTypes}>
                                <Group gap={4} wrap="nowrap">
                                    <IconFiles height={14} style={{ color: 'white' }} />
                                    <Text size="xs" c="white">{fileCount}</Text>
                                </Group>
                            </Tooltip>
                        </If>
                        <If condition={book?.categories?.length > 0}>
                            <CategoriesList categories={book.categories} size={14} showIcon={false} />
                        </If>
                    </Stack>
                </div>
            </Card.Section>

            <Group justify="space-between" wrap="nowrap" gap="xs" mt="sm" mb="xs">
                <Text component={Link} to={`/libraries/${libraryId}/books/${book.id}`} truncate="end" fw={700} size="16px" c="var(--ink)">{book.title}</Text>
                <If condition={book.links.update || book.links.delete != null}>
                    <Menu shadow="md" width={180} position="bottom-end">
                        <Menu.Target>
                            <ActionIcon variant="transparent" color="accent" size="sm">
                                <IconDotsVertical height={16} />
                            </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                            <If condition={book.links.update}>
                                <Menu.Item component={Link} to={`/libraries/${libraryId}/books/${book.id}/edit`} leftSection={<IconEditBook height={16} />}>
                                    {t('actions.edit')}
                                </Menu.Item>
                            </If>
                            <If condition={book.links.delete != null}>
                                <BookDeleteButton book={book} t={t} type="menuItem" />
                            </If>
                        </Menu.Dropdown>
                    </Menu>
                </If>
            </Group>

            <If condition={showAuthor}>
                <Group mb="xs">
                    <AuthorsAvatar libraryId={libraryId} authors={book?.authors} size="sm" />
                </Group>
            </If>
        </Card>
    )
}

BookCard.propTypes = {
    libraryId: PropTypes.string,
    compact: PropTypes.bool,
    showAuthor: PropTypes.bool,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        authors: PropTypes.array,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        status: PropTypes.string,
        seriesName: PropTypes.string,
        seriesIndex: PropTypes.number,
        language: PropTypes.string,
        yearPublished: PropTypes.number,
        publisher: PropTypes.string,
        copyrights: PropTypes.string,
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string,
        })),
        contents: PropTypes.arrayOf(PropTypes.shape({
            mimeType: PropTypes.string,
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    })
};

export default BookCard