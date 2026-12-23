import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

// Ui Library
import { Button } from '@mantine/core';

// Local imports
import { useGetAuthorsQuery } from "@/store/slices/authors.api";
import AuthorCard from './authorCard';
import AuthorListItem from './authorListItem';
import DataView from '@/components/dataView';
import { updateLinkToAuthorsPage } from '@/utils';
import AuthorTypeToggle from './authorTypeToggle';
import SortMenu from '@/components/sortMenu';
import SortDirectionToggle from '@/components/sortDirectionToggle';
import { IconName, IconType, IconAdd } from "@/components/icons";
import If from '@/components/if';
//------------------------------

const AuthorsList = ({
    libraryId,
    query = null,
    authorType = null,
    sortBy = null,
    sortDirection = null,
    status,
    pageNumber,
    pageSize,
    showSearch = true,
    showTypeToggle = true,
    showAddButton = true,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        refetch,
        data: authors,
        isError,
        isFetching,
    } = useGetAuthorsQuery({
        libraryId,
        query,
        authorType,
        sortBy,
        sortDirection,
        status,
        pageNumber,
        pageSize,
    });

    const authorSortOptions = [{
        label: t('author.name.label'),
        value: 'name',
        icon: <IconName />
    }, {
        label: t('author.type.label'),
        value: 'type',
        icon: <IconType />
    }]

    const onAuthorTypeChanged = (value) => {
        if (value) {
            navigate(updateLinkToAuthorsPage(location, {
                pageNumber: 1,
                authorType: value,
            }))
        } else {
            navigate(updateLinkToAuthorsPage(location, {
                pageNumber: 1,
                authorType: null
            }))
        }
    }

    return <DataView
        emptyText={t('authors.empty')}
        dataSource={authors}
        isFetching={isFetching}
        isError={isError}
        errorTitle={t('authors.error.loading.title')}
        errorDetail={t('authors.error.loading.detail')}
        showViewToggle={true}
        viewToggleKey='authors-list-view'
        actions={
            <If condition={showAddButton}>
                <Button variant='default' leftSection={<IconAdd />} component={Link} to={`/libraries/${libraryId}/authors/add`}>{t('author.actions.add.label')}</Button>
            </If>
        }
        cardRender={author => (<AuthorCard libraryId={libraryId} key={author.id} author={author} />)}
        listItemRender={author => (<AuthorListItem libraryId={libraryId} key={author.id} author={author} />)}
        onReload={refetch}
        onPageChanged={(index) => navigate(updateLinkToAuthorsPage(location, {
            pageNumber: index,
            pageSize: pageSize,
        }))}
        onPageSizeChanged={(size) => navigate(updateLinkToAuthorsPage(location, {
            pageNumber: 1,
            pageSize: size,
        }))}
        showSearch={showSearch}
        searchValue={query}
        onSearchChanged={search => navigate(updateLinkToAuthorsPage(location, {
            pageNumber: 1,
            query: search,
        }))}
        extraFilters={
            <>
                <SortMenu options={authorSortOptions} value={sortBy} onChange={value => navigate(updateLinkToAuthorsPage(location, {
                    pageNumber: 1,
                    sortBy: value,
                }))} />
                <SortDirectionToggle value={sortDirection} onChange={dir => navigate(updateLinkToAuthorsPage(location, {
                    pageNumber: 1,
                    sortDirection: dir,
                }))} />
                {showTypeToggle && <AuthorTypeToggle value={authorType} onChange={onAuthorTypeChanged} />}
            </>
        }
        cols={{ base: 1, xs: 2, sm: 3, md: 4, lg: 4, xl: 6 }}
    />;
}

AuthorsList.propTypes = {

    libraryId: PropTypes.string,
    query: PropTypes.string,
    authorType: PropTypes.string,
    sortBy: PropTypes.string,
    sortDirection: PropTypes.string,
    status: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
    showSearch: PropTypes.bool,
    showTypeToggle: PropTypes.bool,
    showAddButton: PropTypes.bool,
}

export default AuthorsList;