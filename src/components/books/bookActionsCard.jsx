import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';

// UI Library Imports
import { ActionIcon, Button, Stack, Tooltip } from "@mantine/core";

// Local Imports
import { IconReaderText, IconReaderImage, IconEdit, IconDelete } from '@/components/icons';
import If from '@/components/if';
import SplitButton from '@/components/splitButton';
import PublishButton from './publishButton';
import BookDeleteButton from './bookDeleteButton';
import EpubViewerModal from '@/components/files/epubViewerModal';
import isEpubFile from '@/components/files/isEpubFile';

//------------------------------------------------------

const BookActionsCard = ({ libraryId, book }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [epubOpened, { open: openEpub, close: closeEpub }] = useDisclosure(false);

    if (!book) {
        return null;
    }

    const epubContent = book.contents?.find(isEpubFile);

    const readOptions = [];
    if (book.chapterCount > 0) {
        readOptions.push({
            key: 'ebook',
            label: t('book.actions.read.ebook'),
            icon: <IconReaderText />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook`),
        });
    }
    if (book.pageCount > 0) {
        readOptions.push({
            key: 'pages',
            label: t('book.actions.read.pages'),
            icon: <IconReaderImage />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/read`),
        });
    }
    if (epubContent != null) {
        readOptions.push({
            key: 'epub',
            label: t('book.actions.read.epub'),
            icon: <IconReaderText />,
            onClick: openEpub,
        });
    }

    return (<Stack>
        <If condition={readOptions.length === 1}>
            <Button size="md" fullWidth leftSection={readOptions[0]?.icon} onClick={readOptions[0]?.onClick}>
                {readOptions[0]?.label}
            </Button>
        </If>

        <If condition={readOptions.length > 1}>
            <SplitButton
                fullWidth
                size={42}
                button={<Button size="md" leftSection={readOptions[0]?.icon} onClick={readOptions[0]?.onClick}>{t('book.actions.read.title')}</Button>}
                options={readOptions}
            />
        </If>

        <If condition={readOptions.length > 0}>
            <EpubViewerModal
                opened={epubOpened}
                onClose={closeEpub}
                fileUrl={epubContent?.links?.download}
                fileName={epubContent?.fileName}
                errorMessage={t('book.actions.viewFile.error')}
            />
        </If>

        <ActionIcon.Group w="100%">
            <If condition={book.links.update}>
                <Tooltip label={t('actions.edit')}>
                    <ActionIcon size="xl" variant='default' style={{ flex: 1 }} component={Link} to={`/libraries/${libraryId}/books/${book.id}/edit`} aria-label={t('actions.edit')}>
                        <IconEdit height={16} />
                    </ActionIcon>
                </Tooltip>
            </If>

            <If condition={book.chapterCount > 0 || book.pageCount > 0}>
                <PublishButton iconOnly size="xl" variant='default' style={{ flex: 1 }} libraryId={libraryId} book={book} />
            </If>

            <If condition={book.links.delete}>
                <BookDeleteButton type="actionIcon" size="xl" variant='default' style={{ flex: 1 }} icon={<IconDelete height={16} style={{ color: 'var(--mantine-color-red-6)' }} />} t={t} book={book} onDeleted={() => navigate(`/libraries/${libraryId}/books/`)} />
            </If>
        </ActionIcon.Group>
    </Stack>);
};

BookActionsCard.propTypes = {
    libraryId: PropTypes.string,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        pageCount: PropTypes.number,
        chapterCount: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            bookId: PropTypes.number,
            fileName: PropTypes.string,
            mimeType: PropTypes.string,
            language: PropTypes.string,
            links: PropTypes.shape({
                download: PropTypes.string,
            }),
        })),
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
        }),
    })
};

export default BookActionsCard;
