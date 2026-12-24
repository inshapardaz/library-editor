import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Group, Tooltip } from '@mantine/core';

// Local Imports
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import { IconBook, IconPages, IconChapters, IconEditBook, IconFiles, IconPublisher, IconCopyright, IconCalendar, IconLanguage, IconReaderText } from '@/components/icons';
import IconText from '@/components/iconText';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import FavoriteButton from '@/components/books/favoriteButton';
import BookDeleteButton from '@/components/books/bookDeleteButton';
import BookSeriesInfo from '@/components/series/bookSeriesInfo';
import CategoriesList from '@/components/categories/categoriesList';
import { BookStatusIcon, getBookStatusText } from './bookStatusIcon';
import If from '@/components/if';
//-------------------------------------

const BookListItem = ({ libraryId, book, showAuthor = true }) => {
    const { t } = useTranslation();

    const icon = <IconBook width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/books/${book.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };
    const fileCount = book?.contents?.length ?? 0;

    const meta = renderMetaSegments([
        showAuthor && <AuthorsAvatar key="authors" libraryId={libraryId} authors={book?.authors} size="sm" />,
        book.seriesName && <BookSeriesInfo key="series" libraryId={libraryId} book={book} iconSize={16} />,
        book.chapterCount > 0 && (
            <IconText key="chapters" size="sm" gap={4} icon={<IconChapters height={16} style={iconStyle} />} text={book.chapterCount} />
        ),
        book.pageCount > 0 && (
            <IconText key="pages" size="sm" gap={4} icon={<IconPages height={16} style={iconStyle} />} text={book.pageCount} />
        ),
        fileCount > 0 && (
            <IconText key="files" size="sm" gap={4} icon={<IconFiles height={16} style={iconStyle} />} text={fileCount} />
        ),
        book.language && (
            <IconText key="language" size="sm" gap={4} icon={<IconLanguage height={16} style={iconStyle} />} text={t(`languages.${book.language}`)} />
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

    return (
        <EntityListItem
            to={link}
            name={book.title}
            image={book?.links?.image}
            icon={icon}
            titleExtra={
                <Group gap="xs" wrap="nowrap">
                    <If condition={book.status != null}>
                        <Tooltip label={getBookStatusText({ status: book.status, t })}>
                            <BookStatusIcon status={book.status} height={18} style={{ color: 'var(--ink-soft)', flexShrink: 0 }} />
                        </Tooltip>
                    </If>
                    <FavoriteButton book={book} size={16} />
                    <If condition={book?.categories?.length > 0}>
                        <CategoriesList categories={book.categories} size={14} showIcon={false} />
                    </If>
                </Group>
            }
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
