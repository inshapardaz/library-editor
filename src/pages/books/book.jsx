import PropTypes from 'prop-types';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    Badge,
    Box,
    Center,
    Container,
    Divider,
    Group,
    Skeleton,
    Space,
    Stack,
    Tabs,
    rem
} from '@mantine/core';
import classes from './book.module.css';

// Local imports
import { useGetBookQuery } from '@/store/slices/books.api';
import BookChaptersList from '@/components/books/chapters/bookChaptersList';
import BookPagesList from '@/components/books/pages/pagesList';
import BookSeriesInfo from '@/components/series/bookSeriesInfo';
import FavoriteButton from '@/components/books/favoriteButton';
import AuthorsAvatar from '@/components/authors/authorsAvatar';
import CategoriesList from '@/components/categories/categoriesList';
import BookInfo from '@/components/books/bookInfo';
import BookActionsCard from '@/components/books/bookActionsCard';
import PageHeader from "@/components/pageHeader";
import Error from '@/components/error';
import If from '@/components/if';
import Img from '@/components/img';
import { IconBook, IconPages, IconChapters, IconFiles } from '@/components/icons';
import IconNames from '@/components/iconNames'
import BookFilesList from '@/components/books/files/bookFilesList';
import { BookStatus, PageStatus } from '@/models';
//------------------------------------------------------

const getFilterFromBookStatus = (book) => {
    switch (book?.status) {
        case BookStatus.AvailableForTyping:
            return PageStatus.AvailableForTyping;
        case BookStatus.BeingTyped:
            return PageStatus.Typing;
        case BookStatus.ReadyForProofRead:
            return PageStatus.Typed;
        case BookStatus.ProofRead:
            return PageStatus.InReview;
        case BookStatus.Published:
        default:
            return PageStatus.All;
    }
};

//------------------------------------------------------

const PRIMARY_COL_HEIGHT = rem(300);

const BookPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { libraryId, bookId } = useParams();
    const [searchParams] = useSearchParams();
    const section = searchParams.get("section") ?? "chapters";
    const writerAssignmentFilter = searchParams.get("writerAssignmentFilter");
    const reviewerAssignmentFilter = searchParams.get("reviewerAssignmentFilter");
    const sortDirection = searchParams.get("sortDirection") ?? "ascending";
    const pageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "12");


    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    const status = searchParams.get("status") ?? getFilterFromBookStatus(book);
    const SECONDARY_COL_HEIGHT = `calc(${PRIMARY_COL_HEIGHT} / 2 - var(--mantine-spacing-md) / 2)`;


    if (loadingBook) {
        return (<Container fluid mt="sm">
            <div className={classes.layout}>
                <div className={classes.sidebar}>
                    <div className={classes.sidebarTop}>
                        <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
                    </div>
                    <div className={classes.sidebarBottom}>
                        <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
                    </div>
                </div>
                <div className={classes.content}>
                    <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" mb="md" />
                    <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
                </div>
            </div>
        </Container>);
    }

    if (errorLoadingBook) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    }

    const onChange = (key) => {
        navigate(`/libraries/${libraryId}/books/${book.id}/?section=${key}`);
    };

    const icon = <Center h={450}><IconBook width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;

    return (<Container fluid>
        <PageHeader title={book.title}
            defaultIcon={IconNames.Book}
            subTitle={
                <Group visibleFrom='md'>
                    <AuthorsAvatar libraryId={libraryId} authors={book?.authors} showNames />
                    <If condition={book?.seriesName}>
                        <Divider orientation='vertical' />
                    </If>
                    <BookSeriesInfo libraryId={libraryId} book={book} />
                    <If condition={book?.categories?.length > 0}>
                        <Divider orientation='vertical' />
                        <CategoriesList key="book-categories-info" categories={book?.categories} size={24} showIcon={false} />
                    </If>
                </Group>
            }
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.books'), href: `/libraries/${libraryId}/books`, icon: IconNames.Books },
                { title: book.title, icon: IconNames.Book },
            ]}
            actions={[
                (<FavoriteButton key="book-fav-button" book={book} size={24} />),
            ]} />
        <Container size="responsive">
            <div className={classes.layout}>
                <div className={classes.sidebar}>
                    <div className={classes.sidebarTop}>
                        <Center>
                            <Img
                                src={book?.links?.image}
                                h={rem(400)}
                                w="auto"
                                radius="md"
                                alt={book?.title}
                                fit='contain'
                                fallback={icon}
                            />
                        </Center>
                        <Space h="md" />
                        <BookActionsCard libraryId={libraryId} book={book} />
                    </div>
                    <div className={classes.sidebarBottom}>
                        <Stack hiddenFrom='md'>
                            <AuthorsAvatar libraryId={libraryId} authors={book?.authors} showNames />
                            <BookSeriesInfo libraryId={libraryId} book={book} />
                        </Stack>
                        <Space h="md" hiddenFrom='md' />
                        <BookInfo libraryId={libraryId} book={book} isLoading={loadingBook} />
                    </div>
                </div>
                <div className={classes.content}>
                    <Tabs value={section} onChange={onChange}>
                        <Tabs.List>
                            <Tabs.Tab value="chapters" leftSection={<IconChapters style={{ color: 'var(--ink-soft)' }} />}
                                rightSection={<Badge size="xs" color="accent" circle>{book.chapterCount ?? 0}</Badge>}>
                                <Box visibleFrom='md' component='span'>{t('book.chapters')}</Box>
                            </Tabs.Tab>
                            <Tabs.Tab value="pages" leftSection={<IconPages style={{ color: 'var(--ink-soft)' }} />}
                                rightSection={<Badge size="xs" color="accent" circle>{book.pageCount ?? 0}</Badge>}>
                                <Box visibleFrom='md' component='span'>{t('book.pages')}</Box>
                            </Tabs.Tab>
                            <Tabs.Tab value="files" leftSection={<IconFiles style={{ color: 'var(--ink-soft)' }} />}
                                rightSection={<Badge size="xs" color="accent" circle>{book.contents?.length ?? 0}</Badge>}>
                                <Box visibleFrom='md' component='span'>{t('book.files.title')}</Box>
                            </Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value="chapters" pt="md">
                            <BookChaptersList libraryId={libraryId} book={book} isLoading={loadingBook} />
                        </Tabs.Panel>

                        <Tabs.Panel value="pages" pt="md">
                            <BookPagesList libraryId={libraryId} book={book} isLoading={loadingBook}
                                writerAssignmentFilter={writerAssignmentFilter}
                                reviewerAssignmentFilter={reviewerAssignmentFilter}
                                sortDirection={sortDirection}
                                status={status}
                                pageNumber={pageNumber}
                                pageSize={pageSize}
                            />
                        </Tabs.Panel>

                        <Tabs.Panel value="files" pt="md">
                            <BookFilesList libraryId={libraryId} book={book} isLoading={loadingBook} />
                        </Tabs.Panel>
                    </Tabs>
                </div>
            </div>
        </Container>
    </Container>);
}

BookPage.propTypes = {
    authors: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string
    }))
};

export default BookPage;
