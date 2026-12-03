import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';

// UI library imports
import {
    ActionIcon,
    Divider,
    FileButton,
    Group,
    Stack,
    Text,
    Tooltip
} from '@mantine/core';
import { IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';

// Local imports
import { useUpdateBookContentMutation } from '@/store/slices/books.api';
import classes from './items.module.css';
import FileImage from '@/components/fileImage';
import If from '@/components/if';
import FileDeleteButton from './fileDeleteButton';
import IconText from '@/components/iconText';
import { IconDownloadDocument, IconUploadDocument, IconProcessDocument } from '@/components/icons';
import { error, success } from '@/utils/notifications';
import EpubViewerModal from '@/components/files/epubViewerModal';
import isEpubFile from '@/components/files/isEpubFile';
//------ ---------------------------------------
const IssueFileListItem = ({ t, libraryId, issue, content }) => {
    const [updateBookContent, { isLoading: isUpdating }] = useUpdateBookContentMutation();
    const [viewerOpened, { open: openViewer, close: closeViewer }] = useDisclosure(false);
    const isEpub = isEpubFile(content);

    const uploadFile = (file) => {
        const isAllowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type);
        if (!isAllowed) {
            error({ message: t("book.actions.addFile.invalidFileTypeError") });
            return;
        }

        updateBookContent({ content: content, payload: file }).unwrap()
            .then(() => {
                success({ message: t("book.actions.addFile.success") });
            })
            .catch((e) => {
                console.error(e)
                error({ message: t("book.actions.addFile.error") });
            });
    }

    return (<Stack>
        <Group mt="md" className={classes.details}>
            <FileImage mimeType={content.mimeType} width={32} style={{ color: 'var(--ink-soft)' }} />
            <If condition={isEpub}>
                <Text component="a" onClick={openViewer} style={{ cursor: 'pointer' }}>
                    {content.fileName}
                </Text>
            </If>
            <If condition={!isEpub}>
                <Text component={Link} to={content.links.download} target="_blank" rel="noreferrer">
                    {content.fileName}
                </Text>
            </If>

            <span style={{ flex: 1 }}></span>
            <If condition={content.links.update}>
                <Tooltip title={t('issue.actions.addFile.title')}>
                    <FileButton onChange={uploadFile}
                        accept={[IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE]}>
                        {(props) => <ActionIcon {...props} disabled={isUpdating} variant='subtle' color="accent" >
                            <IconUploadDocument />
                        </ActionIcon>}
                    </FileButton>
                </Tooltip>
            </If>
            <If condition={content.links.update}>
                <Divider orientation='vertical' />
                <IconText
                    icon={<IconDownloadDocument height={16} style={{ color: 'var(--ink-soft)' }} />}
                    tooltip={t('issue.actions.downloadFile.title')}
                    link={content.links.download} target="_blank" rel="noreferrer" />
            </If>
            <If condition={issue && content.links.update}>
                <Divider orientation='vertical' />
                <IconText
                    icon={<IconProcessDocument height={16} style={{ color: 'var(--ink-soft)' }} />}
                    tooltip={t('issue.actions.processAndSave.title')}
                    link={`/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/files/${content.id}/process`} />

            </If>
            <If condition={content.links.delete}>
                <Divider orientation='vertical' />
                <FileDeleteButton content={content} t={t} type='default' />
            </If>
        </Group>
        <Divider />
        <If condition={isEpub}>
            <EpubViewerModal
                opened={viewerOpened}
                onClose={closeViewer}
                fileUrl={content.links.download}
                fileName={content.fileName}
                errorMessage={t('issue.actions.viewFile.error')}
            />
        </If>
    </Stack>);
};


IssueFileListItem.propTypes = {
    libraryId: PropTypes.any,
    t: PropTypes.any,
    issue: PropTypes.shape({
        id: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueNumber: PropTypes.number,
        periodicalId: PropTypes.any,
    }),
    index: PropTypes.number,
    content: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        fileName: PropTypes.string,
        mimeType: PropTypes.string,
        language: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
            download: PropTypes.string,
        }),
    }),
    isLoading: PropTypes.object,
};

export default IssueFileListItem;
