import PropTypes from 'prop-types';

// Ui Library Imports
import { ActionIcon, Button, Menu, Text, Tooltip } from '@mantine/core';
import { modals } from '@mantine/modals';

// Local imports
import IconText from '@/components/iconText';
import { IconDelete } from '@/components/icons';
import { error, success } from '@/utils/notifications';
//---------------------------------
const DeleteButton = ({ title, message, tooltip, icon, label, successMessage, errorMessage, type = "icon", isDeleting, onDelete = () => { }, onDeleted = () => { }, ...props }) => {
    const buttonLabel = label ?? title;

    const openDeleteModal = () =>
        modals.openConfirmModal({
            title: title,
            centered: true,
            children: (
                <Text size="sm">
                    {message}
                </Text>
            ),
            confirmProps: { color: 'red', loading: isDeleting },
            cancelProps: { loading: isDeleting },
            onConfirm: () => {
                return onDelete()
                    .then(() => onDeleted())
                    .then(() => {
                        success({ message: successMessage })
                    })
                    .catch((e) => {
                        console.error(e)
                        error({ message: errorMessage })
                    });
            },
        });

    if (type == "icon") {
        return (
            <IconText
                tooltip={tooltip}
                onClick={openDeleteModal}
                icon={icon || <IconDelete height={16} style={{ color: 'var(--ink-soft)' }} />} />)
    } else if (type == "actionIcon") {
        return (
            <Tooltip label={tooltip}>
                <ActionIcon {...props}
                    onClick={openDeleteModal}>
                    {icon || <IconDelete height={16} style={{ color: 'var(--ink-soft)' }} />}
                </ActionIcon>
            </Tooltip>)
    } else if (type == "menuItem") {
        return (
            <Menu.Item {...props}
                color="red"
                onClick={openDeleteModal}
                leftSection={icon || <IconDelete height={16} />}>
                {buttonLabel}
            </Menu.Item>)
    } else if (!buttonLabel) {
        return (
            <Tooltip label={tooltip}>
                <Button {...props} onClick={openDeleteModal}>
                    {icon || <IconDelete height={16} />}
                </Button>
            </Tooltip>)
    } else {
        return (
            <Button {...props}
                onClick={openDeleteModal}
                leftSection={icon || <IconDelete height={16} />}>
                {buttonLabel}
            </Button >)
    }
}

DeleteButton.propTypes = {
    type: PropTypes.string,
    title: PropTypes.string,
    message: PropTypes.string,
    tooltip: PropTypes.string,
    icon: PropTypes.any,
    label: PropTypes.string,
    successMessage: PropTypes.string,
    errorMessage: PropTypes.string,
    isDeleting: PropTypes.bool,
    onDelete: PropTypes.func,
    onDeleted: PropTypes.func,
};

export default DeleteButton;
