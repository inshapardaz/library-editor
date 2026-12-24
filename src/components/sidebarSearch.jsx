import PropTypes from 'prop-types';
import { useState } from 'react';

// Ui Library Imports
import { CloseButton, TextInput } from '@mantine/core';
import { getHotkeyHandler } from '@mantine/hooks';

// Local imports
import { IconSearch } from '@/components/icons';
//----------------------------------------------

// The search box shared by every list-view sidebar: a free-text field that fires onSearch on
// Enter, with a close button to clear it once there's something to clear.
const SidebarSearch = ({ query, onSearch, placeholder, className }) => {
    const [value, setValue] = useState(query || '');

    const onSubmit = () => onSearch(value);

    return (<TextInput
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={e => setValue(e.target.value)}
        leftSection={<IconSearch height={16} />}
        rightSection={value ? <CloseButton onClick={() => { setValue(''); onSearch(''); }} /> : null}
        onKeyDown={getHotkeyHandler([['Enter', onSubmit]])}
    />);
}

SidebarSearch.propTypes = {
    query: PropTypes.string,
    onSearch: PropTypes.func,
    placeholder: PropTypes.string,
    className: PropTypes.string,
};

export default SidebarSearch;
