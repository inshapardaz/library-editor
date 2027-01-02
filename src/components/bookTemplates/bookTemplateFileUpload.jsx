import PropTypes from 'prop-types';

// Ui Library Imports
import { ActionIcon, FileButton, Tooltip } from "@mantine/core";

// Local Imports
import { useUpdateBookTemplateFileMutation } from '@/store/slices/bookTemplates.api';
import { IconUpload } from '@/components/icons';
import { error, success } from '@/utils/notifications';
//---------------------------------------

// A book template is a Word template (.dot/.dotx) built from Word's own Normal.dotx,
// in addition to the plain .doc/.docx documents Word can also save as.
const ACCEPTED_EXTENSIONS = '.doc,.docx,.dot,.dotx';

const BookTemplateFileUpload = ({ t, libraryId, template, ...props }) => {
    const [updateBookTemplateFile, { isLoading }] = useUpdateBookTemplateFileMutation();

    const onChange = (file) => {
        if (!file) return;

        if (!ACCEPTED_EXTENSIONS.split(',').some(ext => file.name.toLowerCase().endsWith(ext))) {
            error({ message: t("bookTemplate.file.invalidFileTypeError") });
            return;
        }

        updateBookTemplateFile({ libraryId, templateId: template.id, payload: file })
            .unwrap()
            .then(() => success({ message: t("bookTemplate.file.uploadSuccess") }))
            .catch((e) => {
                console.error(e);
                error({ message: t("bookTemplate.file.uploadError") });
            });
    };

    const tooltip = template?.links?.content ? t("bookTemplate.file.replace") : t("bookTemplate.file.upload");

    return (
        <FileButton onChange={onChange} accept={ACCEPTED_EXTENSIONS}>
            {(fileButtonProps) => (
                <Tooltip label={tooltip}>
                    <ActionIcon {...props} {...fileButtonProps} variant="default" size="lg" loading={isLoading}>
                        <IconUpload height={16} />
                    </ActionIcon>
                </Tooltip>
            )}
        </FileButton>
    );
};

BookTemplateFileUpload.propTypes = {
    t: PropTypes.any,
    libraryId: PropTypes.any,
    template: PropTypes.shape({
        id: PropTypes.number,
        links: PropTypes.shape({
            content: PropTypes.string,
        })
    })
};

export default BookTemplateFileUpload;
