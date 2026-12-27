import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// UI Library Imports
import { Button, Center, Group, Loader, LoadingOverlay, Modal, TextInput } from '@mantine/core';
import { useForm, isNotEmpty } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';

// Local imports
import { useAddCategoryMutation, useUpdateCategoryMutation } from '@/store/slices/categories.api';
import If from '@/components/if';
import { error, success } from '@/utils/notifications';
//---------------------------------

const CategoryForm = ({ category = null, onSubmit, onCancel }) => {
    const { t } = useTranslation();
    const [loaded, setLoaded] = useState(false);
    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            name: '',
        },

        validate: {
            name: isNotEmpty(t("category.name.required")),
        },
    });

    useEffect(() => {
        if (!loaded && category != null) {
            form.initialize(category);
            setLoaded(true);
        }
    }, [category, form, loaded]);

    const handleSubmit = form.onSubmit((values) => onSubmit(values));

    return (
        <form onSubmit={handleSubmit}>
            <TextInput key={form.key('name')}
                data-autofocus
                label={t("category.name.label")}
                placeholder={t("category.name.placeholder")}
                {...form.getInputProps('name')}
            />

            <Group justify="flex-end" mt="md">
                <Button type="button" onClick={handleSubmit}>{t('actions.save')}</Button>
                <Button variant='light' onClick={onCancel}>{t('actions.cancel')}</Button>
            </Group>
        </form>
    );
}

CategoryForm.propTypes = {
    onSubmit: PropTypes.func,
    onCancel: PropTypes.func,
    category: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string
    })
};

//---------------------------------

// Renders the modal and hands the caller { open } so it can render whatever trigger
// (button, nav link, icon) fits that call site, while keeping the add/edit logic in one place.
const CategoryEditButton = ({ libraryId, category = null, onCompleted = () => { }, children }) => {
    const { t } = useTranslation();
    const isEditing = category != null;
    const [opened, { open, close }] = useDisclosure(false);
    const [addCategory, { isLoading: isAdding }] = useAddCategoryMutation();
    const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

    const onSubmit = (values) => {
        if (isEditing) {
            updateCategory({ libraryId, categoryId: category.id, payload: values })
                .unwrap()
                .then((response) => {
                    success({ message: t('category.actions.edit.success') });
                    onCompleted(response);
                    close();
                })
                .catch((e) => {
                    console.error(e);
                    error({ message: t('category.actions.edit.error') });
                });
        } else {
            addCategory({ libraryId, payload: values })
                .unwrap()
                .then((response) => {
                    success({ message: t('category.actions.add.success') });
                    onCompleted(response);
                    close();
                })
                .catch((e) => {
                    console.error(e);
                    error({ message: t('category.actions.add.error') });
                });
        }
    };

    const title = isEditing ? t('category.actions.edit.title') : t('category.actions.add.title');

    return (<>
        <Modal opened={opened} onClose={close} title={title}>
            <If condition={isAdding || isUpdating}>
                <Center h={100}>
                    <LoadingOverlay visible={true} loaderProps={{ children: <Loader size={30} /> }} />
                </Center>
            </If>
            <CategoryForm category={category} onSubmit={onSubmit} onCancel={close} />
        </Modal>
        {children({ open })}
    </>);
};

CategoryEditButton.propTypes = {
    libraryId: PropTypes.string,
    category: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string
    }),
    onCompleted: PropTypes.func,
    children: PropTypes.func,
};

export default CategoryEditButton;
