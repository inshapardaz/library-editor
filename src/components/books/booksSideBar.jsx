import PropTypes from 'prop-types';
import { useState } from 'react';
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
    CloseButton,
    Divider,
    Group,
    NavLink,
    SimpleGrid,
    Skeleton,
    Text,
    TextInput,
    useMantineTheme
} from '@mantine/core';
import { getHotkeyHandler } from '@mantine/hooks';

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
    IconSearch,
    IconFilter
} from '@/components/icons';
import { BookStatus } from '@/models';
import { updateLinkToBooksPage } from '@/utils';
import classes from './booksSideBar.module.css';
//----------------------------------------------

const SidebarSearch = ({ query, onSearch }) => {
    const { t } = useTranslation();
    const [value, setValue] = useState(query || '');

    const onSubmit = () => onSearch(value);

    return (<TextInput
        className={classes.search}
        placeholder={t('books.sidebar.searchPlaceholder')}
        value={value}
        onChange={e => setValue(e.target.value)}
        leftSection={<IconSearch height={16} />}
        rightSection={value ? <CloseButton onClick={() => { setValue(''); onSearch(''); }} /> : null}
        onKeyDown={getHotkeyHandler([['Enter', onSubmit]])}
    />);
}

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

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('books.sidebar.title')}</Text>
        </Group>
        <SidebarSearch query={query} onSearch={onSearch} />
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

SidebarSearch.propTypes = {
    query: PropTypes.string,
    onSearch: PropTypes.func,
};

BooksSideBar.propTypes = {
    query: PropTypes.string,
    status: PropTypes.string,
    selectedCategory: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
};

export default BooksSideBar;
