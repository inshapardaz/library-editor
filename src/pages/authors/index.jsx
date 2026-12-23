import { useTranslation } from "react-i18next";
import { Link, useParams, useSearchParams } from "react-router-dom";

// Local Import
import { SortDirection } from "@/models";
import AuthorsSideBar from "@/components/authors/authorsSideBar.jsx";
import AuthorsList from "@/components/authors/authorsList";
import PageHeader from "@/components/pageHeader";
import { IconAdd } from '@/components/icons';
import IconNames from '@/components/iconNames';
import { Button, Container, Grid, rem } from "@mantine/core";

// -----------------------------------------
const AuthorsPage = () => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const authorType = searchParams.get("authorType");
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");

    return (<Container fluid>
        <PageHeader
            title={t('header.authors')}
            defaultIcon={IconNames.Authors}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.authors'), icon: IconNames.Authors }
            ]}
            actions={[
                (<Button key="book-edit" component={Link} to={`/libraries/${libraryId}/authors/add`} variant='default' leftSection={<IconAdd />} >{t('author.actions.add.label')}</Button>)
            ]} />
        <Grid type="container" breakpoints={{ xs: '100px', sm: '200px', md: '300px', lg: '400px', xl: '500px' }}>
            <Grid.Col span={{ md: 12, lg: 3, xl: 2 }} style={{ minWidth: rem(200) }}>
                <AuthorsSideBar
                    query={query}
                    authorType={authorType} />
            </Grid.Col>
            <Grid.Col span="auto">
                <AuthorsList
                    libraryId={libraryId}
                    query={query}
                    authorType={authorType}
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    pageNumber={pageNumber}
                    pageSize={pageSize}
                    showSearch={false}
                    showTypeToggle={false} />
            </Grid.Col>
        </Grid>
    </Container>)
}

export default AuthorsPage;
