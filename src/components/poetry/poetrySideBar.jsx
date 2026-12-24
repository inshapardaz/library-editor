import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Badge, Box, Card, Center, Divider, Group, NavLink, SimpleGrid, Skeleton, Text, useMantineTheme } from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import { IconAdd, IconCategory, IconFavorite, IconFilter, IconPoetries } from '@/components/icons';
import { updateLinkToWritingsPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './poetrySideBar.module.css';
//----------------------------------------------
const PoetrySidebar = ({ query, selectedCategory, favorite, read }) => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const theme = useMantineTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const onSearch = (search) => navigate(updateLinkToWritingsPage(location, {
        pageNumber: 1,
        query: search,
    }));

    const { data: categories, isFetching, error }
        = useGetCategoriesQuery({ libraryId }, { skip: libraryId == null });

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('poetries.sidebar.title')}</Text>
        </Group>
        <SidebarSearch
            query={query}
            onSearch={onSearch}
            placeholder={t('poetries.sidebar.searchPlaceholder')}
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

    if (!categories || !categories.data || categories.data.length < 1) {
        return (<Card withBorder padding={0} radius="md">
            {header}
            <Divider />
            <Center maw={400} h={100} bg="var(--paper-deep)">
                {t('categories.empty.title')}
            </Center>
        </Card>)
    }

    return (<Card withBorder padding={0} radius="md">
        {header}
        <Divider />
        <Box p="md">
            <NavLink
                key="add"
                component={Link}
                to={`/libraries/${libraryId}/poetry/add`}
                label={t('poetry.actions.add.title')}
                leftSection={<IconAdd style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider />
            <NavLink
                key="favorites"
                component={Link}
                to={`/libraries/${libraryId}/poetry?favorite=true`}
                active={favorite}
                label={t('poetries.favorites')}
                leftSection={<IconFavorite style={{ color: theme.colors.red[9] }} />}
            />
            <NavLink
                key="read"
                component={Link}
                to={`/libraries/${libraryId}/poetry?read=true`}
                active={read}
                label={t('poetries.lastRead')}
                leftSection={<IconPoetries style={{ color: theme.colors.green[9] }} />}
            />
            <Divider />
            <NavLink
                key="all-writings"
                component={Link}
                to={`/libraries/${libraryId}/poetry`}
                label={t('poetries.all')}
                active={!selectedCategory && !favorite && !read}
                leftSection={<IconPoetries style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider />
            {
                categories.data.filter(c => c.poetryCount > 0).map(category => (<NavLink
                    key={category.id}
                    component={Link}
                    active={selectedCategory == category.id}
                    to={`/libraries/${libraryId}/poetry?category=${category.id}`}
                    label={category.name}
                    rightSection={
                        <Badge size="xs" color="accent" circle>
                            {category.poetryCount}
                        </Badge>
                    }
                    leftSection={<IconCategory />}
                />))
            }
        </Box>
    </Card>);
}

PoetrySidebar.propTypes = {
    query: PropTypes.string,
    selectedCategory: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
};

export default PoetrySidebar;