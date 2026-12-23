import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Box,
    Button,
    Card,
    Container,
    Skeleton,
    Stack,
    Tabs,
    Text,
    rem
} from '@mantine/core';

// Local imports
import { SortDirection } from "@/models";
import { useGetAuthorQuery } from '@/store/slices/authors.api';
import { IconBooks, IconWritings, IconPoetries, IconEdit, IconAuthor } from '@/components/icons';
import IconNames from '@/components/iconNames'
import { updateLinkToAuthorPage } from '@/utils';
import BooksList from "@/components/books/booksList";
import WritingsList from "@/components/writings/writingsList";
import PoetryList from "@/components/poetry/poetryList";
import Error from '@/components/error';
import PageHeader from "@/components/pageHeader";
import Img from '@/components/img';
import classes from './authorPage.module.css';

//------------------------------------------------------

const PRIMARY_COL_HEIGHT = rem(300);

const AuthorPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, authorId } = useParams();
    const [searchParams] = useSearchParams();
    const query = searchParams.get("query");
    const sortBy = searchParams.get("sortBy") ?? "name";
    const sortDirection = searchParams.get("sortDirection") ?? SortDirection.Ascending;
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");
    const selectedTab = searchParams.get("tab") ?? "books";
    const {
        data: author,
        error: errorLoadingAuthor,
        isFetching: loadingAuthor,
        refetch
    } = useGetAuthorQuery({
        libraryId,
        authorId
    });

    const SECONDARY_COL_HEIGHT = `calc(${PRIMARY_COL_HEIGHT} / 2 - var(--mantine-spacing-md) / 2)`;

    const onTabChanged = (value) => {
        navigate(updateLinkToAuthorPage(location, {
            tab: value,
            pageNumber: 1,
            query: ""
        }))
    };

    if (loadingAuthor) {
        return (<Container fluid mt="sm">
            <div className={classes.layout}>
                <div className={classes.sidebarTop}>
                    <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
                </div>
                <div className={classes.content}>
                    <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
                </div>
            </div>
        </Container>);
    }

    if (errorLoadingAuthor) {
        return (<Container my="md">
            <Error title={t('authors.error.loading.title')}
                detail={t('authors.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    return (<Container fluid mt='md'>
        <PageHeader title={author.name}
            defaultIcon={IconNames.Author}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.authors'), href: `/libraries/${libraryId}/authors`, icon: IconNames.Author },
            ]}
            actions={[
                (<Button key="author-edit" component={Link} to={`/libraries/${libraryId}/authors/${author.id}/edit`} variant='default' leftSection={<IconEdit />} >{t('actions.edit')}</Button>)
            ]} />

        <Container size="responsive">
            <div className={classes.layout}>
                <div className={classes.sidebarTop}>
                    <Stack gap="md">
                        <Box className={classes.cover}>
                            <Img src={author?.links?.image} alt={author.name}
                                fallback={<IconAuthor width={56} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                                w="100%" h="100%" fit="cover" />
                        </Box>
                        {author.description && (
                            <Card withBorder padding={0}>
                                <Card.Section className={classes.header}>
                                    <Text fw={700}>{t('author.description.label')}</Text>
                                </Card.Section>
                                <Text size="sm" p="md" style={{ lineHeight: 1.7 }}>{author.description}</Text>
                            </Card>
                        )}
                    </Stack>
                </div>
                <div className={classes.content}>
                    <Card withBorder>
                        <Tabs keepMounted={false} value={selectedTab} onChange={onTabChanged}>
                            <Tabs.List>
                                <Tabs.Tab value="books" leftSection={<IconBooks height={16} style={{ color: 'var(--ink-soft)' }} />}>
                                    {t('author.booksTabLabel', { count: author.bookCount })}
                                </Tabs.Tab>
                                <Tabs.Tab value="writings" leftSection={<IconWritings height={16} style={{ color: 'var(--ink-soft)' }} />}>
                                    {t('author.writingsTabLabel', { count: author.articleCount })}
                                </Tabs.Tab>
                                <Tabs.Tab value="poetry" leftSection={<IconPoetries height={16} style={{ color: 'var(--ink-soft)' }} />}>
                                    {t('author.poetryTabLabel', { count: author.poetryCount })}
                                </Tabs.Tab>
                            </Tabs.List>
                            <Tabs.Panel value="books">
                                <Box mt="md">
                                    <BooksList
                                        libraryId={libraryId}
                                        author={author?.id}
                                        query={query}
                                        sortBy={sortBy}
                                        sortDirection={sortDirection}
                                        pageNumber={pageNumber}
                                        pageSize={pageSize}
                                        showSearch
                                        showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                            <Tabs.Panel value="writings">
                                <Box mt="md">
                                    <WritingsList
                                        libraryId={libraryId}
                                        author={author?.id}
                                        query={query}
                                        sortBy={sortBy}
                                        sortDirection={sortDirection}
                                        pageNumber={pageNumber}
                                        pageSize={pageSize}
                                        showSearch
                                        showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                            <Tabs.Panel value="poetry">
                                <Box mt="md">
                                    <PoetryList
                                        libraryId={libraryId}
                                        author={author?.id}
                                        query={query}
                                        sortBy={sortBy}
                                        sortDirection={sortDirection}
                                        pageNumber={pageNumber}
                                        pageSize={pageSize}
                                        showSearch
                                        showTitle={false} />
                                </Box>
                            </Tabs.Panel>
                        </Tabs>
                    </Card>
                </div>
            </div>
        </Container>
    </Container>);
}

export default AuthorPage;
