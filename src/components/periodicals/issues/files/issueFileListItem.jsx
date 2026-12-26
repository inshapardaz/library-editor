import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';
import { modals } from '@mantine/modals';

// UI library imports
import {
    Button,
    CopyButton,
    FileButton,
    Group,
    Stack,
    Text,
    Tooltip
} from '@mantine/core';
import { PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';

// Local imports
import { useUpdateIssueContentMutation } from '@/store/slices/issues.api';
import classes from './items.module.css';
import FileImage from '@/components/fileImage';
import If from '@/components/if';
import FileDeleteButton from './fileDeleteButton';
import SetCoverButton from './setCoverButton';
import { IconAlert, IconChecksum, IconCopyCheck, IconDelete, IconDownloadDocument, IconReaderText, IconUploadDocument, IconProcessDocument } from '@/components/icons';
import { error, success } from '@/utils/notifications';
import { computeFileChecksum } from '@/utils';
import isEpubFile from '@/components/files/isEpubFile';
import EpubViewerModal from '@/components/files/epubViewerModal';
import BookFormat from '@/models/bookFormat';
//------ ---------------------------------------
const ALLOWED_UPLOAD_MIME_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

const IssueFileListItem = ({ t, libraryId, issue, content, isDuplicate = false }) => {
    const [updateIssueContent, { isLoading: isUpdating }] = useUpdateIssueContentMutation();
    const [viewerOpened, { open: openViewer, close: closeViewer }] = useDisclosure(false);
    const isEpub = isEpubFile(content);
    const isPdf = content.mimeType === BookFormat.Pdf;
    const canRead = isEpub || isPdf;

    const otherChecksums = useMemo(() =>
        new Set((issue?.contents ?? [])
            .filter(c => c.id !== content.id && c.checksum)
            .map(c => c.checksum)),
        [issue?.contents, content.id]);

    const confirmDuplicateUpload = (checksum) => new Promise((resolve) => {
        if (!checksum || !otherChecksums.has(checksum)) {
            resolve(true);
            return;
        }

        modals.openConfirmModal({
            title: t('issue.actions.addFile.duplicateConfirm.title'),
            centered: true,
            children: (<Text size="sm">{t('issue.actions.addFile.duplicateConfirm.message')}</Text>),
            onConfirm: () => resolve(true),
            onCancel: () => resolve(false),
        });
    });

    const uploadFile = async (file) => {
        const isAllowed = ALLOWED_UPLOAD_MIME_TYPES.includes(file.type);
        if (!isAllowed) {
            error({ message: t("issue.actions.addFile.invalidFileTypeError") });
            return;
        }

        const checksum = await computeFileChecksum(file);
        const canUpload = await confirmDuplicateUpload(checksum);
        if (!canUpload) {
            return;
        }

        updateIssueContent({ content: content, payload: file }).unwrap()
            .then(() => {
                success({ message: t("issue.actions.addFile.success") });
            })
            .catch((e) => {
                console.error(e)
                error({ message: t("issue.actions.addFile.error") });
            });
    }

    return (<>
        <div className={classes.item}>
            <FileImage mimeType={content.mimeType} width={32} style={{ color: 'var(--ink-soft)' }} />
            <Group className={classes.details}>
                <Stack gap={4}>
                    <Group gap="xs" wrap="nowrap">
                        <If condition={canRead}>
                            <Text fw={700} component="a" onClick={openViewer} style={{ cursor: 'pointer' }}>
                                {content.fileName}
                            </Text>
                        </If>
                        <If condition={!canRead}>
                            <Text fw={700} component={Link} to={content.links.download} target="_blank" rel="noreferrer">
                                {content.fileName}
                            </Text>
                        </If>
                        <If condition={isDuplicate}>
                            <Tooltip label={t('issue.files.duplicateWarning')}>
                                <IconAlert height={16} style={{ color: 'var(--mantine-color-yellow-6)' }} />
                            </Tooltip>
                        </If>
                    </Group>
                    <If condition={content.checksum}>
                        <CopyButton value={content.checksum} timeout={1500}>
                            {({ copied, copy }) => (
                                <Tooltip label={copied ? t('issue.files.checksum.copied') : content.checksum} withArrow>
                                    <Group gap={4} wrap="nowrap" style={{ cursor: 'pointer', width: 'fit-content' }} onClick={copy}>
                                        <If condition={copied}>
                                            <IconCopyCheck height={12} style={{ color: 'var(--mantine-color-teal-6)' }} />
                                        </If>
                                        <If condition={!copied}>
                                            <IconChecksum height={12} style={{ color: 'var(--ink-soft)' }} />
                                        </If>
                                        <Text size="xs" c="dimmed" ff="monospace">{content.checksum.slice(0, 12)}…</Text>
                                    </Group>
                                </Tooltip>
                            )}
                        </CopyButton>
                    </If>
                </Stack>
                <span style={{ flex: 1 }}></span>
                <Button.Group>
                    <If condition={canRead}>
                        <Tooltip label={t('issue.actions.viewFile.title')}>
                            <Button onClick={openViewer} variant='default' size='xs'>
                                <IconReaderText height={14} />
                            </Button>
                        </Tooltip>
                    </If>
                    <If condition={content.links.update}>
                        <Tooltip label={t('issue.actions.addFile.title')}>
                            <FileButton onChange={uploadFile}
                                accept={[PDF_MIME_TYPE, MS_WORD_MIME_TYPE]}>
                                {(props) => <Button {...props} disabled={isUpdating} variant='default' size='xs'>
                                    <IconUploadDocument height={14} />
                                </Button>}
                            </FileButton>
                        </Tooltip>
                    </If>
                    <If condition={content.links.update}>
                        <Tooltip label={t('issue.actions.downloadFile.title')}>
                            <Button component={Link} to={content.links.download} target="_blank" rel="noreferrer" variant='default' size='xs'>
                                <IconDownloadDocument height={14} />
                            </Button>
                        </Tooltip>
                    </If>
                    <If condition={issue && content.links.update}>
                        <Tooltip label={t('issue.actions.processAndSave.title')}>
                            <Button component={Link} to={`/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}/files/${content.id}/process`} variant='default' size='xs'>
                                <IconProcessDocument height={14} />
                            </Button>
                        </Tooltip>
                    </If>
                    <If condition={issue?.links?.update && isPdf}>
                        <SetCoverButton libraryId={libraryId} periodicalId={issue.periodicalId} volumeNumber={issue.volumeNumber} issueNumber={issue.issueNumber}
                            file={content} t={t} variant='default' size='xs' />
                    </If>
                    <If condition={content.links.delete}>
                        <FileDeleteButton content={content} t={t} type='default' variant='default' size='xs'
                            label="" icon={<IconDelete height={14} />} />
                    </If>
                </Button.Group>
            </Group>
        </div>
        <If condition={canRead}>
            <EpubViewerModal
                opened={viewerOpened}
                onClose={closeViewer}
                sourceType={isPdf ? 'pdf' : 'epub'}
                fileUrl={content.links.download}
                fileName={content.fileName}
                errorMessage={t('issue.actions.viewFile.error')}
            />
        </If>
    </>);
};


IssueFileListItem.propTypes = {
    libraryId: PropTypes.any,
    t: PropTypes.any,
    isDuplicate: PropTypes.bool,
    issue: PropTypes.shape({
        id: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueNumber: PropTypes.number,
        periodicalId: PropTypes.any,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            checksum: PropTypes.string,
        })),
        links: PropTypes.shape({
            update: PropTypes.string,
        }),
    }),
    index: PropTypes.number,
    content: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        fileName: PropTypes.string,
        mimeType: PropTypes.string,
        language: PropTypes.string,
        checksum: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
            download: PropTypes.string,
        }),
    }),
    isLoading: PropTypes.object,
};

export default IssueFileListItem;
