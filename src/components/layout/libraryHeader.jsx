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
} from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';

// Local imports
import classes from './appHeader.module.css';

import { IconBooks, IconLibrary, IconChevronDown, IconAuthors, IconSeries, IconPoetries, IconPeriodicals, IconWritings, IconSettings } from '@/components/icons';
import If from '@/components/if';
import Logo from '@/components/logo';
import CategoryEditButton from '@/components/categories/categoryEditButton';
import AppSwitcher from './appSwitcher';
import LibrarySwitcher from './librarySwitcher';
import ProfileDropDown from './profileDropDown';
import SearchBox from '@/components/search';
import CategoriesMenu from './categoriesMenu';
import SettingsDrawer from './settingsDrawer';

//----------------------------------------------

const LibraryHeader = ({ library }) => {
    const { t } = useTranslation();
    const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

    return (
        <Box>
            <header className={classes.header}>
                <Group justify="space-between" h="100%" wrap="nowrap" gap="md">
                    <Group h="100%" gap={0} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <Logo home />
                        <LibrarySwitcher className={classes.brand} library={library}>
                            <NavLink to={`/libraries/${library.id}`} className={classes.brand}>
                                <Text visibleFrom="lg" truncate="end" fw="inherit" style={{ fontSize: 'inherit', color: 'inherit' }}>
                                    {library.name}
                                </Text>
                            </NavLink >
                        </LibrarySwitcher>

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
                                    <CategoryEditButton libraryId={library.id}>
                                        {({ open }) => (
                                            <Button onClick={open} variant="default">{t('category.actions.add.title')}</Button>
                                        )}
                                    </CategoryEditButton>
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
                            icon={<IconWritings height="24px" />}
                            extraLink={(
                                <Group gap="xs">
                                    <CategoryEditButton libraryId={library.id}>
                                        {({ open }) => (
                                            <Button onClick={open} variant="default" size="xs">{t('category.actions.add.title')}</Button>
                                        )}
                                    </CategoryEditButton>
                                    <Button component={Link} to={`/libraries/${library.id}/writings/add`}
                                        variant="default" size="xs">{t('writing.actions.add.title')}</Button>
                                </Group>
                            )} />
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='poetry'
                            allLabel={t('poetries.all')}
                            countFunc={i => i.poetryCount}
                            title={t('header.poetry')}
                            icon={<IconPoetries height="24px" />}
                            extraLink={(
                                <Group gap="xs">
                                    <CategoryEditButton libraryId={library.id}>
                                        {({ open }) => (
                                            <Button onClick={open} variant="default" size="xs">{t('category.actions.add.title')}</Button>
                                        )}
                                    </CategoryEditButton>
                                    <Button component={Link} to={`/libraries/${library.id}/poetry/add`}
                                        variant="default" size="xs">{t('poetry.actions.add.title')}</Button>
                                </Group>
                            )} />
                        <NavLink to={`/libraries/${library.id}/authors`} className={classes.link}>
                            {t('header.authors')}
                        </NavLink >
                        <NavLink to={`/libraries/${library.id}/series`} className={classes.link}>
                            {t('header.series')}
                        </NavLink >
                        <CategoriesMenu library={library}
                            className={classes.link}
                            target='periodicals'
                            allLabel={t('periodicals.all')}
                            countFunc={i => i.periodicalCount}
                            title={t('header.periodicals')}
                            icon={<IconPeriodicals height="24px" />}
                            extraLink={(
                                <Group gap="xs">
                                    <CategoryEditButton libraryId={library.id}>
                                        {({ open }) => (
                                            <Button onClick={open} variant="default" size="xs">{t('category.actions.add.title')}</Button>
                                        )}
                                    </CategoryEditButton>
                                    <Button component={Link} to={`/libraries/${library.id}/periodicals/add`}
                                        variant="default" size="xs">{t('periodical.actions.add.label')}</Button>
                                </Group>
                            )} />
                    </Group>
                    </Group>
                    <Group gap="xs" wrap="nowrap">
                        <Group visibleFrom="sm" wrap="nowrap">
                            <SearchBox />
                            <AppSwitcher />
                            <SettingsDrawer />
                            <ProfileDropDown libraryId={library.id} />
                        </Group>
                        <Burger opened={drawerOpened} onClick={toggleDrawer} hiddenFrom="sm" />
                    </Group>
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
                    <NavLink to={`/libraries/${library.id}`} className={classes.drawerLink} onClick={closeDrawer}>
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
                    <NavLink to={`/libraries/${library.id}/authors`} className={classes.drawerLink} onClick={closeDrawer}>
                        <IconAuthors height="24px" />
                        <Space w="md" />
                        {t('header.authors')}
                    </NavLink >
                    <NavLink to={`/libraries/${library.id}/series`} className={classes.drawerLink} onClick={closeDrawer}>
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
                    <If condition={library?.links?.update}>
                        <NavLink to={`/libraries/${library.id}/edit`} className={classes.drawerLink} onClick={closeDrawer}>
                            <IconSettings height="24px" />
                            <Space w="md" />
                            {t('actions.manage')}
                        </NavLink >
                    </If>
                    <Divider my="sm" />
                    <LibrarySwitcher className={classes.drawerLink} onClick={closeDrawer}>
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
                        <SettingsDrawer />
                    </Group>

                    <Divider my="sm" />

                    <Group justify="center" grow pb="xl" px="md">
                        <ProfileDropDown libraryId={library.id} />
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
            update: PropTypes.string,
        })
    })
};

export default LibraryHeader;
