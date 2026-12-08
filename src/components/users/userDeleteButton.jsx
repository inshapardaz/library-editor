import PropTypes from 'prop-types';

// Local imports
import { useRemoveLibraryUserMutation } from '@/store/slices/accounts.api';
import DeleteButton from "@/components/deleteButton";
//---------------------------------

const UserDeleteButton = ({ user, t, onDeleted }) => {

    const [removeLibraryUser, { isLoading: isDeleting }] = useRemoveLibraryUserMutation();

    return (<DeleteButton
        title={t("user.actions.remove.title")}
        message={t("user.actions.remove.message", { name: user.name })}
        tooltip={t('user.actions.remove.label')}
        successMessage={t("user.actions.remove.success", { name: user.name })}
        errorMessage={t("user.actions.remove.error", { name: user.name })}
        isDeleting={isDeleting}
        onDelete={() => { return removeLibraryUser({ user }).unwrap() }}
        onDeleted={onDeleted}
        type="actionIcon"
        variant="transparent" color="accent" size="sm"
    />)
}

UserDeleteButton.propTypes = {
    t: PropTypes.any,
    onDeleted: PropTypes.func,
    user: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        links: PropTypes.shape({
            delete: PropTypes.string,
        })
    })
};

export default UserDeleteButton;
