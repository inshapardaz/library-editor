import { useContext, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";

// Local Import
import { LibraryContext } from '@/contexts'
import UsersList from "@/components/users/usersList";
import PageHeader from "@/components/pageHeader";
import { IconUserAdd } from '@/components/icons';
import IconNames from '@/components/iconNames';
import { Button, Card } from "@mantine/core";
import If from "@/components/if";

// -----------------------------------------
const UsersPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId } = useParams();
    const { library } = useContext(LibraryContext);
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");

    useEffect(() => {
        if (library && !library?.links?.users) {
            navigate('/403')
        }
    }, [library, navigate]);

    return (<>
        <PageHeader
            title={t('header.users')}
            defaultIcon={IconNames.Users}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home }
            ]}
            actions={[
                (<If key="user-invite" condition={library?.links?.add_user}>
                    <Button component={Link} to={`/libraries/${libraryId}/users/add`} variant='default' leftSection={<IconUserAdd />} >{t('user.actions.invite.label')}</Button>
                </If>)
            ]} />
        <Card withBorder mx="md">
            <UsersList
                libraryId={libraryId}
                query={query}
                pageNumber={pageNumber}
                pageSize={pageSize}
                showSearch />
        </Card>
    </>)
}

export default UsersPage;
