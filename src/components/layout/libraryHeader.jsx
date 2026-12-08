import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router-dom';

// ui library imports
import {
    Group,
    Divider,
    Box,
    Burger,
    Drawer,
    ScrollArea,
    rem,
    Space,
    Text,
    Button,
    Tooltip,
} from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';

// Local imports
import classes from './appHeader.module.css';

import { IconBooks, IconLibrary, IconChevronDown, IconAuthors, IconSeries, IconPoetries, IconPeriodicals, IconWritings, IconUsers } from '@/components/icons';
import If from '@/components/if';
import Logo from '@/components/logo';
import DarkModeToggle from './darkModeToggle';
import AppSwitcher from './appSwitcher';
import LibrarySwitcher from './librarySwitcher';
import ProfileDropDown from './profileDropDown';
import SearchBox from '@/components/search';
import CategoriesMenu from './categoriesMenu';
import ToolsMenu from './tools';

//----------------------------------------------

const LibraryHeader = ({ library }) => {
    const { t } = useTranslation();
    const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

    return (
        <Box>
            <header className={classes.header}>
                <Group justify="space-between" h="100%" wrap="nowrap">
                    <Group h="100%" gap={0}>
                        <Logo home />
                        <LibrarySwitcher className={classes.link} library={library}>
                            <NavLink to={`/libraries/${library.id}`} className={classes.link}>
                                <Text visibleFrom="lg" size="sm" truncate="end">
                                    {library.name}
                                </Text>
                                <Space w="lg" />
                                <IconChevronDown
                                    size={16}
                                />
                            </NavLink >
                        </LibrarySwitcher>
                    </Group>

                    <Group h="100%" gap={0} visibleFrom="sm" wrap="nowrap">
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='books'
                            allLabel={t('books.allBooks')}
                            countFunc={i => i.bookCount}
                            title={t('header.books')}
                            icon={<IconBooks height="24" />}
                            extraLink={(<><div>
                                <Text fw={500} fz="sm">
                                    {t('bookUpload.title')}
                                </Text>
                                <Text size="xs" c="dimmed">
                                    {t('bookUpload.description')}
                                </Text>
                            </div>
                                <Button.Group>
                                    <Button component={Link} to={`/libraries/${library.id}/categories/add`}
                                        variant="default">{t('category.actions.add.title')}</Button>
                                    <Button component={Link} to={`/libraries/${library.id}/books/add`}
                                        variant="default">{t('book.actions.add.title')}</Button>
                                    <Button component={Link} to={`/libraries/${library.id}/books/upload`}
                                        variant="default">{t('bookUpload.title')}</Button>
                                </Button.Group>
                            </>)}
                        />
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='writings'
                            allLabel={t('writings.all')}
                            countFunc={i => i.articleCount}
                            title={t('header.writings')}
                            icon={<IconWritings height="24px" />} />
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='poetry'
                            allLabel={t('poetries.all')}
                            countFunc={i => i.poetryCount}
                            title={t('header.poetry')}
                            icon={<IconPoetries height="24px" />} />
                        <Tooltip label={t('header.authors')}>
                            <NavLink to={`/libraries/${library.id}/authors`} className={classes.link}>
                                <IconAuthors height="24px" />
                            </NavLink >
                        </Tooltip>
                        <Tooltip label={t('header.series')}>
                            <NavLink to={`/libraries/${library.id}/series`} className={classes.link}>
                                <IconSeries height="24px" />
                            </NavLink >
                        </Tooltip>
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='periodicals'
                            allLabel={t('periodicals.all')}
                            countFunc={i => i.periodicalCount}
                            title={t('header.periodicals')}
                            icon={<IconPeriodicals height="24px" />} />
                        <If condition={library?.links?.users}>
                            <Tooltip label={t('header.users')}>
                                <NavLink to={`/libraries/${library.id}/users`} className={classes.link}>
                                    <IconUsers height="24px" />
                                </NavLink >
                            </Tooltip>
                        </If>
                        <ToolsMenu />
                    </Group>
                    <Group visibleFrom="sm">
                        <SearchBox />
                    </Group>
                    <Group visibleFrom="sm" wrap="nowrap">
                        <AppSwitcher />
                        <DarkModeToggle />
                        <ProfileDropDown />
                    </Group>

                    <Burger opened={drawerOpened} onClick={toggleDrawer} hiddenFrom="sm" />
                </Group>
            </header>

            <Drawer
                opened={drawerOpened}
                onClose={closeDrawer}
                size="100%"
                padding="md"
                title={
                    <Group><IconLibrary height="24px" />
                        <Space w="md" />
                        {library.name}
                    </Group>
                }
                hiddenFrom="sm"
                zIndex={1000000}
            >
                <ScrollArea h={`calc(100vh - ${rem(80)})`} mx="-md">
                    <Divider my="sm" />
                    <NavLink to={`/libraries/${library.id}`} className={classes.link} onClick={closeDrawer}>
                        <IconLibrary height="24px" />
                        <Space w="md" />
                        {t('header.home')}
                    </NavLink >
                    <CategoriesMenu library={library}
                        target="books"
                        allLabel={t('books.allBooks')}
                        onClick={closeDrawer}
                        countFunc={i => i.bookCount}
                        title={t('header.books')}
                        icon={<IconBooks height="24px" />} />
                    <CategoriesMenu library={library}
                        target="writings"
                        allLabel={t('writings.all')}
                        onClick={closeDrawer}
                        countFunc={i => i.articleCount}
                        title={t('header.writings')}
                        icon={<IconWritings height="24px" />} />
                    <CategoriesMenu library={library}
                        target="poetry"
                        allLabel={t('poetries.all')}
                        onClick={closeDrawer}
                        countFunc={i => i.poetryCount}
                        title={t('header.poetry')}
                        icon={<IconPoetries height="24px" />} />
                    <NavLink to={`/libraries/${library.id}/authors`} className={classes.link} onClick={closeDrawer}>
                        <IconAuthors height="24px" />
                        <Space w="md" />
                        {t('header.authors')}
                    </NavLink >
                    <NavLink to={`/libraries/${library.id}/series`} className={classes.link} onClick={closeDrawer}>
                        <IconSeries height="24px" />
                        <Space w="md" />
                        {t('header.series')}
                    </NavLink >
                    <CategoriesMenu library={library}
                        target="periodicals"
                        allLabel={t('periodicals.all')}
                        onClick={closeDrawer}
                        countFunc={i => i.periodicalCount}
                        title={t('header.periodicals')}
                        icon={<IconPeriodicals height="24px" />} />
                    <If condition={library?.links?.users}>
                        <NavLink to={`/libraries/${library.id}/users`} className={classes.link} onClick={closeDrawer}>
                            <IconUsers height="24px" />
                            <Space w="md" />
                            {t('header.users')}
                        </NavLink >
                    </If>
                    <Divider my="sm" />
                    <LibrarySwitcher className={classes.link} onClick={closeDrawer}>
                        <Group mx="lg">
                            <IconLibrary height="24px" />
                            {t('header.libraries')}
                            <IconChevronDown
                                width={rem(16)}
                                height={rem(16)}
                            />
                        </Group>
                    </LibrarySwitcher>

                    <Divider my="sm" />

                    <Group my="sm" >
                        <AppSwitcher />
                        <DarkModeToggle />
                    </Group>

                    <Divider my="sm" />

                    <Group justify="center" grow pb="xl" px="md">
                        <ProfileDropDown />
                    </Group>
                </ScrollArea>
            </Drawer>
        </Box >
    );
}


LibraryHeader.propTypes = {
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        links: PropTypes.shape({
            users: PropTypes.string,
        })
    })
};

export default LibraryHeader;
