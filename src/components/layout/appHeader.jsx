import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import {
    Group,
    Divider,
    Box,
    Burger,
    Drawer,
    ScrollArea,
    rem,
    Space,
} from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';

// Local Imports
import classes from './appHeader.module.css';

import Logo from '../logo';
import ProfileDropDown from './profileDropDown';
import LibrarySwitcher from './librarySwitcher';
import { IconHome, IconLibrary, IconFont, IconTools } from '@/components/icons';
import ToolsMenu from './tools';
import AppSwitcher from './appSwitcher';
import SettingsDrawer from './settingsDrawer';
//----------------------------------------------

const AppHeader = () => {
    const { t } = useTranslation();
    const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

    return (
        <Box>
            <header className={classes.header}>
                <Group justify="space-between" h="100%" wrap="nowrap" gap="md">
                    <Group h="100%" gap={0} wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
                        <Logo home />
                        <LibrarySwitcher className={classes.brand}>
                            <NavLink to={`/`} className={classes.brand}>
                                {t('app')}
                            </NavLink >
                        </LibrarySwitcher>
                        <Group h="100%" gap={0} visibleFrom="sm" wrap="nowrap">
                            <Link to="https://fonts.nawishta.co.uk" className={classes.link}>
                                {t('header.fonts')}
                            </Link>
                            <ToolsMenu />
                        </Group>
                    </Group>
                    <Group gap="xs" wrap="nowrap">
                        <Group visibleFrom="sm" wrap="nowrap">
                            <AppSwitcher />
                            <SettingsDrawer />
                            <ProfileDropDown />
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
                title={<Group>
                    <Logo />
                    <Space w="md" />
                    {t('app')}
                </Group>}
                hiddenFrom="sm"
                zIndex={1000000}
            >
                <ScrollArea h={`calc(100vh - ${rem(80)})`} mx="-md">
                    <Divider my="sm" />

                    <Link to="/" className={classes.drawerLink}>
                        <IconHome height="24px" />
                        <Space w="md" />
                        {t('header.home')}
                    </Link>
                    <LibrarySwitcher >
                        <Group className={classes.drawerLink}>
                            <IconLibrary height="24px" />
                            {t('header.libraries')}
                        </Group>
                    </LibrarySwitcher>
                    <Link to="https://fonts.nawishta.co.uk" className={classes.drawerLink}>
                        <IconFont height="24px" />
                        <Space w="md" />
                        {t('header.fonts')}
                    </Link>
                    <Link to="https://tools.nawishta.co.uk" className={classes.drawerLink}>
                        <IconTools height="24px" />
                        <Space w="md" />
                        {t('header.tools')}
                    </Link>

                    <Divider my="sm" />

                    <Group my="sm" >
                        <AppSwitcher />
                        <SettingsDrawer />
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

export default AppHeader;
