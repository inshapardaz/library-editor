import PropTypes from 'prop-types';

// UI Library Imports
import { YearPickerInput } from '@mantine/dates';
//------------------------------------

// Adapts a plain year number (e.g. 2023) to/from the YearPickerInput's Date value,
// so callers keep storing/reading just the year, with the ability to clear it.
const YearInput = ({ defaultValue = null, onChange = () => { }, ...props }) => (
    <YearPickerInput
        {...props}
        clearable
        defaultValue={defaultValue ? new Date(defaultValue, 0, 1) : null}
        onChange={(date) => onChange(date ? date.getFullYear() : null)}
    />
);

YearInput.propTypes = {
    defaultValue: PropTypes.number,
    onChange: PropTypes.func,
};

export default YearInput;
