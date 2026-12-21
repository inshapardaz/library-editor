import PropTypes from 'prop-types';
import { useContext, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

// UI Library Imports
import { Box, Button, Card, Container, Grid, Group, LoadingOverlay, rem, Skeleton, TextInput } from "@mantine/core";
import { useForm, isNotEmpty, isEmail } from '@mantine/form';

// Local imports
import { LibraryContext } from '@/contexts'
import {
    useGetLibraryUserQuery,
    useInviteLibraryUserMutation,
    useUpdateLibraryUserMutation,
}
    from '@/store/slices/accounts.api';

import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames';
import Error from '@/components/error';
import RoleSelect from '@/components/users/roleSelect';
import { error, success } from '@/utils/notifications';
//---------------------------------

const PageLoading = () => {
    const PRIMARY_COL_HEIGHT = rem(300);
    return (<Container fluid mt="sm">
        <Grid mih={50}>
            <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
                <Skeleton height={PRIMARY_COL_HEIGHT} radius="md" />
            </Grid.Col>
        </Grid>
    </Container>);
}
//---------------------------------

const InviteUserForm = ({ onSubmit, onCancel }) => {
    const { t } = useTranslation();
    const form = useForm({
        mode: 'uncontrolled',
        validateInputOnBlur: true,
        initialValues: {
            name: '',
            email: '',
            role: 'reader',
        },

        validate: {
            name: isNotEmpty(t("user.name.required")),
            email: (value) => isNotEmpty(t('user.email.required'))(value) && isEmail(t("user.email.invalid"))(value),
        },
    });

    return (
        <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
            <TextInput key={form.key('name')}
                label={t("user.name.label")}
                placeholder={t("user.name.placeholder")}
                {...form.getInputProps('name')}
            />

            <TextInput mt="sm" key={form.key('email')} dir="ltr"
                label={t("user.email.label")}
                placeholder={t("user.email.placeholder")}
                {...form.getInputProps('email')}
            />

            <RoleSelect mt="sm" key={form.key('role')}
                label={t("user.role.label")}
                placeholder={t("user.role.placeholder")}
                {...form.getInputProps('role')}
            />

            <Group justify="flex-end" mt="md">
                <Button type="submit">{t('actions.save')}</Button>
                <Button variant='light' onClick={onCancel}>{t('actions.cancel')}</Button>
            </Group>
        </form>
    );
}

InviteUserForm.propTypes = {
    onSubmit: PropTypes.func,
    onCancel: PropTypes.func,
};

//---------------------------------

const EditUserRoleForm = ({ user, onSubmit, onCancel }) => {
    const { t } = useTranslation();
    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            role: user.role,
        },
    });

    return (
        <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
            <TextInput
                label={t("user.name.label")}
                value={user.name}
                disabled
            />

            <TextInput mt="sm" dir="ltr"
                label={t("user.email.label")}
                value={user.email}
                disabled
            />

            <RoleSelect mt="sm" key={form.key('role')}
                label={t("user.role.label")}
                placeholder={t("user.role.placeholder")}
                {...form.getInputProps('role')}
            />

            <Group justify="flex-end" mt="md">
                <Button type="submit">{t('actions.save')}</Button>
                <Button variant='light' onClick={onCancel}>{t('actions.cancel')}</Button>
            </Group>
        </form>
    );
}

EditUserRoleForm.propTypes = {
    onSubmit: PropTypes.func,
    onCancel: PropTypes.func,
    user: PropTypes.shape({
        name: PropTypes.string,
        email: PropTypes.string,
        role: PropTypes.string,
    })
};

//---------------------------------

const EditUserPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { libraryId, userId } = useParams();
    const { library } = useContext(LibraryContext);
    const isEditing = useMemo(() => userId != null, [userId]);
    const [inviteLibraryUser, { isLoading: isInviting }] = useInviteLibraryUserMutation();
    const [updateLibraryUser, { isLoading: isUpdating }] = useUpdateLibraryUserMutation();
    const [initialized, setInitialized] = useState(false);

    const { data: user, refetch, error: errorLoading, isFetching } = useGetLibraryUserQuery({ libraryId, userId }, { skip: !libraryId || !userId });

    useEffect(() => {
        if (isEditing) {
            if (user && !initialized) {
                if (!user?.links?.update_user) {
                    navigate('/403')
                } else {
                    setInitialized(true);
                }
            }
        } else if (library && !initialized) {
            if (!library?.links?.add_user) {
                navigate('/403')
            } else {
                setInitialized(true);
            }
        }
    }, [user, library, isEditing, initialized, navigate]);

    const onSubmitInvite = async (values) => {
        try {
            await inviteLibraryUser({ libraryId, payload: values }).unwrap();
            success({ message: t("user.actions.invite.success") });
            navigate(`/libraries/${libraryId}/users`);
        } catch (e) {
            console.error(e);
            error({ message: t("user.actions.invite.error") });
        }
    };

    const onSubmitEdit = async (values) => {
        try {
            await updateLibraryUser({
                libraryId,
                userId,
                payload: { name: user.name, email: user.email, role: values.role }
            }).unwrap();
            success({ message: t("user.actions.edit.success") });
            navigate(`/libraries/${libraryId}/users`);
        } catch (e) {
            console.error(e);
            error({ message: t("user.actions.edit.error") });
        }
    };

    if (isEditing && isFetching) return <PageLoading />;
    if (isEditing && errorLoading) {
        return (<Container fluid mt="sm">
            <Error title={t('user.error.loading.title')}
                detail={t('user.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    };

    const title = isEditing
        ? t('user.actions.edit.title', { name: user?.name })
        : t('user.actions.invite.title');

    return (<Container fluid mt="sm">
        <PageHeader title={title} defaultIcon={IconNames.User}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: library?.name, href: `/libraries/${libraryId}/edit?tab=users`, icon: IconNames.Library },
                { title: t('header.users'), href: `/libraries/${libraryId}/edit?tab=users`, icon: IconNames.Users },
                { title, icon: IconNames.User },
            ]} />
        <Container size="responsive">
            <Box pos="relative">
                <LoadingOverlay visible={isFetching || isInviting || isUpdating} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
                <Card withBorder maw={600}>
                    {isEditing
                        ? <EditUserRoleForm user={user} onSubmit={onSubmitEdit} onCancel={() => navigate(-1)} />
                        : <InviteUserForm onSubmit={onSubmitInvite} onCancel={() => navigate(-1)} />}
                </Card>
            </Box>
        </Container>
    </Container >);
}

export default EditUserPage;
