import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui library import
import { Anchor, Box, Breadcrumbs, Divider, Flex, Group, Menu, rem, Skeleton, Spoiler, Stack, Text, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

// Local import
import If from '@/components/if';
import Img from '@/components/img';
import { Icon, IconChevronUp, IconTick } from './icons';
import classes from './pageHeader.module.css';
//----------------------------------
export const PageHeaderSkeleton = () => {
    return (<Flex
        mih={50}
        m="md"
        gap="md"
        justify="flex-start"
        align="flex-end"
        direction="row"
        wrap="wrap"
    >
        <Skeleton height={rem(96)} radius="md" />
        <Skeleton height={rem(45)} radius="md" />
        <span style={{ flex: '1' }} />
        <Skeleton height={rem(45)} width={rem(150)} radius="md" />
    </Flex>)
}

//----------------------------------
const BreadcrumbsMenu = ({ index, item }) => {
    const [opened, setOpened] = useState(false);
    return (<Menu key={item.key ?? `breadcrumb-${index}`} opened={opened} onChange={setOpened} transitionProps={{ transition: 'scale-y', duration: 150 }}>
        <Menu.Target>
            <Anchor underline="hover" c="dimmed">
                <Group wrap='nowrap' gap='xs'>
                    <If condition={item.icon}>
                        <Icon name={item.icon} height={16} />
                    </If>
                    <Text size='xs'>{item.title}</Text>
                    <IconChevronUp style={{
                        transform: opened ? "rotate(0)" : "rotate(180deg)",
                        transitionDuration: "250ms"
                    }} />
                </Group>
            </Anchor>
        </Menu.Target>
        <Menu.Dropdown>
            {item.items.map(v => (
                <Menu.Item key={item.key ?? `breadcrumb-${index}-${v.href}`}
                    component={Link} to={v.href}
                    disabled={v.selected}
                    leftSection={<Icon name={v.icon} l height={16} />}
                    rightSection={v.selected ? <IconTick height={16} /> : null}>
                    <Text size='xs'>{v.title}</Text>
                </Menu.Item>))}
        </Menu.Dropdown>
    </Menu>
    );
}
BreadcrumbsMenu.propTypes = {
    index: PropTypes.number,
    item: PropTypes.shape({
        key: PropTypes.string,
        title: PropTypes.string,
        icon: PropTypes.string,
        items: PropTypes.arrayOf(PropTypes.shape({
            title: PropTypes.string,
            href: PropTypes.string,
            icon: PropTypes.string,
        }))
    }),
}
//----------------------------------
const PageHeader = ({ title, subTitle, leftActions, details, imageLink, defaultIcon, breadcrumbs = [], actions = [], height = 77 }) => {
    const { t } = useTranslation();
    const isNarrow = useMediaQuery('(max-width: 48em)');

    // On narrow screens, collapse everything but the first and last steps into a
    // single "..." so the breadcrumb trail stays on one line instead of wrapping.
    const visibleBreadcrumbs = useMemo(() => {
        if (isNarrow && breadcrumbs.length > 2) {
            return [breadcrumbs[0], { key: 'breadcrumb-ellipsis', title: '...' }, breadcrumbs[breadcrumbs.length - 1]];
        }
        return breadcrumbs;
    }, [breadcrumbs, isNarrow]);

    const renderBreadcrumb = () => {
        return visibleBreadcrumbs.map((item, index) => {
            if (item.items) {
                return (<BreadcrumbsMenu key={item.key ?? `breadcrumb-${index}`} item={item} index={index} />);
            } else if (item.href) {
                return (
                    <Anchor component={Link} to={item.href} key={item.key ?? `breadcrumb-${index}`} underline="hover" c="dimmed" size='xs' style={{ minWidth: 0 }}>
                        <Group wrap='nowrap' gap='xs'>
                            <If condition={item.icon}>
                                <Icon name={item.icon} height={16} />
                            </If>
                            <Text size='xs' truncate="end">{item.title}</Text>
                        </Group>
                    </Anchor>
                );
            } else {
                return (
                    <Group wrap='nowrap' gap='xs' key={item.key ?? `breadcrumb-${index}`} underline="hover" c="dimmed" size='xs' style={{ minWidth: 0 }}>
                        <If condition={item.icon}>
                            <Icon name={item.icon} height={16} />
                        </If>
                        <Text size='xs' truncate="end">{item.title}</Text>
                    </Group>
                );
            }
        })
    }
    return (<div className={classes.band} style={height ? { minHeight: height } : undefined}>
        <Box visibleFrom="sm" className={classes.bgIcon}>
            <Icon name={defaultIcon} height={160} />
        </Box>
        <div className={classes.content}>
            <If condition={breadcrumbs && breadcrumbs.length > 0}>
                <Breadcrumbs separatorMargin="xs" className={classes.crumbs}>
                    {renderBreadcrumb()}
                </Breadcrumbs>
            </If>
            <Flex
                gap="sm"
                justify="flex-start"
                align="center"
                direction="row"
                wrap="wrap"
                style={{ position: 'relative', zIndex: 1 }}
            >
                <If condition={imageLink}>
                    <Box visibleFrom='sm'>
                        <Img
                            src={imageLink}
                            h={64}
                            w="auto"
                            radius="md"
                            alt={title}
                            fit="contain"
                        />
                    </Box>
                </If>
                <Stack justify="center">
                    <Group>
                        <If condition={title}>
                            <Title order={3} className={classes.title}>{title}</Title>
                        </If>
                        <If condition={subTitle}>
                            <Stack style={{ alignSelf: 'flex-end' }}>
                                <Title order={4}>{subTitle}</Title>
                            </Stack>
                        </If>
                        <If condition={leftActions}>
                            {leftActions}
                        </If>
                    </Group>
                </Stack>
                <span style={{ flex: '1' }} />
                <Stack>
                    <If condition={actions}>
                        <Group justify="flex-end">
                            {actions}
                        </Group>
                    </If>
                </Stack>
            </Flex>
            <If condition={details}>
                <Box style={{ position: 'relative', zIndex: 1 }}>
                    <Divider my="sm" />
                    <Flex
                        gap="sm"
                        justify="space-between"
                        align="center"
                        direction="row"
                        wrap="nowrap"
                    >
                        <Spoiler showLabel={t('actions.showMore')} hideLabel={t('actions.hide')} >
                            <Text c="dimmed">{details}</Text>
                        </Spoiler>
                    </Flex>
                </Box>
            </If>
        </div>
    </div>
    );
}

PageHeader.propTypes = {
    title: PropTypes.node,
    subTitle: PropTypes.node,
    details: PropTypes.node,
    leftActions: PropTypes.any,
    imageLink: PropTypes.string,
    defaultIcon: PropTypes.string,
    breadcrumbs: PropTypes.arrayOf(PropTypes.shape({
        title: PropTypes.string,
        href: PropTypes.string,
        icon: PropTypes.string,
    })),
    actions: PropTypes.any,
    height: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
}

export default PageHeader;
