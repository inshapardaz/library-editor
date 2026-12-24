import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Badge, Box, Card, Center, Divider, Group, NavLink, SimpleGrid, Skeleton, Text, useMantineTheme } from '@mantine/core';

// Local imports
import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import { IconCategory, IconFilter, IconPeriodicals } from '@/components/icons';
import PeriodicalFrequency from '@/models/periodicalFrequency'
import FrequencyIcon from './frequencyIcon'
import { updateLinkToPeriodicalsPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './periodicalsSideBar.module.css';
//----------------------------------------------
const PeriodicalsSideBar = ({ query, selectedCategory, frequency }) => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const theme = useMantineTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const onSearch = (search) => navigate(updateLinkToPeriodicalsPage(location, {
        pageNumber: 1,
        query: search,
    }));

    const { data: categories, isFetching, error }
        = useGetCategoriesQuery({ libraryId }, { skip: libraryId == null });

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('periodicals.sidebar.title')}</Text>
        </Group>
        <SidebarSearch
            query={query}
            onSearch={onSearch}
            placeholder={t('periodicals.sidebar.searchPlaceholder')}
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
                key="all-peroidicals"
                component={Link}
                to={`/libraries/${libraryId}/periodicals`}
                label={t('actions.viewAll')}
                active={!selectedCategory && !frequency}
                leftSection={<IconPeriodicals style={{ color: theme.colors.blue[9] }} />}
            />
            <Divider />
            <NavLink
                key="frequency-annually"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Annually}`}
                active={frequency === PeriodicalFrequency.Annually}
                label={t('periodical.frequency.annually')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Annually} />}
            />
            <NavLink
                key="frequency-quarterly"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Quarterly}`}
                active={frequency === PeriodicalFrequency.Quarterly}
                label={t('periodical.frequency.quarterly')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Quarterly} />}
            />
            <NavLink
                key="frequency-monthly"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Monthly}`}
                active={frequency === PeriodicalFrequency.Monthly}
                label={t('periodical.frequency.monthly')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Monthly} />}
            />
            <NavLink
                key="frequency-fortnightly"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Fortnightly}`}
                active={frequency === PeriodicalFrequency.Fortnightly}
                label={t('periodical.frequency.fortnightly')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Fortnightly} />}
            />
            <NavLink
                key="frequency-weekly"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Weekly}`}
                active={frequency === PeriodicalFrequency.Weekly}
                label={t('periodical.frequency.weekly')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Weekly} />}
            />
            <Divider />
            <NavLink
                key="frequency-daily"
                component={Link}
                to={`/libraries/${libraryId}/periodicals?frequency=${PeriodicalFrequency.Daily}`}
                active={frequency === PeriodicalFrequency.Daily}
                label={t('periodical.frequency.daily')}
                leftSection={<FrequencyIcon frequency={PeriodicalFrequency.Daily} />}
            />
            <Divider />
            {
                categories.data.filter(c => c.periodicalCount > 0).map(category => (<NavLink
                    key={category.id}
                    component={Link}
                    active={selectedCategory == category.id}
                    to={`/libraries/${libraryId}/periodicals?category=${category.id}`}
                    label={category.name}
                    rightSection={
                        <Badge size="xs" color="accent" circle>
                            {category.periodicalCount}
                        </Badge>
                    }
                    leftSection={<IconCategory />}
                />))
            }
        </Box>
    </Card>);
}

PeriodicalsSideBar.propTypes = {
    query: PropTypes.string,
    selectedCategory: PropTypes.string,
    frequency: PropTypes.string,
};

export default PeriodicalsSideBar;