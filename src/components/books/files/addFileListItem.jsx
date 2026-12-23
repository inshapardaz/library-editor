import PropTypes from 'prop-types';

// UI library imports
import { FileButton, Stack, Text, UnstyledButton } from '@mantine/core';
import { IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';

// Local imports
import classes from './items.module.css';
import { IconUploadDocument } from '@/components/icons';
import { EPUB_MIME_TYPE } from '@/components/files/isEpubFile';
//------ ---------------------------------------
const AddFileListItem = ({ t, onUpload, isUploading = false }) => {
    return (<FileButton onChange={(file) => file && onUpload([file])}
        accept={[IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE, EPUB_MIME_TYPE]}
        disabled={isUploading}>
        {(props) => (
            <UnstyledButton {...props} className={classes.addItem} disabled={isUploading}>
                <IconUploadDocument height={20} style={{ color: 'var(--ink-soft)' }} />
                <Stack gap={0} className={classes.details}>
                    <Text fw={700} c="accent">{t('book.actions.addFile.title')}</Text>
                    <Text size="xs" c="dimmed">{t('book.files.upload.message')}</Text>
                </Stack>
            </UnstyledButton>
        )}
    </FileButton>);
};

AddFileListItem.propTypes = {
    t: PropTypes.any,
    onUpload: PropTypes.func,
    isUploading: PropTypes.bool,
};

export default AddFileListItem;
