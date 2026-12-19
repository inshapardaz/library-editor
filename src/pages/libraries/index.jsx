import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";

// Ui Library Imports
import { Button, Card, Container } from "@mantine/core";

// Local Import
import { SortDirection } from "@/models";
import LibrariesList from "@/components/library/librariesList";
import PageHeader from "@/components/pageHeader";
import IconNames from "@/components/iconNames";
import { IconAdd } from "@/components/icons";

// -----------------------------------------
const LibraryHomePage = () => {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = searchParams.get("pageNumber") ?? 1;
    const pageSize = searchParams.get("pageSize") ?? 12;

    return (
        <Container fluid mt="sm">
            <PageHeader
                title={t('header.libraries')}
                defaultIcon={IconNames.Library}
                actions={[
                    (<Button key="library-add" component={Link} to="/libraries/add" variant='default' leftSection={<IconAdd />}>{t('library.actions.add.title')}</Button>)
                ]} />
            <Card withBorder>
                <LibrariesList
                    query={query}
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    pageNumber={pageNumber}
                    pageSize={pageSize}
                    showSearch
                    showTitle={false} />
            </Card>
        </Container>
    )
}

export default LibraryHomePage;