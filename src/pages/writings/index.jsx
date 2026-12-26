import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";

// Ui library imports
import { Container, Grid, rem } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import WritingsList from "@/components/writings/writingsList";
import WritingsSideBar from "@/components/writings/writingsSidebar";
import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames';

// -----------------------------------------
const WritingsPage = () => {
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

    return (<Container fluid>
        <PageHeader
            title={t('header.writings')}
            defaultIcon={IconNames.Writings}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.writings'), icon: IconNames.Writings }
            ]} />
        <Grid type="container" breakpoints={{ xs: '100px', sm: '200px', md: '300px', lg: '400px', xl: '500px' }}>
            <Grid.Col span={{ md: 12, lg: 3, xl: 2 }} style={{ minWidth: rem(200), maxWidth: rem(280) }}>
                <WritingsSideBar
                    query={query}
                    selectedCategory={category}
                    favorite={favorite}
                    read={read} />
            </Grid.Col>
            <Grid.Col span="auto">
                <WritingsList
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
                    showSearch={false}
                    showTitle={false} />
            </Grid.Col>
        </Grid>
    </Container>)
}

export default WritingsPage;
