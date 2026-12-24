import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Box, Card, Divider, Group, NavLink, Text, useMantineTheme } from '@mantine/core';

// Local imports
import { IconAuthors, IconWriting, IconPoetries, IconFilter } from '@/components/icons';
import { updateLinkToAuthorsPage } from '@/utils';
import SidebarSearch from '@/components/sidebarSearch';
import classes from './authorsSideBar.module.css';
//----------------------------------------------

const AuthorsSideBar = ({ query, authorType }) => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const theme = useMantineTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const onSearch = (search) => navigate(updateLinkToAuthorsPage(location, {
        pageNumber: 1,
        query: search,
    }));

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('authors.sidebar.title')}</Text>
        </Group>
        <SidebarSearch
            query={query}
            onSearch={onSearch}
            placeholder={t('authors.sidebar.searchPlaceholder')}
            className={classes.search}
        />
    </Box>);

    return (<Card withBorder padding={0} radius="md">
        {header}
        <Divider />
        <Box p="md">
            <NavLink
                key="all-authors"
                component={Link}
                to={`/libraries/${libraryId}/authors`}
                label={t('authors.allAuthors')}
                active={!authorType}
                leftSection={<IconAuthors style={{ color: theme.colors.blue[9] }} />}
            />
            <NavLink
                key="writer"
                component={Link}
                to={`/libraries/${libraryId}/authors?authorType=writer`}
                label={t('author.type.writer')}
                active={authorType === 'writer'}
                leftSection={<IconWriting style={{ color: theme.colors.green[9] }} />}
            />
            <NavLink
                key="poet"
                component={Link}
                to={`/libraries/${libraryId}/authors?authorType=poet`}
                label={t('author.type.poet')}
                active={authorType === 'poet'}
                leftSection={<IconPoetries style={{ color: theme.colors.red[9] }} />}
            />
        </Box>
    </Card>);
}

AuthorsSideBar.propTypes = {
    query: PropTypes.string,
    authorType: PropTypes.string,
};

export default AuthorsSideBar;
