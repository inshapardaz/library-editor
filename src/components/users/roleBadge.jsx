import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Import
import { Badge } from "@mantine/core";
//-----------------------------------------

const roleColors = {
    Admin: 'red',
    LibraryAdmin: 'accent',
    Writer: 'blue',
    Reader: 'gray',
};

const RoleBadge = ({ role, ...props }) => {
    const { t } = useTranslation();

    if (!role) return null;

    return (<Badge color={roleColors[role] || 'gray'} variant="light" {...props}>
        {t(`user.role.${role.charAt(0).toLowerCase()}${role.slice(1)}`)}
    </Badge>)
}

RoleBadge.propTypes = {
    role: PropTypes.string,
}

export default RoleBadge;
