import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Badge, Box, Card, Center, Divider, Group, NavLink, SimpleGrid, Skeleton, Text, useMantineTheme } from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import { IconCategory, IconAdd, IconFavorite, IconFilter, IconWriting, IconWritings } from '@/components/icons';
import { updateLinkToWritingsPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './writingsSidebar.module.css';

//----------------------------------------------
const WritingsSideBar = ({ query, selectedCategory, favorite, read }) => {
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
            <Text fw={700}>{t('writings.sidebar.title')}</Text>
        </Group>
        <SidebarSearch
            query={query}
            onSearch={onSearch}
            placeholder={t('writings.sidebar.searchPlaceholder')}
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
                to={`/libraries/${libraryId}/writings/add`}
                label={t('writing.actions.add.title')}
                leftSection={<IconAdd style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider />
            <NavLink
                key="favorites"
                component={Link}
                to={`/libraries/${libraryId}/writings?favorite=true`}
                active={favorite}
                label={t('writings.favorites')}
                leftSection={<IconFavorite style={{ color: theme.colors.red[9] }} />}
            />
            <NavLink
                key="read"
                component={Link}
                to={`/libraries/${libraryId}/writings?read=true`}
                active={read}
                label={t('writings.lastRead')}
                leftSection={<IconWriting style={{ color: theme.colors.green[9] }} />}
            />
            <Divider />
            <NavLink
                key="all-writings"
                component={Link}
                to={`/libraries/${libraryId}/writings`}
                label={t('writings.all')}
                active={!selectedCategory && !favorite && !read}
                leftSection={<IconWritings style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider />
            {
                categories.data.filter(c => c.articleCount > 0).map(category => (<NavLink
                    key={category.id}
                    component={Link}
                    active={selectedCategory == category.id}
                    to={`/libraries/${libraryId}/writings?category=${category.id}`}
                    label={category.name}
                    rightSection={
                        <Badge size="xs" color="accent" circle>
                            {category.articleCount}
                        </Badge>
                    }
                    leftSection={<IconCategory />}
                />))
            }
        </Box>
    </Card>);
}

WritingsSideBar.propTypes = {
    query: PropTypes.string,
    selectedCategory: PropTypes.string,
    favorite: PropTypes.string,
    read: PropTypes.string,
};

export default WritingsSideBar;