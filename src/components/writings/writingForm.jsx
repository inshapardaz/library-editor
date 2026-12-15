import PropTypes from 'prop-types';
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

// UI library import
import { Group, Button, Box, Center, Stack, TextInput, Switch } from "@mantine/core";
import { useForm, isNotEmpty } from "@mantine/form";

// Local Import
import { IconImage } from '@/components/icons';
import ImageUpload from '@/components/imageUpload';
import EditingStatusSelect from '@/components/editingStatusSelect';
import { EditingStatus } from '@/models';
import AuthorsSelect from '@/components/authors/authorsSelect';
import CategoriesSelect from '@/components/categories/categoriesSelect';

// --------------------------------------
// The writing's fields, shared by the quick-edit drawer (writingEditForm, image inline since it's
// a narrow side panel) and the full add page (image laid out beside the form instead, like the
// author/book edit pages, so showImage is turned off there).
const WritingForm = ({ libraryId, article = null, loading = false, showImage = true, onSubmit, onCancel, onImageChange = () => { } }) => {
    const { t } = useTranslation();
    const [loaded, setLoaded] = useState(false);

    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            title: '',
            type: 'Writing',
            isPublic: false,
            authors: [],
            categories: [],
            status: EditingStatus.Available
        },

        validate: {
            title: isNotEmpty(t("writing.title.required")),
            authors: value => value.length < 1 ? (t("writing.authors.required")) : null,
        },
    });

    useEffect(() => {
        if (!loaded && article != null) {
            form.initialize(article);
            setLoaded(true);
        }
    }, [article, form, loaded]);

    const icon = <Center h={450}><IconImage width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;

    return (
        <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
            <Stack gap="md">
                <TextInput key={form.key('title')}
                    label={t("writing.title.label")}
                    placeholder={t("writing.title.placeholder")}
                    {...form.getInputProps('title')}
                />

                <AuthorsSelect t={t} libraryId={libraryId}
                    label={t("writing.authors.label")}
                    placeholder={t("writing.authors.placeholder")}
                    {...form.getInputProps('authors')} />
                <CategoriesSelect t={t}
                    libraryId={libraryId}
                    label={t("writing.categories.label")}
                    placeholder={t("writing.categories.placeholder")}
                    {...form.getInputProps('categories')} />

                <Switch
                    label={t("writing.public.label")}
                    key={form.key('isPublic')}
                    {...form.getInputProps('isPublic', { type: 'checkbox' })}
                />

                <EditingStatusSelect t={t}
                    label={t("writing.status.label")}
                    {...form.getInputProps('status')} />

                {showImage && (
                    <Box mt="md">
                        <ImageUpload
                            t={t}
                            src={article?.links?.image}
                            alt={`${article?.title}` || ''}
                            fallback={icon}
                            onChange={onImageChange}
                            height="auto"
                            width="100%"
                        />
                    </Box>
                )}
                <Group justify="flex-end" mt="md">
                    <Button type="submit" loading={loading}>{t('actions.save')}</Button>
                    <Button variant='light' onClick={onCancel}>{t('actions.cancel')}</Button>
                </Group>
            </Stack>
        </form>
    );
};


WritingForm.propTypes = {
    libraryId: PropTypes.any,
    article: PropTypes.shape({
        id: PropTypes.number,
    }),
    loading: PropTypes.bool,
    showImage: PropTypes.bool,
    onSubmit: PropTypes.func,
    onCancel: PropTypes.func,
    onImageChange: PropTypes.func,
};

export default WritingForm;
