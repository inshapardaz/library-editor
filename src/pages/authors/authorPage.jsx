import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Box,
    Button,
    Card,
    Center,
    Container,
    Skeleton,
    Stack,
    Text,
    rem
} from '@mantine/core';

// Local imports
import { SortDirection } from "@/models";
import { useGetAuthorQuery } from '@/store/slices/authors.api';
import { useGetBooksQuery } from '@/store/slices/books.api';
import { useGetArticlesQuery } from '@/store/slices/articles.api';
import { IconBooks, IconWritings, IconPoetries, IconEdit, IconDelete, IconAuthor } from '@/components/icons';
import IconNames from '@/components/iconNames'
import BookCard from '@/components/books/bookCard';
import WritingCard from '@/components/writings/writingCard';
import PoetryCard from '@/components/poetry/poetryCard';
import AuthorContentCarousel from '@/components/authors/authorContentCarousel';
import AuthorDeleteButton from '@/components/authors/authorDeleteButton';
import Error from '@/components/error';
import PageHeader from "@/components/pageHeader";
import Img from '@/components/img';
import classes from './authorPage.module.css';

//------------------------------------------------------

const PRIMARY_COL_HEIGHT = rem(300);
const LATEST_COUNT = 12;

const AuthorPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, authorId } = useParams();
    const {
        data: author,
        error: errorLoadingAuthor,
        isFetching: loadingAuthor,
        refetch
    } = useGetAuthorQuery({
        libraryId,
        authorId
    });

    const latestQuery = {
        libraryId,
        author: authorId,
        sortBy: 'dateCreated',
        sortDirection: SortDirection.Descending,
        pageNumber: 1,
        pageSize: LATEST_COUNT,
    };

    const { data: books } = useGetBooksQuery(latestQuery, { skip: !author?.bookCount });
    const { data: writings } = useGetArticlesQuery({ ...latestQuery, type: 'writing' }, { skip: !author?.articleCount });
    const { data: poetry } = useGetArticlesQuery({ ...latestQuery, type: 'poetry' }, { skip: !author?.poetryCount });

    const SECONDARY_COL_HEIGHT = `calc(${PRIMARY_COL_HEIGHT} / 2 - var(--mantine-spacing-md) / 2)`;

    if (loadingAuthor) {
        return (<Container fluid>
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

    const hasContent = Boolean(author.bookCount || author.articleCount || author.poetryCount);

    return (<Container fluid>
        <PageHeader title={author.name}
            defaultIcon={IconNames.Author}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.authors'), href: `/libraries/${libraryId}/authors`, icon: IconNames.Author },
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
                        {author.links?.update && (
                            <Button component={Link} to={`/libraries/${libraryId}/authors/${author.id}/edit`}
                                variant="default" leftSection={<IconEdit height={16} />} fullWidth>
                                {t('actions.edit')}
                            </Button>
                        )}
                        {author.links?.delete && (
                            <AuthorDeleteButton libraryId={libraryId} t={t} author={author}
                                type="default" variant="outline" color="red" fullWidth
                                label={t('actions.delete')}
                                icon={<IconDelete height={16} />}
                                onDeleted={() => navigate(`/libraries/${libraryId}/authors`)} />
                        )}
                    </Stack>
                </div>
                <div className={classes.content}>
                    <Stack gap="md">
                        <AuthorContentCarousel
                            icon={<IconBooks height={18} style={{ color: 'var(--ink-soft)' }} />}
                            title={t('header.books')}
                            viewAllLink={`/libraries/${libraryId}/books?author=${author.id}`}
                            items={books?.data}
                            renderItem={(book) => <BookCard libraryId={libraryId} book={book} showAuthor={false} />} />

                        <AuthorContentCarousel
                            icon={<IconWritings height={18} style={{ color: 'var(--ink-soft)' }} />}
                            title={t('header.writings')}
                            viewAllLink={`/libraries/${libraryId}/writings?author=${author.id}`}
                            items={writings?.data}
                            renderItem={(writing) => <WritingCard t={t} libraryId={libraryId} writing={writing} showAuthor={false} showSelection={false} />} />

                        <AuthorContentCarousel
                            icon={<IconPoetries height={18} style={{ color: 'var(--ink-soft)' }} />}
                            title={t('header.poetry')}
                            viewAllLink={`/libraries/${libraryId}/poetry?author=${author.id}`}
                            items={poetry?.data}
                            renderItem={(poem) => <PoetryCard t={t} libraryId={libraryId} poetry={poem} showAuthor={false} showSelection={false} />} />

                        {!hasContent && (
                            <Card withBorder>
                                <Center h={100}><Text>{t('author.noContent')}</Text></Center>
                            </Card>
                        )}
                    </Stack>
                </div>
            </div>
        </Container>
    </Container>);
}

export default AuthorPage;
