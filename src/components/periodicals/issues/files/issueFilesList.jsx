import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Group, Text } from '@mantine/core';
import { Dropzone, PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';
import { modals } from '@mantine/modals';

// Local imports
import { useAddIssueContentMutation } from '@/store/slices/issues.api';
import DataView from '@/components/dataView';
import IssueFileListItem from './issueFileListItem';
import AddFileListItem from './addFileListItem';
import { IconUploadDocument } from '@/components/icons';
import { error, success } from '@/utils/notifications';
import { computeFileChecksum } from '@/utils';
import If from '@/components/if';
import classes from './items.module.css';
//------------------------------------------------------

const ADD_FILE_ITEM_ID = '__add-file__';
const ALLOWED_UPLOAD_MIME_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

const IssueFilesList = ({ libraryId, issue, isLoading }) => {
    const { t } = useTranslation();
    const [isDragActive, setIsDragActive] = useState(false);

    //--- Data operations -------------------------
    const [addIssueContent, { isLoading: isAdding }] = useAddIssueContentMutation();

    const checksums = useMemo(() => {
        const counts = new Map();
        (issue?.contents ?? []).forEach(content => {
            if (content.checksum) {
                counts.set(content.checksum, (counts.get(content.checksum) ?? 0) + 1);
            }
        });
        return counts;
    }, [issue?.contents]);

    const duplicateChecksums = useMemo(() =>
        new Set([...checksums.entries()].filter(([, count]) => count > 1).map(([checksum]) => checksum)),
        [checksums]);

    const confirmDuplicateUpload = (checksum) => new Promise((resolve) => {
        if (!checksum || !checksums.has(checksum)) {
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

    const uploadFile = async (files) => {
        setIsDragActive(false);
        const file = files[0];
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

        addIssueContent({ issue, payload: file, language: 'en' }).unwrap()
            .then(() => success({ message: t("issue.actions.addFile.success") }))
            .catch((e) => {
                console.error(e)
                error({ message: t("issue.actions.addFile.error") });
            });
    }
    //------------------------------------------------------

    const data = issue && issue.contents ? [...issue.contents, { id: ADD_FILE_ITEM_ID }] : null;

    return <Dropzone
        onDrop={uploadFile}
        onReject={() => {
            setIsDragActive(false);
            error({ message: t("issue.actions.addFile.invalidFileTypeError") });
        }}
        onDragEnter={() => setIsDragActive(true)}
        onDragLeave={() => setIsDragActive(false)}
        activateOnClick={false}
        enablePointerEvents
        maxSize={100 * 1024 ** 2}
        accept={[PDF_MIME_TYPE, MS_WORD_MIME_TYPE]}
        className={classes.listDropzone}
    >
        <If condition={isDragActive}>
            <Group justify="center" gap="sm" className={classes.dropOverlay}>
                <IconUploadDocument height={28} style={{ color: 'var(--mantine-color-accent-6)' }} />
                <Text fw={700} c="accent">{t('issue.files.upload.title')}</Text>
            </Group>
        </If>
        <DataView
            emptyText={t('issue.files.empty.title')}
            dataSource={data ? { data } : null}
            isFetching={Boolean(isLoading || isAdding)}
            showViewToggle={false}
            defaultViewType="list"
            viewToggleKey="issue-file-list"
            showPagination={false}
            listItemRender={(content, index) => content.id === ADD_FILE_ITEM_ID
                ? <AddFileListItem key="add-file" t={t} onUpload={uploadFile} isUploading={isAdding} />
                : <IssueFileListItem t={t}
                    libraryId={libraryId}
                    issue={issue}
                    key={content.id}
                    index={index}
                    content={content}
                    isDuplicate={Boolean(content.checksum) && duplicateChecksums.has(content.checksum)}
                />}
            showSearch={false}
        />
    </Dropzone>
}

IssueFilesList.propTypes = {
    libraryId: PropTypes.string,
    issue: PropTypes.shape({
        id: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            name: PropTypes.string,
            checksum: PropTypes.string,
        })),
        links: PropTypes.shape({
            image: PropTypes.string,
        })
    }),
    isLoading: PropTypes.bool
};

export default IssueFilesList;
