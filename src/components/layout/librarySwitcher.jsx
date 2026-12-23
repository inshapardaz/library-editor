import { useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

// Ui Library imports
import {
    Text,
    Button,
    UnstyledButton,
    Group,
    Collapse,
    Center,
    Anchor,
    SimpleGrid,
    Divider,
    Popover,
    Space
}
    from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

// Local Imports
import { useGetLibrariesQuery } from '@/store/slices/libraries.api'
import classes from './librarySwitcher.module.css';
import headerClasses from './appHeader.module.css';
import If from '@/components/if';
import {
    IconRefreshAlert,
    IconLibrary,
    IconChevronDown,
    IconSettings,
} from '../icons';
//------------------------------------

const LibrarySwitcher = ({ className, library, onClick = () => { }, children }) => {
    const { t } = useTranslation();
    const [opened, setOpened] = useState(false);
    const [linksOpened, { toggle: toggleLinks, close: closeLinks }] = useDisclosure(false);
    const { data: libraries, isFetching, isError: errorLoadingLibraries, refetch: refetchLibraries } = useGetLibrariesQuery({})

    const closeAll = () => {
        onClick();
        setOpened(false);
        closeLinks();
    };

    if (errorLoadingLibraries) {
        return <Button onClick={refetchLibraries}
            leftSection={<IconRefreshAlert style={{ color: 'var(--mantine-color-red-9)' }} />}
        />
    }

    const links = libraries ? libraries.data.map((item) => (
        <UnstyledButton key={item.id} className={classes.item} onClick={closeAll}
            component={Link} to={`/libraries/${item.id}`}>
            <IconLibrary height={16} />
            <Text size="sm" fw={500} truncate>
                {item.name}
            </Text>
        </UnstyledButton>
    )) : [];

    return (
        <>
            <Popover width={600} position="bottom" radius="md" shadow="md" mx="md" disabled={isFetching} withinPortal
                visibleFrom="sm" opened={opened} onChange={setOpened}>
                <Popover.Target>
                    <Center className={className} onClick={() => setOpened((o) => !o)}>
                        {children}
                        <Space w="xs" />
                        <IconChevronDown
                            size={14}
                            style={{
                                transform: opened ? 'rotate(180deg)' : 'rotate(0)',
                                transitionDuration: '250ms'
                            }}
                        />
                    </Center>
                </Popover.Target>

                <Popover.Dropdown style={{ overflow: 'hidden' }}>
                    <Group justify="space-between">
                        <Text visibleFrom="lg" fw={700} fz="16px" component={Link} to={`/libraries/${library?.id}`} onClick={closeAll} className={classes.title}>
                            {library?.name}
                        </Text>
                        <Anchor size="xs" component={Link} to={'/libraries'} onClick={closeAll} c="dimmed" style={{ lineHeight: 1 }}>
                            {t('libraries.viewAll')}
                        </Anchor>
                    </Group>
                    <Divider my="sm" />
                    <SimpleGrid cols={2} mt="md">
                        {links}
                    </SimpleGrid>
                    <If condition={library?.links?.update}>
                        <div className={headerClasses.dropdownFooter}>
                            <Group justify="flex-end">
                                <Button component={Link} to={`/libraries/${library?.id}/edit`} onClick={closeAll} variant="default" leftSection={<IconSettings />}>
                                    {t('library.actions.edit.title', { title: library?.name })}
                                </Button>
                            </Group>
                        </div>
                    </If>
                </Popover.Dropdown>
            </Popover>
            <UnstyledButton className={classes.link} onClick={toggleLinks} hiddenFrom="sm">
                {children}
            </UnstyledButton>
            <Collapse in={linksOpened} hiddenFrom="sm">{links}</Collapse>
        </>);
}

LibrarySwitcher.propTypes = {
    className: PropTypes.string,
    library: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.string,
        })
    }),
    onClick: PropTypes.func,
    children: PropTypes.any,
};

export default LibrarySwitcher;
