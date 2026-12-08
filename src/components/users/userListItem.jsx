import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Avatar, Badge, Divider, Group, Stack, Text } from '@mantine/core';

// local imports
import { IconUser, IconEdit } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import RoleBadge from './roleBadge';
import UserDeleteButton from './userDeleteButton';
import ResendInvitationButton from './resendInvitationButton';
//-------------------------------------

const UserListItem = ({ libraryId, user }) => {
    const { t } = useTranslation();

    const icon = <IconUser height={20} style={{ color: 'var(--ink-soft)' }} />;
    return (<>
        <Group wrap="nowrap">
            <Avatar radius="xl">{icon}</Avatar>
            <Stack gap={4} style={{ flex: 1 }}>
                <Group gap="xs">
                    <Text truncate="end" fw={500}>{user.name}</Text>
                    <RoleBadge role={user.role} size="sm" />
                    <If condition={!user.isVerified}>
                        <Badge color="yellow" variant="light" size="sm">{t('user.status.pending')}</Badge>
                    </If>
                </Group>
                <Text size="sm" c="dimmed" truncate="end">{user.email}</Text>
                <Group mt={4}>
                    <If condition={user.links.update_user} >
                        <IconText
                            icon={<IconEdit height={16} style={{ color: 'var(--ink-soft)' }} />}
                            tooltip={t('actions.edit')}
                            link={`/libraries/${libraryId}/users/${user.id}/edit`}
                        />
                    </If>
                    <If condition={!user.isVerified}>
                        <Divider orientation='vertical' />
                        <ResendInvitationButton t={t} user={user} />
                    </If>
                    <If condition={user.links.delete} >
                        <Divider orientation='vertical' />
                        <UserDeleteButton t={t} user={user} />
                    </If>
                </Group>
            </Stack>
        </Group>
        <Divider />
    </>
    )
}

UserListItem.propTypes = {
    libraryId: PropTypes.string,
    user: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        email: PropTypes.string,
        role: PropTypes.string,
        isVerified: PropTypes.bool,
        links: PropTypes.shape({
            update_user: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default UserListItem;
