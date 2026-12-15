import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// ui library imports
import {
    Popover,
    Group,
    UnstyledButton,
    Anchor,
    Text,
    ThemeIcon,
    SimpleGrid,
    Collapse,
    Button,
    NavLink,
    Badge,
    Space,
    Stack,
} from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';

// Local imports
import classes from './appHeader.module.css';

import { useGetCategoriesQuery } from '@/store/slices/categories.api';
import { IconCategory, IconChevronDown, IconRefreshAlert } from '@/components/icons';
import If from '@/components/if'

//----------------------------------------------

const CategoriesMenu = ({ library, title, icon, className, target, allLabel, extraLink, countFunc = () => null, onClick = () => { } }) => {
    const { t } = useTranslation();
    const [opened, { open: openPopover, close: closePopover, toggle: togglePopover }] = useDisclosure(false);
    const [linksOpened, { toggle: toggleLinks }] = useDisclosure(false);
    const { data: categories, isFetching, error }
        = useGetCategoriesQuery({ libraryId: library.id }, { skip: library == null });

    const categoryItems = categories?.data?.map ? categories.data.filter(i => countFunc(i) > 0).map((item) => (
        <UnstyledButton
            key={item.id}
            component={Link}
            to={`/libraries/${library.id}/${target}?category=${item.id}`}
            className={classes.categoryItem}
            onClick={onClick}
        >
            <Group gap="xs" wrap="nowrap" style={{ overflow: 'hidden' }}>
                <IconCategory height={16} />
                <Text size="sm" fw={500} truncate>
                    {item.name}
                </Text>
            </Group>
            <Badge size="sm" color="accent" circle className={classes.categoryItemIcon}>
                {countFunc(item)}
            </Badge>
        </UnstyledButton>
    )) : [];

    const categoriesList = categories?.data?.map ? categories.data.filter(i => countFunc(i) > 0).map((item) => (
        <NavLink
            key={item.id}
            className={classes.subLink}
            style={{ '--nl-hover': 'transparent' }}
            component={Link}
            to={`/libraries/${library.id}/${target}?category=${item.id}`}
            label={item.name}
            onClick={onClick}
            rightSection={
                <Badge size="xs" color="accent" circle>
                    {countFunc(item)}
                </Badge>
            }
            leftSection={<ThemeIcon size={34} variant="default" radius="md">
                <IconCategory height={22} />
            </ThemeIcon>}
        />
    )) : [];

    if (!library) return null;

    const emptyPlaceholder = (
        <Stack align="center" gap={4} py="md">
            <ThemeIcon size={40} radius="xl" variant="light" color="gray">
                <IconCategory height={20} />
            </ThemeIcon>
            <Text c="dimmed" size="sm">{t('categories.empty.title')}</Text>
        </Stack>
    );

    return (
        <>
            <Popover width={480} position="bottom-start" radius="md" shadow="md" disabled={isFetching} withinPortal visibleFrom="sm"
                className={className} opened={opened} onChange={(value) => (value ? openPopover() : closePopover())}>
                <Popover.Target>
                    <UnstyledButton className={classes.link} onClick={togglePopover} aria-expanded={opened}>
                        {title}
                        <IconChevronDown height={14} />
                    </UnstyledButton >
                </Popover.Target>

                <Popover.Dropdown onClick={closePopover}>
                    <If condition={error}>
                        <>
                            <Text c="dimmed">{t('categories.errors.loading.subTitle')}</Text>
                            <Button rightSection={<IconRefreshAlert />}>{t('actions.retry')}</Button>
                        </>
                    </If>
                    <If condition={!error}>
                        <>
                            <Group justify="space-between" mb="sm">
                                <Text fw={600}>{t('header.categories')}</Text>
                                <Anchor component={Link} to={`/libraries/${library.id}/${target}`} size="sm" onClick={onClick}>
                                    {allLabel}
                                </Anchor>
                            </Group>

                            <If condition={categoryItems.length > 0} elseChildren={
                                emptyPlaceholder
                            }>
                                <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs">
                                    {categoryItems}
                                </SimpleGrid>
                            </If>
                            <If condition={extraLink}>
                                <div className={classes.dropdownFooter}>
                                    <Group justify="space-between">
                                        {extraLink}
                                    </Group>
                                </div>
                            </If>
                        </>
                    </If>
                </Popover.Dropdown>
            </Popover>
            <UnstyledButton className={classes.link} onClick={toggleLinks} hiddenFrom="sm" px="md">
                <>
                    {icon}
                    <Space w="md" />
                    <Text>
                        {title}
                    </Text>
                    <span style={{ width: '100%' }} />
                    <IconChevronDown
                        size={16}
                    />
                </>
            </UnstyledButton>
            <Collapse in={linksOpened} hiddenFrom="sm">
                <NavLink
                    key={`all-${target}`}
                    className={classes.subLink}
                    style={{ '--nl-hover': 'transparent' }}
                    component={Link}
                    to={`/libraries/${library.id}/${target}`}
                    label={allLabel}
                    onClick={onClick}
                    leftSection={<ThemeIcon size={34} variant="default" radius="md">
                        <IconCategory height={22} />
                    </ThemeIcon>}
                />
                <If condition={categoriesList && categoriesList.length > 0}
                    elseChildren={emptyPlaceholder}>
                    {categoriesList}
                </If>
            </Collapse>
        </>)
}

CategoriesMenu.propTypes = {
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string
    }),
    className: PropTypes.any,
    target: PropTypes.string,
    allLabel: PropTypes.string,
    extraLink: PropTypes.any,
    title: PropTypes.string,
    icon: PropTypes.node,
    countFunc: PropTypes.func,
    onClick: PropTypes.func
};


export default CategoriesMenu;
