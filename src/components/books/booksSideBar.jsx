import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import {
    ActionIcon,
    Badge,
    Box,
    Button,
    Card,
    Center,
    Divider,
    Group,
    NavLink,
    SimpleGrid,
    Skeleton,
    Text,
    useMantineTheme
} from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import CategoryDeleteButton from '@/components/categories/categoryDeleteButton';
import CategoryEditButton from '@/components/categories/categoryEditButton';
import {
    IconCategory,
    IconFavorite,
    IconBook,
    IconBooks,
    IconAdd,
    IconEdit,
    IconFilter
} from '@/components/icons';
import { BookStatus } from '@/models';
import { getBookStatusText, BookStatusIcon } from './bookStatusIcon';
import { updateLinkToBooksPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './booksSideBar.module.css';
//----------------------------------------------

const BooksSideBar = ({ query, status, selectedCategory, favorite, read }) => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const theme = useMantineTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const onSearch = (search) => navigate(updateLinkToBooksPage(location, {
        pageNumber: 1,
        query: search,
    }));

    const { data: categories, isFetching, error }
        = useGetCategoriesQuery({ libraryId }, { skip: libraryId == null });

    const statusFilters = [
        BookStatus.AvailableForTyping,
        BookStatus.BeingTyped,
        BookStatus.ReadyForProofRead,
        BookStatus.ProofRead,
        BookStatus.Published,
    ];

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('books.sidebar.title')}</Text>
        </Group>
        <SidebarSearch
            query={query}
            onSearch={onSearch}
            placeholder={t('books.sidebar.searchPlaceholder')}
            className={classes.search}
        />
    </Box>);

    if (isFetching) {
        return (<Card withBorder padding={0} radius="md">
            {header}
            <Divider />
            <SimpleGrid
                cols={1}
                p="md"
                spacing={{ base: 10, sm: 'xl' }}
                verticalSpacing={{ base: 'md', sm: 'xl' }}
            >
                {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={32} />)}
            </SimpleGrid>
        </Card>);
    }

    if (error) {
        return (<Card withBorder padding={0} radius="md">
            {header}
            <Divider />
            <Center maw={400} h={100} bg="var(--paper-deep)">

            </Center>
        </Card>)
    }

    const noCategories = !categories || !categories.data || categories.data.length < 1;

    return (<Card withBorder padding={0} radius="md">
        {header}
        <Divider />
        <Box p="md">
            <NavLink
                key="favorites"
                component={Link}
                to={`/libraries/${libraryId}/books?favorite=true`}
                active={favorite}
                label={t('book.favorites')}
                leftSection={<IconFavorite style={{ color: theme.colors.red[9] }} />}
            />
            <NavLink
                key="read"
                component={Link}
                to={`/libraries/${libraryId}/books?read=true`}
                active={read}
                label={t('book.lastRead')}
                leftSection={<IconBook style={{ color: theme.colors.green[9] }} />}
            />
            <NavLink
                key="all-books"
                component={Link}
                to={`/libraries/${libraryId}/books`}
                label={t('books.allBooks')}
                active={!selectedCategory && !favorite && !read && status === BookStatus.All}
                leftSection={<IconBooks style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider my="xs" />
            {statusFilters.map(statusFilter => (<NavLink
                key={statusFilter}
                component={Link}
                to={`/libraries/${libraryId}/books?status=${statusFilter}`}
                active={status === statusFilter}
                label={getBookStatusText({ status: statusFilter, t })}
                leftSection={<BookStatusIcon status={statusFilter} />}
            />))}
            <Divider my="xs" />
            {!noCategories && categories.data.map(category => (<NavLink
                key={category.id}
                component={Link}
                active={selectedCategory == category.id}
                to={`/libraries/${libraryId}/books?category=${category.id}`}
                label={category.name}
                rightSection={
                    <><Badge size="xs" color="accent" circle>
                        {category.bookCount}
                    </Badge>
                        <CategoryEditButton libraryId={libraryId} category={category}>
                            {({ open }) => (
                                <ActionIcon variant="transparent" color="accent" size="sm" onClick={open}>
                                    <IconEdit />
                                </ActionIcon>
                            )}
                        </CategoryEditButton>
                        <CategoryDeleteButton
                            libraryId={libraryId}
                            category={category}
                            t={t}
                        />
                    </>
                }
                leftSection={<IconCategory />}
            />))}
            {noCategories ? (<Center maw={400} h={100} bg="var(--paper-deep)">
                {t('categories.empty.title')}
                <CategoryEditButton libraryId={libraryId}>
                    {({ open }) => (
                        <Button onClick={open} variant="default">{t('category.actions.add.title')}</Button>
                    )}
                </CategoryEditButton>
            </Center>) : (
                <CategoryEditButton libraryId={libraryId}>
                    {({ open }) => (
                        <NavLink
                            key="add-category"
                            component="button"
                            onClick={open}
                            label={t('category.actions.add.title')}
                            leftSection={<IconAdd style={{ color: theme.colors.blue[9] }} />}
                        />
                    )}
                </CategoryEditButton>
            )}
        </Box>
    </Card>);
}

BooksSideBar.propTypes = {
    query: PropTypes.string,
    status: PropTypes.string,
    selectedCategory: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
};

export default BooksSideBar;
