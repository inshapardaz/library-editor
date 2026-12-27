import PropTypes from 'prop-types';

// 3rd party libraries
import { MultiSelect } from '@mantine/core';
// -------------------------------------------------

const PublishOutputSelect = ({ t, value, label, placeholder, disabled, onChange, ...props }) => {

    const publishOptions = [
        { value: 'application/msword', label: t('book.actions.publish.publishTypes.Word') },
        { value: 'application/epub+zip', label: t('book.actions.publish.publishTypes.Epub') },
        { value: 'text/plain', label: t('book.actions.publish.publishTypes.Text') },
        { value: 'text/markdown', label: t('book.actions.publish.publishTypes.Markdown') },
    ];

    return (
        <MultiSelect {...props}
            label={label}
            placeholder={placeholder}
            disabled={disabled}
            data={publishOptions}
            value={value}
            onChange={onChange} />
    );
};

PublishOutputSelect.propTypes = {
    t: PropTypes.any,
    value: PropTypes.arrayOf(PropTypes.string),
    label: PropTypes.any,
    placeholder: PropTypes.string,
    disabled: PropTypes.bool,
    onChange: PropTypes.func
};


export default PublishOutputSelect;
