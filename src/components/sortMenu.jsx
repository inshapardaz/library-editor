import PropTypes from 'prop-types';
import { useState } from 'react';

// Ui Library Imports
import { ActionIcon, Button, Menu, Tooltip } from '@mantine/core';

// Local imports
import { IconSort, IconChevronUp } from "@/components/icons";
//-----------------------------------------

const SortMenu = ({ options = [], value = "name", onChange = () => { }, iconOnly = false }) => {
    const [opened, setOpened] = useState(false);

    const comboOptions = options.map(o => <Menu.Item
        key={o.value}
        selected={value === o.value}
        leftSection={o.icon}
        onClick={() => onChange(o.value)}    >
        {o.label}
    </Menu.Item>);

    const selectedOption = options.find(o => o.value === value) ?? options[0];
    const target = iconOnly ? (
        <Tooltip label={selectedOption?.label}>
            <ActionIcon variant='default' size='lg'>
                {selectedOption?.icon ?? <IconSort />}
            </ActionIcon>
        </Tooltip>
    ) : (
        <Button variant='default' leftSection={<IconSort />} rightSection={<IconChevronUp style={{
            transform: opened ? "rotate(0)" : "rotate(180deg)",
            transitionDuration: "250ms"
        }}
        />}>
            {selectedOption?.label}
        </Button>
    );

    return (<Menu shadow="md" width={200} opened={opened} onChange={setOpened} transitionProps={{ transition: 'scale-y', duration: 150 }}>
        <Menu.Target>
            {target}
        </Menu.Target>
        <Menu.Dropdown>
            {comboOptions}
        </Menu.Dropdown>
    </Menu>);
}

SortMenu.propTypes = {
    options: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
        icon: PropTypes.node
    })),
    value: PropTypes.string,
    onChange: PropTypes.func,
    iconOnly: PropTypes.bool
};

export default SortMenu;