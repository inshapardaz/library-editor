import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// UI Library Import
import { Box, Button, Card, Center, Container, Grid, Group, LoadingOverlay, SimpleGrid, Switch, Tabs, Textarea, TextInput } from "@mantine/core";

// Local Impoprt
import PageHeader from "@/components/pageHeader";
import IconNames from '@/components/iconNames';
import { IconLibrary, IconUserAdd, IconUsers } from '@/components/icons';
import { isEmail, isNotEmpty, useForm } from "@mantine/form";

import {
    useAddLibraryMutation,
    useUpdateLibraryImageMutation,
    useUpdateLibraryMutation,
    useGetLibraryQuery
} from "@/store/slices/libraries.api";
import ImageUpload from '@/components/imageUpload';
import Error from '@/components/error';
import LanguageSelect from '@/components/languageSelect';
import FilestoreTypeSelect from '@/components/filestoreTypeSelect';
import UsersList from "@/components/users/usersList";
import If from "@/components/if";
import { error, success } from '@/utils/notifications';
import { updateLinkToUsersPage } from '@/utils';
//---------------------------------------
const LibraryEditPage = () => {
    const { libraryId } = useParams();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [initializedLibraryId, setInitializedLibraryId] = useState(null);
    const [image, setImage] = useState(null);
    const isEditing = useMemo(() => libraryId != null, [libraryId]);
    const selectedTab = searchParams.get("tab") ?? "details";
    const usersQuery = searchParams.get("query");
    const usersPageNumber = parseInt(searchParams.get("pageNumber") ?? "1");
    const usersPageSize = parseInt(searchParams.get("pageSize") ?? "12");

    const [add, { isLoading: isAdding }] = useAddLibraryMutation();
    const [update, { isLoading: isUpdating }] = useUpdateLibraryMutation();
    const [updateImage, { isLoading: isUpdatingImage }] = useUpdateLibraryImageMutation();
    const { data: library, refetch, error: errorLoading, isFetching } = useGetLibraryQuery({ libraryId }, { skip: !libraryId });

    // ------------------------- Form --------------------------------
    const form = useForm({
        mode: 'uncontrolled',
        validateInputOnBlur: true,
        initialValues: {
            name: '',
            description: '',
            language: '',
            ownerEmail: '',
            supportsPeriodicals: false,
            public: false,
            fileStoreType: '',
            fileStoreSource: '',
        },

        validate: {
            name: isNotEmpty(t("library.name.required")),
            ownerEmail: (value) => isNotEmpty('library.email.required')(value) && isEmail(t("library.email.error"))(value),
            language: isNotEmpty(t("library.language.required")),
            fileStoreType: isNotEmpty(t("book.language.required")),
            // The API never returns this field back (it can hold live storage secrets), so on
            // edit there is nothing to pre-fill and a blank value just means "leave unchanged" --
            // only require it when adding a library, where there is no existing value to keep.
            fileStoreSource: (value) => (isEditing ? null : isNotEmpty(t("book.language.required"))(value)),
        }
    });

    //----------------------------------------------------------------------

    useEffect(() => {
        // Keyed on libraryId (not a one-shot flag) so navigating from editing
        // one library straight to another's edit page re-initializes the form
        // instead of leaving the previous library's values -- including
        // fileStoreSource -- in place to be silently resubmitted onto the
        // wrong library. Still only re-initializes once per libraryId, so a
        // background refetch of the same library doesn't clobber in-progress
        // edits.
        if (library != null && initializedLibraryId !== libraryId) {
            if (!library?.links?.update) {
                navigate('/403')
            } else {
                form.initialize(library);
                setInitializedLibraryId(libraryId);
            }
        }
    }, [form, library, libraryId, initializedLibraryId, navigate]);

    const onSubmit = async (_library) => {
        if (isEditing) {
            try {
                const response = await update({ libraryId, payload: _library })
                    .unwrap();
                await uploadImage(response);
                success({ message: t("library.actions.edit.success") })

                navigate(`/libraries/${libraryId}`)
            }
            catch (e) {
                console.error(e)
                error({ message: t("library.actions.edit.error") })
            }
        } else {
            try {
                const response = await add({ libraryId, payload: _library })
                    .unwrap();

                await uploadImage(response)
                success({ message: t("library.actions.add.success") });
                navigate(`/libraries/${response.id}`);
            }
            catch (e) {
                console.error(e);
                error({ message: t("library.actions.add.error") });
            }
        }
    };

    const uploadImage = async (_library) => {
        if (image) {
            await updateImage({ library: _library, payload: image }).unwrap();
        }
    };

    const onTabChanged = (value) => {
        navigate(updateLinkToUsersPage(location, { tab: value, pageNumber: 1, query: "" }));
    };

    //-------------------------- Render -------------------------------

    const icon = <Center h={450}><IconLibrary width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;

    if (errorLoading) {
        return (<Container fluid mt="sm">
            <Error title={t('library.error.loading.title')}
                detail={t('library.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    };

    const showUsersTab = isEditing && library?.links?.users;

    const detailsPanel = (
        <Grid mih={50}>
            <Grid.Col span="content">
                <ImageUpload
                    t={t}
                    src={library?.links?.image}
                    alt={library?.title}
                    fallback={icon}
                    onChange={setImage}
                />
            </Grid.Col>
            <Grid.Col span="auto" >
                <Card withBorder >
                    <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
                        <SimpleGrid >
                                <TextInput key={form.key('ownerEmail')} disabled={isEditing}
                                    label={t("library.email.label")}
                                    placeholder={t("library.email.placeholder")}
                                    {...form.getInputProps('ownerEmail')}
                                />

                                <TextInput key={form.key('name')}
                                    label={t("library.name.label")}
                                    placeholder={t("library.name.placeholder")}
                                    {...form.getInputProps('name')}
                                />

                                <Textarea key={form.key('description')}
                                    label={t("library.description.label")}
                                    placeholder={t("library.description.placeholder")}
                                    {...form.getInputProps('description')} />


                                <LanguageSelect key={form.key('language')}
                                    label={t("library.language.label")}
                                    {...form.getInputProps('language')}
                                />

                                <Switch
                                    label={t("library.supportsPeriodicals.label")}
                                    key={form.key('supportsPeriodicals')}
                                    {...form.getInputProps('supportsPeriodicals', { type: 'checkbox' })}
                                />

                                <Switch
                                    label={t("library.public.label")}
                                    key={form.key('public')}
                                    {...form.getInputProps('public', { type: 'checkbox' })}
                                />

                                <FilestoreTypeSelect key={form.key('fileStoreType')}
                                    label={t("library.fileStoreType.label")}
                                    {...form.getInputProps('fileStoreType')}
                                />

                                <TextInput key={form.key('fileStoreSource')} dir="ltr"
                                    label={t("library.fileStoreSource.label")}
                                    placeholder={isEditing ? t("library.fileStoreSource.placeholderKeepExisting") : t("library.fileStoreSource.placeholder")}
                                    description={isEditing ? t("library.fileStoreSource.editHint") : null}
                                    {...form.getInputProps('fileStoreSource')}
                                />
                            </SimpleGrid>

                        <Group justify="flex-end" mt="md">
                            <Button type="submit">{t('actions.save')}</Button>
                            <Button variant='light' onClick={() => navigate(-1)}>{t('actions.cancel')}</Button>
                        </Group>
                    </form>
                </Card>
            </Grid.Col>
        </Grid>
    );

    return (
        <Container fluid mt="sm">
            <PageHeader
                title={library ? t('library.actions.edit.title', { title: library?.name }) : t('library.actions.add.title')}
                defaultIcon={IconNames.Library}
                breadcrumbs={isEditing
                    ? [
                        { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                        { title: library?.name, icon: IconNames.Library },
                    ]
                    : [
                        { title: t('header.libraries'), href: '/libraries', icon: IconNames.Library },
                        { title: t('library.actions.add.title'), icon: IconNames.Library },
                    ]} />
            <LoadingOverlay visible={isFetching || isAdding || isUpdating || isUpdatingImage} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
            <If condition={showUsersTab}>
                <Tabs keepMounted={false} value={selectedTab} onChange={onTabChanged}>
                    <Tabs.List>
                        <Tabs.Tab value="details" leftSection={<IconLibrary height={16} style={{ color: 'var(--ink-soft)' }} />}>
                            {t('library.detailsTabLabel')}
                        </Tabs.Tab>
                        <Tabs.Tab value="users" leftSection={<IconUsers height={16} style={{ color: 'var(--ink-soft)' }} />}>
                            {t('library.usersTabLabel')}
                        </Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panel value="details">
                        <Box mt="md">{detailsPanel}</Box>
                    </Tabs.Panel>
                    <Tabs.Panel value="users">
                        <Box mt="md">
                            <Card withBorder>
                                <UsersList
                                    libraryId={libraryId}
                                    query={usersQuery}
                                    pageNumber={usersPageNumber}
                                    pageSize={usersPageSize}
                                    showSearch
                                    actions={[
                                        (<If key="user-invite" condition={library?.links?.add_user}>
                                            <Button component={Link} to={`/libraries/${libraryId}/users/add`} variant='default' leftSection={<IconUserAdd />} >{t('user.actions.invite.label')}</Button>
                                        </If>)
                                    ]} />
                            </Card>
                        </Box>
                    </Tabs.Panel>
                </Tabs>
            </If>
            <If condition={!showUsersTab}>
                {detailsPanel}
            </If>
        </Container >
    )
}

export default LibraryEditPage;