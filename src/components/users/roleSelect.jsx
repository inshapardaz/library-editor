import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Import
import { Select } from "@mantine/core";
//-----------------------------------------

const RoleSelect = ({ ...props }) => {
    const { t } = useTranslation();

    const data = [
        { value: 'LibraryAdmin', label: t('user.role.libraryAdmin') },
        { value: 'Writer', label: t('user.role.writer') },
        { value: 'Reader', label: t('user.role.reader') },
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
