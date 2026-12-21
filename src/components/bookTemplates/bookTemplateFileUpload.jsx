import PropTypes from 'prop-types';

// Ui Library Imports
import { Group, rem, Text } from "@mantine/core";
import { Dropzone, MS_WORD_MIME_TYPE } from "@mantine/dropzone";

// Local Imports
import { useUpdateBookTemplateFileMutation } from '@/store/slices/bookTemplates.api';
import { IconUploadAccept, IconUploadDocument, IconUploadReject } from '@/components/icons';
import { error, success } from '@/utils/notifications';
//---------------------------------------

const BookTemplateFileUpload = ({ t, libraryId, template }) => {
    const [updateBookTemplateFile, { isLoading }] = useUpdateBookTemplateFileMutation();

    const onDrop = (files) => {
        const file = files[0];
        if (!file) return;

        updateBookTemplateFile({ libraryId, templateId: template.id, payload: file })
            .unwrap()
            .then(() => success({ message: t("bookTemplate.file.uploadSuccess") }))
            .catch((e) => {
                console.error(e);
                error({ message: t("bookTemplate.file.uploadError") });
            });
    };

    return (
        <Dropzone
            onDrop={onDrop}
            onReject={() => error({ message: t("bookTemplate.file.invalidFileTypeError") })}
            loading={isLoading}
            maxSize={50 * 1024 ** 2}
            accept={MS_WORD_MIME_TYPE}
            multiple={false}
        >
            <Group justify="center" gap="md" mih={60} style={{ pointerEvents: 'none' }}>
                <Dropzone.Accept>
                    <IconUploadAccept width={rem(28)} height={rem(28)} style={{ color: 'var(--mantine-color-blue-6)' }} stroke={1.5} />
                </Dropzone.Accept>
                <Dropzone.Reject>
                    <IconUploadReject width={rem(28)} height={rem(28)} style={{ color: 'var(--mantine-color-red-6)' }} stroke={1.5} />
                </Dropzone.Reject>
                <Dropzone.Idle>
                    <IconUploadDocument width={rem(28)} height={rem(28)} style={{ color: 'var(--mantine-color-dimmed)' }} stroke={1.5} />
                </Dropzone.Idle>
                <Text size="sm" c="dimmed">
                    {template?.links?.content ? t("bookTemplate.file.replace") : t("bookTemplate.file.upload")}
                </Text>
            </Group>
        </Dropzone>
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
