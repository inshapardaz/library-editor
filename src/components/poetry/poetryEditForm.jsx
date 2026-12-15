import PropTypes from 'prop-types';
import { useState } from "react";
import { useTranslation } from "react-i18next";

// UI library import
import { Drawer, Box } from "@mantine/core";
import { useDisclosure } from '@mantine/hooks';

// Local Import
import {
    useUpdateArticleMutation,
    useUpdateArticleImageMutation
}
    from '@/store/slices/articles.api';
import { error, success } from '@/utils/notifications';
import PoetryForm from './poetryForm';

// --------------------------------------
// Quick in-place edit of an existing poem, opened from its card/list item. Adding a new poem is
// a full page instead (see src/pages/poetry/add.jsx) so its drawer isn't at risk of being closed
// out from under it by an ancestor popover/menu dismissing on the same click.
const PoetryEditForm = ({ libraryId, article = null, children }) => {
    const { t } = useTranslation();
    const [image, setImage] = useState(null);
    const [opened, { open, close }] = useDisclosure(false);

    const [update, { isLoading: isUpdating }] = useUpdateArticleMutation();
    const [updateImage, { isLoading: isUpdatingImage }] = useUpdateArticleImageMutation();

    const uploadImage = async (newArticleId) => {
        if (image) {
            await updateImage({ libraryId, articleId: newArticleId, payload: image }).unwrap();
        }
    };

    const onSubmit = async (_article) => {
        update({ libraryId, articleId: article.id, payload: _article })
            .unwrap()
            .then(() => uploadImage(article.id))
            .then(close)
            .then(() => success({ message: t("poetry.actions.edit.success") }))
            .catch(() => error({ message: t("poetry.actions.edit.error") }));
    };

    const title = t('poetry.actions.edit.title', { sequenceNumber: article?.sequenceNumber });

    return (<>
        <Drawer opened={opened} onClose={close} title={title} position='right'>
            <PoetryForm libraryId={libraryId} article={article} loading={isUpdating || isUpdatingImage}
                onSubmit={onSubmit} onCancel={close} onImageChange={setImage} />
        </Drawer>
        <Box onClick={open}>
            {children}
        </Box>
    </>
    );
};


PoetryEditForm.propTypes = {
    libraryId: PropTypes.any,
    children: PropTypes.any,
    article: PropTypes.shape({
        id: PropTypes.number,
    })
};

export default PoetryEditForm;
