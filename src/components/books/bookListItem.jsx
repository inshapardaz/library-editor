import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Group, Text, Tooltip } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import {
    IconBook,
    IconPages,
    IconChapters,
    IconEditBook,
    IconPublisher,
    IconCopyright,
    IconCalendar,
    IconLanguage,
    IconReaderText,
    IconReaderImage,
    IconFileEpub,
    IconFilePdf,
    IconFileMarkdown
} from '@/components/icons';
import IconText from '@/components/iconText';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import FavoriteButton from '@/components/books/favoriteButton';
import BookDeleteButton from '@/components/books/bookDeleteButton';
import BookSeriesInfo from '@/components/series/bookSeriesInfo';
import CategoriesList from '@/components/categories/categoriesList';
import { BookStatusIcon, getBookStatusText } from './bookStatusIcon';
import BookFormat from '@/models/bookFormat';
import If from '@/components/if';
//-------------------------------------

const BookListItem = ({ libraryId, book, showAuthor = true }) => {
    const { t } = useTranslation();

    const icon = <IconBook width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/books/${book.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };
    const hasPages = book.pageCount > 0;
    const hasChapters = book.chapterCount > 0;

    // One line of facts, in this order: chapters, pages, language, series, categories, then the
    // rest - each separated by a divider, none shown when empty/absent.
    const metaFacts = renderMetaSegments([
        hasChapters && (
            <IconText key="chapters" size="sm" gap={4} icon={<IconChapters height={16} style={iconStyle} />} text={book.chapterCount} />
        ),
        hasPages && (
            <IconText key="pages" size="sm" gap={4} icon={<IconPages height={16} style={iconStyle} />} text={book.pageCount} />
        ),
        book.language && (
            <IconText key="language" size="sm" gap={4} icon={<IconLanguage height={16} style={iconStyle} />} text={t(`languages.${book.language}`)} />
        ),
        book.seriesName && <BookSeriesInfo key="series" libraryId={libraryId} book={book} iconSize={16} />,
        book?.categories?.length > 0 && <CategoriesList key="categories" categories={book.categories} size={14} showIcon={false} />,
        book.status != null && (
            <Group key="status" gap={4} wrap="nowrap">
                <Tooltip label={getBookStatusText({ status: book.status, t })}>
                    <BookStatusIcon status={book.status} height={18} style={{ color: 'var(--ink-soft)', flexShrink: 0 }} />
                </Tooltip>
                <Text size="sm" c="dimmed" visibleFrom="md">{getBookStatusText({ status: book.status, t })}</Text>
            </Group>
        ),
        book.yearPublished && (
            <IconText key="year" size="sm" gap={4} icon={<IconCalendar height={16} style={iconStyle} />} text={book.yearPublished} />
        ),
        book.publisher && (
            <IconText key="publisher" size="sm" gap={4} icon={<IconPublisher height={16} style={iconStyle} />} text={book.publisher} />
        ),
        book.copyrights != null && (
            <IconText key="copyrights" size="sm" gap={4} icon={<IconCopyright height={16} style={iconStyle} />} text={t(`copyrights.${book.copyrights}`)} />
        ),
    ]);

    // The kinds of files this book is readable as, shown as icons on the metadata row's trailing side.
    const contents = book.contents ?? [];
    const formatIcons = [
        (contents.some(c => c.mimeType === BookFormat.Epub) || hasChapters) && {
            key: 'epub', label: t('book.actions.read.epub'), icon: <IconFileEpub height={16} style={iconStyle} />,
        },
        contents.some(c => c.mimeType === BookFormat.Pdf) && {
            key: 'pdf', label: t('book.actions.read.pdf'), icon: <IconFilePdf height={16} style={iconStyle} />,
        },
        contents.some(c => [BookFormat.Markdown, BookFormat.Text, BookFormat.Html].includes(c.mimeType)) && {
            key: 'markdown', label: t('book.actions.read.markdown'), icon: <IconFileMarkdown height={16} style={iconStyle} />,
        },
        hasPages && { key: 'pages', label: t('book.actions.read.pages'), icon: <IconReaderImage height={16} style={iconStyle} /> },
    ].filter(Boolean);

    const meta = (
        <>
            <If condition={showAuthor}>
                <AuthorsAvatar libraryId={libraryId} authors={book?.authors} size="sm" />
            </If>
            <If condition={metaFacts != null || formatIcons.length > 0}>
                <Group justify="space-between" wrap="wrap" gap="sm">
                    {metaFacts}
                    <If condition={formatIcons.length > 0}>
                        <Group gap={6} wrap="nowrap">
                            {formatIcons.map(format => (
                                <Tooltip key={format.key} label={format.label} withArrow>
                                    <span style={{ color: 'var(--ink-soft)', display: 'flex' }}>{format.icon}</span>
                                </Tooltip>
                            ))}
                        </Group>
                    </If>
                </Group>
            </If>
        </>
    );

    return (
        <EntityListItem
            to={link}
            name={book.title}
            image={book?.links?.image}
            icon={icon}
            titleExtra={<FavoriteButton book={book} size={16} />}
            description={book.description}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={book.links?.update}>
                        <Tooltip label={t('actions.edit')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/books/${book.id}/edit`}
                                variant="default" size="lg">
                                <IconEditBook height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={book.links?.delete != null}>
                        <BookDeleteButton book={book} t={t} type="actionIcon" variant="default" size="lg" />
                    </If>
                    <Tooltip label={t('actions.view')}>
                        <ActionIcon component={Link} to={link} variant="light" size="lg">
                            <IconReaderText height={16} />
                        </ActionIcon>
                    </Tooltip>
                </ActionIcon.Group>
            } />
    )
}

BookListItem.propTypes = {
    libraryId: PropTypes.string,
    showAuthor: PropTypes.bool,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        authors: PropTypes.array,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        status: PropTypes.string,
        contents: PropTypes.arrayOf(PropTypes.shape({
            mimeType: PropTypes.string,
        })),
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
