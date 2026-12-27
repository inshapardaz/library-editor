import PropTypes from 'prop-types';
import { cloneElement } from 'react';

// Ui Library Imports
import { ActionIcon, Group, Menu, useDirection } from '@mantine/core';

// Local Imports
import { IconChevronDown } from '@/components/icons';
import classes from './splitButton.module.css';
//------------------------------------------------------

// A primary action button with a chevron-triggered dropdown of secondary options, after
// ui.mantine.dev's "Split button" (https://ui.mantine.dev/component/split-button/). The
// dropdown's side is picked from the current reading direction rather than left to Mantine's
// own mirroring, since that doesn't always flip "bottom-end" the way a split button needs.
const SplitButton = ({ button, options, fullWidth = false, size = 36, color, variant = 'filled' }) => {
    const { dir } = useDirection();
    const menuPosition = dir === 'rtl' ? 'bottom-start' : 'bottom-end';

    const primaryButton = cloneElement(button, {
        className: [button.props.className, classes.button].filter(Boolean).join(' '),
        style: fullWidth ? { ...button.props.style, flex: 1 } : button.props.style,
    });

    return (
        <Group wrap="nowrap" gap={0} style={fullWidth ? { width: '100%' } : undefined}>
            {primaryButton}
            <Menu transitionProps={{ transition: 'pop' }} position={menuPosition} withinPortal>
                <Menu.Target>
                    <ActionIcon variant={variant} color={color} size={size} className={classes.menuControl} aria-label="More options">
                        <IconChevronDown height={16} />
                    </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                    {options.map((option) => (
                        <Menu.Item key={option.key} leftSection={option.icon} disabled={option.disabled} onClick={option.onClick}>
                            {option.label}
                        </Menu.Item>
                    ))}
                </Menu.Dropdown>
            </Menu>
        </Group>
    );
};

SplitButton.propTypes = {
    button: PropTypes.node,
    fullWidth: PropTypes.bool,
    size: PropTypes.number,
    color: PropTypes.string,
    variant: PropTypes.string,
    options: PropTypes.arrayOf(PropTypes.shape({
        key: PropTypes.string,
        label: PropTypes.node,
        icon: PropTypes.node,
        disabled: PropTypes.bool,
        onClick: PropTypes.func,
    })),
};

export default SplitButton;
