import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

// UI Library Imports
import { Box, Card, Center, Container, Grid, LoadingOverlay } from "@mantine/core";

// Local imports
import { useAddArticleMutation, useUpdateArticleImageMutation } from '@/store/slices/articles.api';
import PageHeader from "@/components/pageHeader";
import { IconImage } from '@/components/icons';
import ImageUpload from '@/components/imageUpload';
import WritingForm from '@/components/writings/writingForm';
import { error, success } from '@/utils/notifications';
//---------------------------------

const AddWritingPage = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const [image, setImage] = useState(null);
    const [add, { isLoading: isAdding }] = useAddArticleMutation();
    const [updateImage, { isLoading: isUpdatingImage }] = useUpdateArticleImageMutation();

    const uploadImage = async (newArticleId) => {
        if (image) {
            await updateImage({ libraryId, articleId: newArticleId, payload: image }).unwrap();
        }
    };

    const onSubmit = async (article) => {
        let response = null;
        add({ libraryId, payload: article })
            .unwrap()
            .then((r) => (response = r))
            .then(() => uploadImage(response.id))
            .then(() => success({ message: t("writing.actions.add.success") }))
            .then(() => navigate(`/libraries/${libraryId}/writings/${response.id}`))
            .catch(() => error({ message: t("writing.actions.add.error") }));
    };

    const icon = <Center h={450}><IconImage width={250} style={{ color: 'var(--ink-soft)' }} /></Center>;

    return (<Container fluid mt="sm">
        <PageHeader title={t('writing.actions.add.title')}>
        </PageHeader>
        <Container size="responsive">
            <Box pos="relative">
                <LoadingOverlay visible={isAdding || isUpdatingImage} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
                <Grid mih={50}>
                    <Grid.Col span="content">
                        <ImageUpload
                            t={t}
                            fallback={icon}
                            onChange={setImage}
                        />
                    </Grid.Col>
                    <Grid.Col span="auto">
                        <Card withBorder maw={600}>
                            <WritingForm libraryId={libraryId} loading={isAdding || isUpdatingImage}
                                showImage={false} onSubmit={onSubmit} onCancel={() => navigate(-1)} />
                        </Card>
                    </Grid.Col>
                </Grid>
            </Box>
        </Container>
    </Container>);
}

export default AddWritingPage;
