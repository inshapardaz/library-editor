import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// UI Library Imports
import { useForm, isNotEmpty, isInRange } from '@mantine/form';
import { TextInput, Textarea, NumberInput, Switch, Flex, SimpleGrid } from '@mantine/core';

// Local imports
import { BookStatus, Copyrights } from '@/models';
import AuthorsSelect from '@/components/authors/authorsSelect';
import CategoriesSelect from '@/components/categories/categoriesSelect';
import CopyrightSelect from '@/components/copyrightSelect';
import LanguageSelect from '@/components/languageSelect';
import PublishStatusSelect from '@/components/publishStatusSelect';
import YearInput from '@/components/yearInput';
import SeriesSelect from '@/components/series/seriesSelect';
import PublisherAutocomplete from './publisherSelect';

//---------------------------------

// Shared Mantine form instance for editing a book -- a hook so the title/description/etc.
// fields (BookForm) and the language/year/status fields (rendered elsewhere, e.g. in a
// sidebar) can be driven from the same form state without being in the same <form> element.
export const useBookForm = ({ book = null, validateOnLoad = false, onValuesChange = () => { } }) => {
    const { t } = useTranslation();
    const [loaded, setLoaded] = useState(false);
    const form = useForm({
        mode: 'uncontrolled',
        initialValues: {
            title: '',
            description: '',
            isPublic: true,
            authors: [],
            categories: [],
            language: '',
            yearPublished: null,
            publisher: null,
            copyrights: Copyrights.Unknown,
            seriesId: null,
            seriesIndex: null,
            source: null,
            status: BookStatus.AvailableForTyping
        },

        validate: {
            title: isNotEmpty(t("book.title.required")),
            authors: value => value.length < 1 ? (t("book.authors.required")) : null,
            language: isNotEmpty(t("book.language.required")),
            yearPublished: value => value ? isInRange({ min: 1000, max: new Date().getFullYear() }, t("book.yearPublished.error"))(value) : null,
        },
        onValuesChange: (values) => {
            form.validate();
            onValuesChange({ values, isValid: form.isValid() });
        }
    });

    useEffect(() => {
        if (!loaded && book != null) {
            form.initialize(book);
            setLoaded(true);
            if (validateOnLoad) {
                form.validate();
                onValuesChange({ values: book, isValid: form.isValid() });
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [book, form, loaded, validateOnLoad]);

    return form;
}

//---------------------------------

const BookForm = ({ form,
    libraryId,
    cols = 1,
    onSubmit,
}) => {
    const { t } = useTranslation();

    return (
        <form onSubmit={form.onSubmit((values) => onSubmit(values))}>
            <SimpleGrid cols={cols} >
                <TextInput key={form.key('title')}
                    label={t("book.title.label")}
                    placeholder={t("book.title.placeholder")}
                    {...form.getInputProps('title')}
                />

                <Textarea key={form.key('description')}
                    label={t("book.description.label")}
                    placeholder={t("book.description.placeholder")}
                    {...form.getInputProps('description')} />

                <AuthorsSelect t={t} libraryId={libraryId} showAdd
                    label={t("book.authors.label")}
                    placeholder={t("book.authors.placeholder")}
                    {...form.getInputProps('authors')} />

                <CategoriesSelect t={t}
                    libraryId={libraryId}
                    label={t("book.categories.label")}
                    placeholder={t("book.categories.placeholder")}
                    {...form.getInputProps('categories')} />
                <Flex gap="md" align={{ base: 'stretch', sm: 'center' }} direction={{ base: 'column', sm: 'row' }}>
                    <Switch
                        label={t("book.public.label")}
                        key={form.key('isPublic')}
                        {...form.getInputProps('isPublic', { type: 'checkbox' })}
                    />
                    <YearInput key={form.key('yearPublished')}
                        label={t("book.yearPublished.label")}
                        placeholder={t("book.yearPublished.placeholder")}
                        maxDate={new Date()}
                        {...form.getInputProps('yearPublished')}
                        style={{ flex: 1 }}
                    />
                    <LanguageSelect
                        label={t("book.language.label")}
                        {...form.getInputProps('language')}
                        style={{ flex: 1 }}
                    />
                </Flex>
                <Flex gap="md" direction={{ base: 'column', sm: 'row' }}>
                    <SeriesSelect t={t} libraryId={libraryId}
                        label={t("book.series.label")}
                        placeholder={t("book.series.placeholder")}
                        {...form.getInputProps('seriesId')}
                        style={{ flex: 1 }}
                    />

                    <NumberInput key={form.key('seriesIndex')}
                        label={t("book.seriesIndex.label")}
                        {...form.getInputProps('seriesIndex')}
                        min={1}
                        max={1000}
                    />
                </Flex>

                <CopyrightSelect t={t}
                    label={t("book.copyrights.label")}
                    {...form.getInputProps('copyrights')}
                />
                <PublisherAutocomplete key={form.key('publisher')}
                    libraryId={libraryId}
                    label={t("book.publisher.label")}
                    placeholder={t("book.publisher.placeholder")}
                    {...form.getInputProps('publisher')}
                />

                <TextInput key={form.key('source')}
                    label={t("book.source.label")}
                    placeholder={t("book.source.placeholder")}
                    {...form.getInputProps('source')}
                />
                <PublishStatusSelect t={t}
                    label={t("book.status.label")}
                    {...form.getInputProps('status')}
                />
            </SimpleGrid>
        </form>
    );
}

BookForm.propTypes = {
    form: PropTypes.object.isRequired,
    onSubmit: PropTypes.func,
    libraryId: PropTypes.any,
    cols: PropTypes.number,
};

export default BookForm;
