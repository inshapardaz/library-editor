import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// UI Library Imports
import { Button, Center, Group, Loader, LoadingOverlay, Modal, Textarea, TextInput } from '@mantine/core';
import { useForm, isNotEmpty } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';

// Local imports
import { useAddBookTemplateMutation, useUpdateBookTemplateMutation } from '@/store/slices/bookTemplates.api';
import If from '@/components/if';
import { error, success } from '@/utils/notifications';
//---------------------------------

const BookTemplateForm = ({ template = null, onSubmit, onCancel }) => {
    const { t } = useTranslation();
    const [loaded, setLoaded] = useState(false);
    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            name: '',
            description: '',
        },

        validate: {
            name: isNotEmpty(t("bookTemplate.name.required")),
        },
    });

    useEffect(() => {
        if (!loaded && template != null) {
            form.initialize(template);
            setLoaded(true);
        }
    }, [template, form, loaded]);

    const handleSubmit = form.onSubmit((values) => onSubmit(values));

    return (
        <form onSubmit={handleSubmit}>
            <TextInput key={form.key('name')}
                data-autofocus
                label={t("bookTemplate.name.label")}
                placeholder={t("bookTemplate.name.placeholder")}
                {...form.getInputProps('name')}
            />

            <Textarea key={form.key('description')}
                label={t("bookTemplate.description.label")}
                placeholder={t("bookTemplate.description.placeholder")}
                {...form.getInputProps('description')} />

            <Group justify="flex-end" mt="md">
                <Button type="button" onClick={handleSubmit}>{t('actions.save')}</Button>
                <Button variant='light' onClick={onCancel}>{t('actions.cancel')}</Button>
            </Group>
        </form>
    );
}

BookTemplateForm.propTypes = {
    onSubmit: PropTypes.func,
    onCancel: PropTypes.func,
    template: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
    })
};

//---------------------------------

// Renders the modal and hands the caller { open } so it can render whatever trigger
// (button, nav link, icon) fits that call site, while keeping the add/edit logic in one place.
const BookTemplateEditButton = ({ libraryId, template = null, onCompleted = () => { }, children }) => {
    const { t } = useTranslation();
    const isEditing = template != null;
    const [opened, { open, close }] = useDisclosure(false);
    const [addBookTemplate, { isLoading: isAdding }] = useAddBookTemplateMutation();
    const [updateBookTemplate, { isLoading: isUpdating }] = useUpdateBookTemplateMutation();

    const onSubmit = (values) => {
        if (isEditing) {
            updateBookTemplate({ libraryId, templateId: template.id, payload: values })
                .unwrap()
                .then((response) => {
                    success({ message: t('bookTemplate.actions.edit.success') });
                    onCompleted(response);
                    close();
                })
                .catch((e) => {
                    console.error(e);
                    error({ message: t('bookTemplate.actions.edit.error') });
                });
        } else {
            addBookTemplate({ libraryId, payload: values })
                .unwrap()
                .then((response) => {
                    success({ message: t('bookTemplate.actions.add.success') });
                    onCompleted(response);
                    close();
                })
                .catch((e) => {
                    console.error(e);
                    error({ message: t('bookTemplate.actions.add.error') });
                });
        }
    };

    const title = isEditing ? t('bookTemplate.actions.edit.title') : t('bookTemplate.actions.add.title');

    return (<>
        <Modal opened={opened} onClose={close} title={title}>
            <If condition={isAdding || isUpdating}>
                <Center h={100}>
                    <LoadingOverlay visible={true} loaderProps={{ children: <Loader size={30} /> }} />
                </Center>
            </If>
            <BookTemplateForm template={template} onSubmit={onSubmit} onCancel={close} />
        </Modal>
        {children({ open })}
    </>);
};

BookTemplateEditButton.propTypes = {
    libraryId: PropTypes.string,
    template: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
    }),
    onCompleted: PropTypes.func,
    children: PropTypes.func,
};

export default BookTemplateEditButton;
