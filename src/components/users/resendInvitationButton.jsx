import PropTypes from 'prop-types';

// Ui Library Imports
import { Tooltip, ActionIcon } from '@mantine/core';

// Local imports
import { useResendInvitationMutation } from '@/store/slices/accounts.api';
import { IconMailForward } from '@/components/icons';
import { error, success } from '@/utils/notifications';
//---------------------------------

const ResendInvitationButton = ({ user, t, ...props }) => {
    const [resendInvitation, { isLoading }] = useResendInvitationMutation();

    const onClick = () => {
        resendInvitation({ email: user.email })
            .unwrap()
            .then(() => success({ message: t('user.actions.resendInvite.success', { email: user.email }) }))
            .catch((e) => {
                console.error(e);
                error({ message: t('user.actions.resendInvite.error', { email: user.email }) });
            });
    };

    return (<Tooltip label={t('user.actions.resendInvite.label')}>
        <ActionIcon variant="transparent" color="accent" size="sm" loading={isLoading} onClick={onClick} {...props}>
            <IconMailForward height={16} style={{ color: 'var(--ink-soft)' }} />
        </ActionIcon>
    </Tooltip>)
}

ResendInvitationButton.propTypes = {
    t: PropTypes.any,
    user: PropTypes.shape({
        email: PropTypes.string,
    })
};

export default ResendInvitationButton;
