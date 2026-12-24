import PropTypes from 'prop-types';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Box, Card, Group, Text } from '@mantine/core';

// Local imports
import { IconFilter } from '@/components/icons';
import { updateLinkToSeriesPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './seriesSideBar.module.css';
//----------------------------------------------
const SeriesSideBar = ({ query }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    const onSearch = (search) => navigate(updateLinkToSeriesPage(location, {
        pageNumber: 1,
        query: search,
    }));

    return (<Card withBorder padding={0} radius="md">
        <Box className={classes.header}>
            <Group gap="xs" mb="sm">
                <IconFilter height={18} />
                <Text fw={700}>{t('series.sidebar.title')}</Text>
            </Group>
            <SidebarSearch
                query={query}
                onSearch={onSearch}
                placeholder={t('series.sidebar.searchPlaceholder')}
                className={classes.search}
            />
        </Box>
    </Card>);
}

SeriesSideBar.propTypes = {
    query: PropTypes.string,
};

export default SeriesSideBar;
