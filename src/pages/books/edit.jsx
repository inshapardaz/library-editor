import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

// UI Library Imports
import { ActionIcon, Box, Button, Card, Center, Container, Grid, Group, LoadingOverlay, Stack, rem, Skeleton } from "@mantine/core";

// Local imports
import { useGetBookQuery, useAddBookMutation, useUpdateBookMutation, useUpdateBookImageMutation } from '@/store/slices/books.api';
import PageHeader from "@/components/pageHeader";
import Error from '@/components/error';
import { IconBook, IconSave, IconX } from '@/components/icons';
import ImageEditor from '@/components/imageEditor';
import BookForm, { useBookForm } from '@/components/books/bookForm';
import IconNames from '@/components/iconNames';
import { error, success } from '@/utils/notifications';
import classes from './edit.module.css';
//---------------------------------
const PageLoading = () => {
    const PRIMARY_COL_HEIGHT = rem(300);
    const SECONDARY_COL_HEIGHT = `calc(${PRIMARY_COL_HEIGHT} / 2 - var(--mantine-spacing-md) / 2)`;
    return (<Container fluid mt="sm">
        <Grid mih={50}>
            <Grid.Col span={{ base: 12, md: 4, lg: 3 }}>
                <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
                <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 4, lg: 3 }}>
                <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
                <Skeleton height={SECONDARY_COL_HEIGHT} radius="md" />
            </Grid.Col>
        </Grid>
    </Container>);
}

const EditBookPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { libraryId, bookId } = useParams();
    const isEditing = useMemo(() => bookId != null, [bookId]);
    const [image, setImage] = useState(null);
    const [addBook, { isLoading: isAdding }] = useAddBookMutation();
    const [updateBook, { isLoading: isUpdating }] = useUpdateBookMutation();
    const [updateBookImage, { isLoading: isUpdatingImage }] = useUpdateBookImageMutation();

    const { data: book, refetch, error: errorLoading, isFetching } = useGetBookQuery({ libraryId, bookId }, { skip: !libraryId || !bookId });

    const form = useBookForm({ book });

    useEffect(() => {
        if (book && !book?.links?.update) {
            navigate('/403')
        }
    }, [book, navigate]);

    const onSubmit = async (book) => {
        if (isEditing) {
            updateBook({ libraryId, bookId, payload: book })
                .unwrap()
                .then(() => uploadImage(bookId))
                .then(() => success({ message: t("book.actions.edit.success") }))
                .then(() => navigate(-1))
                .catch(() => error({ message: t("book.actions.edit.error") }));
        } else {
            let response = null;
            addBook({ libraryId, payload: book })
                .unwrap()
                .then((r) => (response = r))
                .then(() => uploadImage(response.id))
                .then(() => success({ message: t("book.actions.add.success") }))
                .then(() => navigate(`/libraries/${libraryId}/books/${response.id}`))
                .catch(() => error({ message: t("book.actions.add.error") }));
        }
    };

    const uploadImage = async (newBookId) => {
        if (image) {
            await updateBookImage({ libraryId, bookId: newBookId, payload: image }).unwrap();
        }
    };

    const icon = <Center h="100%"><IconBook width={120} style={{ color: 'var(--ink-soft)' }} /></Center>;

    const title = book ? book.title : t("book.actions.add.title");
    if (isFetching) return <PageLoading />;
    if (errorLoading) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetch} />
        </Container>)
    };

    return (<Container fluid>
        <PageHeader title={title} defaultIcon={IconNames.Book}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.books'), href: `/libraries/${libraryId}/books`, icon: IconNames.Books },
                { title: title, icon: IconNames.Book }
            ]}>
        </PageHeader>
        <Container size={1240}>
            <Box pos="relative">
                <LoadingOverlay visible={isFetching || isAdding || isUpdating || isUpdatingImage} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
                <div className={classes.layout}>
                    <div className={classes.image}>
                        <ImageEditor
                            t={t}
                            src={book?.links?.image}
                            alt={book?.title}
                            fallback={icon}
                            aspectRatio={2 / 3}
                            width={260}
                            onChange={setImage}
                        />
                        <Stack mt="md" visibleFrom="sm">
                            <Button fullWidth onClick={() => form.onSubmit(onSubmit)()}>{t('actions.save')}</Button>
                            <Button fullWidth variant='light' onClick={() => navigate(-1)}>{t('actions.cancel')}</Button>
                        </Stack>
                    </div>
                    <div className={classes.form}>
                        <Card withBorder maw={600}>
                            <BookForm form={form} libraryId={libraryId} onSubmit={onSubmit} />
                        </Card>
                    </div>
                </div>
                <Group hiddenFrom="sm" justify="center" gap="md" className={classes.mobileActions}>
                    <ActionIcon size={52} radius="xl" aria-label={t('actions.save')} onClick={() => form.onSubmit(onSubmit)()}>
                        <IconSave style={{ width: rem(22), height: rem(22) }} />
                    </ActionIcon>
                    <ActionIcon size={52} radius="xl" variant="light" aria-label={t('actions.cancel')} onClick={() => navigate(-1)}>
                        <IconX style={{ width: rem(22), height: rem(22) }} />
                    </ActionIcon>
                </Group>
            </Box>
        </Container>
    </Container >);
}

export default EditBookPage;