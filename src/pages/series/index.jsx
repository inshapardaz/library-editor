import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";

// UI Library Imports
import { Container } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import SeriesList from "@/components/series/seriesList";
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
        <SeriesList
            libraryId={libraryId}
            query={query}
            sortBy={sortBy}
            sortDirection={sortDirection}
            pageNumber={pageNumber}
            pageSize={pageSize}
            showSearch />
    </Container>)
}

export default SeriesListPage;
