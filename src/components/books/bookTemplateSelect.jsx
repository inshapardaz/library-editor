import PropTypes from 'prop-types';
import { useMemo } from 'react';

// Ui Library Import
import { Select } from "@mantine/core";

// Local imports
import { useGetBookTemplatesQuery } from '@/store/slices/bookTemplates.api';
//------------------------------------

const BookTemplateSelect = ({ libraryId, value, onChange, label, placeholder, disabled, ...props }) => {
    const { data: templates, isFetching } = useGetBookTemplatesQuery({ libraryId });

    const data = useMemo(() => (templates ?? []).map((template) => ({
        value: `${template.id}`,
        label: template.name,
    })), [templates]);

    return (
        <Select {...props}
            label={label}
            placeholder={placeholder}
            disabled={disabled || isFetching}
            clearable
            data={data}
            value={value != null ? `${value}` : null}
            onChange={(val) => onChange(val ? Number(val) : null)} />
    );
}

BookTemplateSelect.propTypes = {
    libraryId: PropTypes.any,
    value: PropTypes.number,
    onChange: PropTypes.func,
    label: PropTypes.any,
    placeholder: PropTypes.any,
    disabled: PropTypes.bool,
};

export default BookTemplateSelect;
