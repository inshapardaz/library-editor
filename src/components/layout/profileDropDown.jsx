import PropTypes from 'prop-types';
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

// Ui Library Imports
import cx from 'clsx';
import { Avatar, Button, Group, Menu, Text, UnstyledButton } from "@mantine/core";
import { modals } from '@mantine/modals';

// Local Imports
import classes from './profile.module.css';
import { Icon, IconLogout, IconSettings, IconChangePassword, IconChevronDown } from "../icons";
import IconNames from '@/components/iconNames';
import If from '@/components/if';
import { MAIN_SITE } from '@/config';
import { accountUrl } from '@/utils/returnUrl';
import { isSuperAdmin } from '@/store/slices/authSlice';
//-----------------------------------

const ProfileDropDown = ({ libraryId }) => {
    const { t } = useTranslation();
    const user = useSelector(state => state.auth.user)
    const isSuperAdminUser = useSelector(isSuperAdmin);
    const [userMenuOpened, setUserMenuOpened] = useState(false);

    const logoutClicked = () => modals.openConfirmModal({
        title: t('logout.title'),
        children: (
            <Text size="sm">
                {t('logout.confirmation')}
            </Text>
        ),
        labels: { confirm: t('actions.yes'), cancel: t('actions.no') },
        onConfirm: () => {
            window.location.href = accountUrl('/account/logout')
        },
    });

    if (user) {
        return (<Menu
            width={260}
            position="bottom-end"
            transitionProps={{ transition: 'pop-top-right' }}
            onClose={() => setUserMenuOpened(false)}
            onOpen={() => setUserMenuOpened(true)}
            withinPortal
        >
            <Menu.Target>
                <UnstyledButton
                    className={cx(classes.user, { [classes.userActive]: userMenuOpened })}
                >
                    <Group gap={7} wrap="nowrap">
                        <Avatar src={user?.links?.image} alt={user?.name} radius="xl" size={24} />
                        <Text fw={500} size="sm" lh={1} mr={3}>
                            {user?.name}
                        </Text>
                        <IconChevronDown
                            size={16}
                            stroke={1.5}
                            style={{
                                transform: !userMenuOpened ? "rotate(0)" : "rotate(180deg)",
                                transitionDuration: "250ms"
                            }}
                        />
                    </Group>
                </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
                <If condition={isSuperAdminUser && libraryId}>
                    <Menu.Item
                        leftSection={
                            <Icon name={IconNames.FileWord} height={16} />
                        }
                        component={Link}
                        to={`/libraries/${libraryId}/templates`}
                    >
                        {t('header.bookTemplates')}
                    </Menu.Item>
                    <Menu.Divider />
                </If>
                <Menu.Item
                    leftSection={
                        <IconSettings size={16} stroke={1.5} />
                    }
                >
                    {t('profile.title')}
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item
                    leftSection={
                        <IconChangePassword size={16} stroke={1.5} />
                    }
                    component={Link}
                    to={accountUrl('/account/change-password')}
                >
                    {t('changePassword.title')}
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item onClick={logoutClicked}
                    leftSection={
                        <IconLogout size={16} stroke={1.5} />
                    }
                >
                    {t('logout.title')}
                </Menu.Item>
            </Menu.Dropdown>
        </Menu>)
    }
    return (<>
        <Button variant="default"
            component={Link}
            to={accountUrl('/account/login')}>
            {t('login.title')}</Button>
        <Button
            component={Link}
            to={`${MAIN_SITE}/account/register`}>
            {t('register.title')}
        </Button></>)
};

ProfileDropDown.propTypes = {
    libraryId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default ProfileDropDown;
