import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";

// Local imports
import { useGetLibraryUsersQuery } from "@/store/slices/accounts.api";
import UserListItem from './userListItem';
import DataView from '@/components/dataView';
import { updateLinkToUsersPage } from '@/utils';
//------------------------------

const UsersList = ({
    libraryId,
    query = null,
    pageNumber,
    pageSize,
    showSearch = true,
    actions = null,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const {
        refetch,
        data: users,
        isError,
        isFetching,
    } = useGetLibraryUsersQuery({
        libraryId,
        query,
        pageNumber,
        pageSize,
    });

    return <DataView
        actions={actions}
        emptyText={t('users.list.empty')}
        dataSource={users}
        isFetching={isFetching}
        isError={isError}
        errorTitle={t('users.list.error.loading.title')}
        errorDetail={t('users.list.error.loading.detail')}
        showViewToggle={false}
        defaultViewType='list'
        listItemRender={user => (<UserListItem libraryId={libraryId} key={user.id} user={user} />)}
        onReload={refetch}
        onPageChanged={(index) => navigate(updateLinkToUsersPage(location, {
            pageNumber: index,
            pageSize: pageSize,
        }))}
        onPageSizeChanged={(size) => navigate(updateLinkToUsersPage(location, {
            pageNumber: 1,
            pageSize: size,
        }))}
        showSearch={showSearch}
        searchValue={query}
        onSearchChanged={search => navigate(updateLinkToUsersPage(location, {
            pageNumber: 1,
            query: search,
        }))}
    />;
}

UsersList.propTypes = {
    libraryId: PropTypes.string,
    query: PropTypes.string,
    pageNumber: PropTypes.number,
    pageSize: PropTypes.number,
    showSearch: PropTypes.bool,
    actions: PropTypes.any,
}

export default UsersList;
