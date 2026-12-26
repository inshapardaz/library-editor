import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";

// UI Library Imports
import { Container, Grid, rem } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import SeriesList from "@/components/series/seriesList";
import SeriesSideBar from "@/components/series/seriesSideBar";
import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames';

// -----------------------------------------
const SeriesListPage = () => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");

    return (<Container fluid>
        <PageHeader
            title={t('header.series')}
            defaultIcon={IconNames.Series}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.series'), icon: IconNames.Series }
            ]} />
        <Grid type="container" breakpoints={{ xs: '100px', sm: '200px', md: '300px', lg: '400px', xl: '500px' }}>
            <Grid.Col span={{ md: 12, lg: 3, xl: 2 }} style={{ minWidth: rem(200), maxWidth: rem(280) }}>
                <SeriesSideBar query={query} />
            </Grid.Col>
            <Grid.Col span="auto">
                <SeriesList
                    libraryId={libraryId}
                    query={query}
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    pageNumber={pageNumber}
                    pageSize={pageSize}
                    showSearch={false} />
            </Grid.Col>
        </Grid>
    </Container>)
}

export default SeriesListPage;
