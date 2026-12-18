import PropTypes from 'prop-types';

// 3rd party libraries
import { Combobox, Group, Input, InputBase, useCombobox } from '@mantine/core';

// Local Imports
import { BookStatus } from '@/models';
import { IconAvailableForTyping, IconBeingTyped, IconReadyForProofRead, IconProofRead, IconPublished, IconTick } from '@/components/icons';
// -------------------------------------------------

const StatusIcon = {
    AvailableForTyping: <IconAvailableForTyping />,
    BeingTyped: <IconBeingTyped />,
    ReadyForProofRead: <IconReadyForProofRead />,
    ProofRead: <IconProofRead />,
    Published: <IconPublished />,
}

const PublishStatusSelect = ({ t, defaultValue, placeholder, disabled, onChange, ...props }) => {

    const statuses = [
        { value: BookStatus.AvailableForTyping, label: t('bookStatus.AvailableForTyping') },
        { value: BookStatus.BeingTyped, label: t('bookStatus.BeingTyped') },
        { value: BookStatus.ReadyForProofRead, label: t('bookStatus.ReadyForProofRead') },
        { value: BookStatus.ProofRead, label: t('bookStatus.ProofRead') },
        { value: BookStatus.Published, label: t('bookStatus.Published') },
    ];

    const combobox = useCombobox({
        onDropdownClose: () => combobox.resetSelectedOption(),
        onDropdownOpen: (eventSource) => {
            if (eventSource === 'keyboard') {
                combobox.selectActiveOption();
            } else {
                combobox.updateSelectedOptionIndex('active');
            }
        },
    });

    const options = statuses.map((item) => (
        <Combobox.Option value={item.value} key={item.value} active={item.value === defaultValue}>
            <Group gap="xs" flex="1">
                {StatusIcon[item.value]}
                <span>{item.label}</span>
                {item.value === defaultValue && <IconTick size={12} style={{ marginInlineStart: 'auto' }} />}
            </Group>
        </Combobox.Option>
    ));

    return (
        <Combobox {...props}
            disabled={disabled}
            store={combobox}
            withinPortal={true}
            onOptionSubmit={(val) => {
                onChange && onChange(val);
                combobox.updateSelectedOptionIndex('active');
                combobox.closeDropdown();
            }}
        >
            <Combobox.Target targetType="button">
                <InputBase
                    disabled={disabled}
                    component="button"
                    type="button"
                    pointer
                    rightSection={<Combobox.Chevron />}
                    rightSectionPointerEvents="none"
                    onClick={() => combobox.toggleDropdown()}
                >
                    {defaultValue
                        ? <Group gap="xs">{StatusIcon[defaultValue]}<span>{statuses.find(x => x.value == defaultValue)?.label}</span></Group>
                        : <Input.Placeholder>{placeholder}</Input.Placeholder>}
                </InputBase>
            </Combobox.Target>

            <Combobox.Dropdown>
                <Combobox.Options>{options}</Combobox.Options>
            </Combobox.Dropdown>
        </Combobox>
    );
};

PublishStatusSelect.propTypes = {
    t: PropTypes.any,
    defaultValue: PropTypes.string,
    placeholder: PropTypes.string,
    disabled: PropTypes.bool,
    onChange: PropTypes.func
};


export default PublishStatusSelect;
