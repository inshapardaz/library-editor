import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

// UI library imports
import { Group, Text } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE } from '@mantine/dropzone';
import { modals } from '@mantine/modals';

// Local imports
import { useAddBookContentMutation } from '@/store/slices/books.api';
import DataView from '@/components/dataView';
import BookFileListItem from './bookFileListItem';
import AddFileListItem from './addFileListItem';
import { IconUploadDocument } from '@/components/icons';
import { error, success } from '@/utils/notifications';
import { computeFileChecksum } from '@/utils';
import If from '@/components/if';
import { EPUB_MIME_TYPE } from '@/components/files/isEpubFile';
import classes from './items.module.css';
//------------------------------------------------------

const ADD_FILE_ITEM_ID = '__add-file__';
const ALLOWED_UPLOAD_MIME_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", EPUB_MIME_TYPE];

const BookFilesList = ({ libraryId, book, isLoading }) => {
    const { t } = useTranslation();
    const [isDragActive, setIsDragActive] = useState(false);

    //--- Data operations -------------------------
    const [addBookContent, { isLoading: isAdding }] = useAddBookContentMutation();

    const checksums = useMemo(() => {
        const counts = new Map();
        (book?.contents ?? []).forEach(content => {
            if (content.checksum) {
                counts.set(content.checksum, (counts.get(content.checksum) ?? 0) + 1);
            }
        });
        return counts;
    }, [book?.contents]);

    const duplicateChecksums = useMemo(() =>
        new Set([...checksums.entries()].filter(([, count]) => count > 1).map(([checksum]) => checksum)),
        [checksums]);

    const confirmDuplicateUpload = (checksum) => new Promise((resolve) => {
        if (!checksum || !checksums.has(checksum)) {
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

    const uploadFile = async (files) => {
        setIsDragActive(false);
        const file = files[0];
        const isAllowed = ALLOWED_UPLOAD_MIME_TYPES.includes(file.type);
        if (!isAllowed) {
            error({ message: t("book.actions.addFile.invalidFileTypeError") });
            return;
        }

        const checksum = await computeFileChecksum(file);
        const canUpload = await confirmDuplicateUpload(checksum);
        if (!canUpload) {
            return;
        }

        addBookContent({ book: book, payload: file, language: 'en' }).unwrap()
            .then(() => success({ message: t("book.actions.addFile.success") }))
            .catch((e) => {
                console.error(e)
                error({ message: t("book.actions.addFile.error") });
            });
    }
    //------------------------------------------------------

    const data = book && book.contents ? [...book.contents, { id: ADD_FILE_ITEM_ID }] : null;

    return <Dropzone
        onDrop={uploadFile}
        onReject={() => {
            setIsDragActive(false);
            error({ message: t("book.actions.addFile.invalidFileTypeError") });
        }}
        onDragEnter={() => setIsDragActive(true)}
        onDragLeave={() => setIsDragActive(false)}
        activateOnClick={false}
        enablePointerEvents
        maxSize={100 * 1024 ** 2}
        accept={[IMAGE_MIME_TYPE, PDF_MIME_TYPE, MS_WORD_MIME_TYPE, EPUB_MIME_TYPE]}
        className={classes.listDropzone}
    >
        <If condition={isDragActive}>
            <Group justify="center" gap="sm" className={classes.dropOverlay}>
                <IconUploadDocument height={28} style={{ color: 'var(--mantine-color-accent-6)' }} />
                <Text fw={700} c="accent">{t('book.files.upload.title')}</Text>
            </Group>
        </If>
        <DataView
            emptyText={t('book.files.empty.title')}
            dataSource={data ? { data } : null}
            isFetching={Boolean(isLoading || isAdding)}
            showViewToggle={false}
            defaultViewType="list"
            viewToggleKey="book-file-list"
            showPagination={false}
            listItemRender={(content, index) => content.id === ADD_FILE_ITEM_ID
                ? <AddFileListItem key="add-file" t={t} onUpload={uploadFile} isUploading={isAdding} />
                : <BookFileListItem t={t}
                    libraryId={libraryId}
                    book={book}
                    key={content.id}
                    index={index}
                    content={content}
                    isDuplicate={Boolean(content.checksum) && duplicateChecksums.has(content.checksum)}
                />}
            showSearch={false}
        />
    </Dropzone>
}

BookFilesList.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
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

export default BookFilesList;
