import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";

// Ui library imports
import { Card, Grid, rem } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import PoetryList from "@/components/poetry/poetryList";
import PoetrySideBar from "@/components/poetry/poetrySideBar";
import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames'

// -----------------------------------------
const PoetriesPage = () => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const author = searchParams.get("author");
    const category = searchParams.get("category");
    const favorite = searchParams.get("favorite");
    const read = searchParams.get("read");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");

    return (<>
        <PageHeader
            title={t('header.poetry')}
            defaultIcon={IconNames.Poetry}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.poetry'), icon: IconNames.Poetry }
            ]} />
        <Grid type="container" breakpoints={{ xs: '100px', sm: '200px', md: '300px', lg: '400px', xl: '500px' }} mx="md">
            <Grid.Col span={{ md: 12, lg: 3, xl: 2 }} style={{ minWidth: rem(200) }}>
                <PoetrySideBar
                    selectedCategory={category}
                    favorite={favorite}
                    read={read} />
            </Grid.Col>
            <Grid.Col span="auto">
                <Card withBorder>
                    <PoetryList
                        libraryId={libraryId}
                        query={query}
                        author={author}
                        category={category}
                        sortBy={sortBy}
                        favorite={favorite}
                        read={read}
                        sortDirection={sortDirection}
                        pageNumber={pageNumber}
                        pageSize={pageSize}
                        showSearch
                        showTitle={false} />
                </Card>
            </Grid.Col>
        </Grid>
    </>)
}

export default PoetriesPage;
