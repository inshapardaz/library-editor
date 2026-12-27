import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { modals } from '@mantine/modals';

// UI library imports
import {
    ActionIcon,
    CopyButton,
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
import { IconAlert, IconChecksum, IconCopyCheck, IconDownloadDocument, IconReaderText, IconUploadDocument, IconProcessDocument } from '@/components/icons';
import { error, success } from '@/utils/notifications';
import { computeFileChecksum } from '@/utils';
import SetCoverButton from './setCoverButton';
import isEpubFile, { EPUB_MIME_TYPE } from '@/components/files/isEpubFile';
//------ ---------------------------------------
const BookFileListItem = ({ t, libraryId, book, content, isDuplicate = false }) => {
    const navigate = useNavigate();
    const [updateBookContent, { isLoading: isUpdating }] = useUpdateBookContentMutation();
    const isEpub = isEpubFile(content);
    const isPdf = content.mimeType === 'application/pdf';
    const canRead = isEpub || isPdf;
    const openReader = () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook?fileId=${content.id}`);

    const otherChecksums = useMemo(() =>
        new Set((book?.contents ?? [])
            .filter(c => c.id !== content.id && c.checksum)
            .map(c => c.checksum)),
        [book?.contents, content.id]);

    const confirmDuplicateUpload = (checksum) => new Promise((resolve) => {
        if (!checksum || !otherChecksums.has(checksum)) {
            resolve(true);
            return;
        }

        modals.openConfirmModal({
            title: t('book.actions.addFile.duplicateConfirm.title'),
            centered: true,
            children: (<Text size="sm">{t('book.actions.addFile.duplicateConfirm.message')}</Text>),
            onConfirm: () => resolve(true),
            onCancel: () => resolve(false),
        });
    });

    const uploadFile = async (file) => {
        const isAllowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", EPUB_MIME_TYPE].includes(file.type);
        if (!isAllowed) {
            error({ message: t("book.actions.addFile.invalidFileTypeError") });
            return;
        }

        const checksum = await computeFileChecksum(file);
        const canUpload = await confirmDuplicateUpload(checksum);
        if (!canUpload) {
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

    return (
        <div className={classes.item}>
            <FileImage mimeType={content.mimeType} width={32} style={{ color: 'var(--ink-soft)' }} />
            <Group className={classes.details}>
                <Stack gap={4}>
                    <Group gap="xs" wrap="nowrap">
                        <If condition={canRead}>
                            <Text fw={700} component="a" onClick={openReader} style={{ cursor: 'pointer' }}>
                                {content.fileName}
                            </Text>
                        </If>
                        <If condition={!canRead}>
                            <Text fw={700} component={Link} to={content.links.download} target="_blank" rel="noreferrer">
                                {content.fileName}
                            </Text>
                        </If>
                        <If condition={isDuplicate}>
                            <Tooltip label={t('book.files.duplicateWarning')}>
                                <IconAlert height={16} style={{ color: 'var(--mantine-color-yellow-6)' }} />
                            </Tooltip>
                        </If>
                    </Group>
                    <If condition={content.checksum}>
                        <CopyButton value={content.checksum} timeout={1500}>
                            {({ copied, copy }) => (
                                <Tooltip label={copied ? t('book.files.checksum.copied') : content.checksum} withArrow>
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
                <ActionIcon.Group>
                    <If condition={canRead}>
                        <Tooltip label={t('book.actions.viewFile.title')}>
                            <ActionIcon onClick={openReader} variant='transparent' size='lg'>
                                <IconReaderText height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={content.links.update}>
                        <Tooltip label={t('book.actions.addFile.title')}>
                            <FileButton onChange={uploadFile}
                                accept={[IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE, EPUB_MIME_TYPE]}>
                                {(props) => <ActionIcon {...props} disabled={isUpdating} variant='transparent' size='lg'>
                                    <IconUploadDocument height={16} />
                                </ActionIcon>}
                            </FileButton>
                        </Tooltip>
                    </If>
                    <If condition={content.links.update}>
                        <Tooltip label={t('book.actions.downloadFile.title')}>
                            <ActionIcon component={Link} to={content.links.download} target="_blank" rel="noreferrer" variant='transparent' size='lg'>
                                <IconDownloadDocument height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={book.links.update && content.mimeType === "application/pdf"}>
                        <SetCoverButton libraryId={libraryId} bookId={book.id} file={content} t={t} variant='transparent' size='lg' />
                    </If>
                    <If condition={book && content.links.update}>
                        <Tooltip label={t('book.actions.processAndSave.title')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/books/${book.id}/files/${content.id}/process`} variant='transparent' size='lg'>
                                <IconProcessDocument height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={content.links.delete}>
                        <FileDeleteButton content={content} t={t} type='actionIcon' variant='transparent' size='lg' />
                    </If>
                </ActionIcon.Group>
            </Group>
        </div>
    );
};


BookFileListItem.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    isDuplicate: PropTypes.bool,
    book: PropTypes.shape({
        id: PropTypes.number,
        links: PropTypes.shape({
            update: PropTypes.string,
        }),
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            checksum: PropTypes.string,
        })),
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

export default BookFileListItem;
