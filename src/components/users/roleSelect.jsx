import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Import
import { Select } from "@mantine/core";
//-----------------------------------------

const RoleSelect = ({ ...props }) => {
    const { t } = useTranslation();

    const data = [
        { value: 'libraryAdmin', label: t('user.role.libraryAdmin') },
        { value: 'writer', label: t('user.role.writer') },
        { value: 'reader', label: t('user.role.reader') },
    ];

    return (<Select
        data={data}
        allowDeselect={false}
        {...props}
    />)
}

RoleSelect.propTypes = {
    value: PropTypes.string,
    onChange: PropTypes.func,
}

export default RoleSelect;
