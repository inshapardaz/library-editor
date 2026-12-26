import PropTypes from 'prop-types';

// UI library imports
import { FileButton, Stack, Text, UnstyledButton } from '@mantine/core';
import { PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';

// Local imports
import classes from './items.module.css';
import { IconUploadDocument } from '@/components/icons';
//------ ---------------------------------------
const AddFileListItem = ({ t, onUpload, isUploading = false }) => {
    return (<FileButton onChange={(file) => file && onUpload([file])}
        accept={[PDF_MIME_TYPE, MS_WORD_MIME_TYPE]}
        disabled={isUploading}>
        {(props) => (
            <UnstyledButton {...props} className={classes.addItem} disabled={isUploading}>
                <IconUploadDocument height={20} style={{ color: 'var(--ink-soft)' }} />
                <Stack gap={0} className={classes.details}>
                    <Text fw={700} c="accent">{t('issue.actions.addFile.title')}</Text>
                    <Text size="xs" c="dimmed">{t('issue.files.upload.message')}</Text>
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
