import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

// Ui Library
import { ActionIcon, Button, Group, Tooltip } from '@mantine/core';

// Local imports
import { useGetBooksQuery } from "@/store/slices/books.api";
import BookCard from './bookCard';
import BookListItem from './bookListItem';
import DataView from '@/components/dataView';
import { updateLinkToBooksPage } from '@/utils';
import SortMenu from '@/components/sortMenu';
import SortDirectionToggle from '@/components/sortDirectionToggle';
import { IconTitle, IconDateCreated, IconSeriesIndex, IconAdd, IconUpload } from '@/components/icons';
import If from '@/components/if';
import BookFilterMenu from './bookFilterMenu';
//------------------------------

const BooksList = ({
    libraryId,
    query = null,
    author = null,
    category = null,
    series = null,
    sortBy = null,
    sortDirection = null,
    favorite = null,
    read = null,
    status,
    pageNumber,
    pageSize,
    showSearch = true,
    showTitle = true,
    showAddButton = true,
    showStatusFilter = true,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        refetch,
        data: books,
        isError,
        isFetching,
    } = useGetBooksQuery({
        libraryId,
        query,
        author,
        category,
        series,
        sortBy,
        sortDirection,
        favorite,
        read,
        status,
        pageNumber,
        pageSize,
    });

    let bookSortOptions = [{
        label: t('book.title.label'),
        value: 'title',
        icon: <IconTitle />
    }, {
        label: t('book.dateCreated'),
        value: 'dateCreated',
        icon: <IconDateCreated />
    }];
    if (series) {
        bookSortOptions.push({
            label: t('book.seriesIndex.label'),
            value: 'seriesIndex',
            icon: <IconSeriesIndex />
        })
    }

    return <DataView
        title={showTitle ? t('header.books') : null}
        emptyText={t('books.empty')}
        dataSource={books}
        isFetching={isFetching}
        isError={isError}
        errorTitle={t('books.error.loading.title')}
        errorDetail={t('books.error.loading.detail')}
        showViewToggle={true}
        viewToggleKey='books-list-view'
        actions={
            <If condition={showAddButton}>
                <Group gap="sm" wrap="nowrap">
                    <Button visibleFrom='sm' variant='default' leftSection={<IconAdd />} component={Link} to={`/libraries/${libraryId}/books/add`}>{t('book.actions.add.label')}</Button>
                    <Tooltip hiddenFrom='sm' label={t('book.actions.add.label')}>
                        <ActionIcon hiddenFrom='sm' variant='default' size='lg' component={Link} to={`/libraries/${libraryId}/books/add`} aria-label={t('book.actions.add.label')}>
                            <IconAdd height={18} />
                        </ActionIcon>
                    </Tooltip>
                    <Button visibleFrom='sm' variant='default' leftSection={<IconUpload />} component={Link} to={`/libraries/${libraryId}/books/upload`}>{t('book.actions.upload.label')}</Button>
                    <Tooltip hiddenFrom='sm' label={t('book.actions.upload.label')}>
                        <ActionIcon hiddenFrom='sm' variant='default' size='lg' component={Link} to={`/libraries/${libraryId}/books/upload`} aria-label={t('book.actions.upload.label')}>
                            <IconUpload height={18} />
                        </ActionIcon>
                    </Tooltip>
                </Group>
            </If>
        }
        cardRender={book => (<BookCard libraryId={libraryId} key={book.id} book={book} />)}
        listItemRender={book => (<BookListItem libraryId={libraryId} key={book.id} book={book} />)}
        onReload={refetch}
        onPageChanged={(index) => navigate(updateLinkToBooksPage(location, {
            pageNumber: index,
            pageSize: pageSize,
        }))}
        onPageSizeChanged={(size) => navigate(updateLinkToBooksPage(location, {
            pageNumber: 1,
            pageSize: size,
        }))}
        showSearch={showSearch}
        searchValue={query}
        onSearchChanged={search => navigate(updateLinkToBooksPage(location, {
            pageNumber: 1,
            query: search,
        }))}
        extraFilters={
            <Group gap="sm" wrap="wrap">
                <If condition={showStatusFilter}>
                    <BookFilterMenu value={status} iconOnly onChange={value => navigate(updateLinkToBooksPage(location, {
                        status: value
                    }))} />
                </If>
                <SortMenu options={bookSortOptions} value={sortBy} iconOnly onChange={value => navigate(updateLinkToBooksPage(location, {
                    pageNumber: 1,
                    sortBy: value,
                }))} />
                <SortDirectionToggle value={sortDirection} onChange={dir => navigate(updateLinkToBooksPage(location, {
                    pageNumber: 1,
                    sortDirection: dir,
                }))} />
            </Group>
        }
        fluid
        fluidMinWidth={260}

    />;
}

BooksList.propTypes = {
    libraryId: PropTypes.string,
    query: PropTypes.string,
    author: PropTypes.number,
    category: PropTypes.string,
    series: PropTypes.string,
    sortBy: PropTypes.string,
    sortDirection: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
    status: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
    showSearch: PropTypes.bool,
    showTitle: PropTypes.bool,
    showAddButton: PropTypes.bool,
    showStatusFilter: PropTypes.bool,
}

export default BooksList;