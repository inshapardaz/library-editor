import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Divider, Group, Stack, Text, Tooltip } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconBook, IconPages, IconChapters, IconEditBook, IconFiles, IconPublisher, IconCopyright, IconCalendar, IconLanguage } from '@/components/icons';
import IconText from '@/components/iconText';
import FavoriteButton from '@/components/books/favoriteButton';
import BookDeleteButton from '@/components/books/bookDeleteButton';
import BookSeriesInfo from '@/components/series/bookSeriesInfo';
import CategoriesList from '@/components/categories/categoriesList';
import { BookStatusIcon, getBookStatusText } from './bookStatusIcon';
import If from '@/components/if';
import Img from '@/components/img';
//-------------------------------------

const BookListItem = ({ libraryId, book }) => {
    const { t } = useTranslation();

    const icon = <IconBook width={90} style={{ color: 'var(--ink-soft)' }} />;
    const fileCount = book?.contents?.length ?? 0;
    return (<>
        <Group gap="sm" wrap="nowrap" style={{ width: '100%' }}>
            <Img w={90} radius="sm" src={book?.links?.image} fallback={icon} />
            <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
                <Group justify="space-between" wrap="nowrap">
                    <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <If condition={book.status != null}>
                            <Tooltip label={getBookStatusText({ status: book.status, t })}>
                                <BookStatusIcon status={book.status} height={18} style={{ color: 'var(--ink-soft)', flexShrink: 0 }} />
                            </Tooltip>
                        </If>
                        <Text component={Link} to={`/libraries/${libraryId}/books/${book.id}`} truncate="end" fw={700} size="16px" c="var(--ink)">{book.title}</Text>
                        <FavoriteButton book={book} size={16} />
                    </Group>
                    <If condition={book?.categories?.length > 0}>
                        <CategoriesList categories={book.categories} size={14} showIcon={false} />
                    </If>
                </Group>
                <If condition={book?.description}>
                    <Tooltip label={book.description} withArrow>
                        <Text size="sm" c="dimmed" lineClamp={1}>
                            {book.description}
                        </Text>
                    </Tooltip>
                </If>
                <AuthorsAvatar libraryId={libraryId} authors={book?.authors} size="md" responsive />
                <Group justify="space-between" wrap="nowrap" mt="sm">
                    <Group gap="sm" wrap="wrap" style={{ flex: 1, minWidth: 0 }}>
                        <If condition={book.seriesName}>
                            <>
                                <BookSeriesInfo libraryId={libraryId} book={book} iconSize={16} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.chapterCount > 0}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconChapters height={16} style={{ color: 'var(--ink-soft)' }} />} text={book.chapterCount} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.pageCount > 0}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconPages height={16} style={{ color: 'var(--ink-soft)' }} />} text={book.pageCount} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={fileCount > 0}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconFiles height={16} style={{ color: 'var(--ink-soft)' }} />} text={fileCount} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.language}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconLanguage height={16} style={{ color: 'var(--ink-soft)' }} />} text={t(`languages.${book.language}`)} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.yearPublished}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconCalendar height={16} style={{ color: 'var(--ink-soft)' }} />} text={book.yearPublished} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.publisher}>
                            <>
                                <IconText size="sm" gap={4} icon={<IconPublisher height={16} style={{ color: 'var(--ink-soft)' }} />} text={book.publisher} />
                                <Divider orientation="vertical" />
                            </>
                        </If>
                        <If condition={book.copyrights != null}>
                            <IconText size="sm" gap={4} icon={<IconCopyright height={16} style={{ color: 'var(--ink-soft)' }} />} text={t(`copyrights.${book.copyrights}`)} />
                        </If>
                    </Group>
                    <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
                        <If condition={book.links.update}>
                            <IconText
                                gap={4}
                                tooltip={t('actions.edit')}
                                link={`/libraries/${libraryId}/books/${book.id}/edit`}
                                icon={<IconEditBook height={16} style={{ color: 'var(--ink-soft)' }} />} />
                        </If>
                        <If condition={book.links.delete != null}>
                            <BookDeleteButton book={book} t={t} />
                        </If>
                    </Group>
                </Group>
            </Stack>
        </Group>
        <Divider />
    </>)
}

BookListItem.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        authors: PropTypes.array,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        status: PropTypes.string,
        contents: PropTypes.array,
        seriesId: PropTypes.number,
        seriesName: PropTypes.string,
        seriesIndex: PropTypes.number,
        publisher: PropTypes.string,
        copyrights: PropTypes.string,
        yearPublished: PropTypes.number,
        language: PropTypes.string,
        categories: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string,
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    })
}

export default BookListItem;