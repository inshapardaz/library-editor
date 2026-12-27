import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from 'react-router-dom';

// UI Library Imports
import { ActionIcon, Button, Stack, Tooltip } from "@mantine/core";

// Local Imports
import { IconReaderText, IconReaderImage, IconEdit, IconDelete } from '@/components/icons';
import If from '@/components/if';
import SplitButton from '@/components/splitButton';
import PublishButton from './publishButton';
import BookDeleteButton from './bookDeleteButton';
import isEpubFile from '@/components/files/isEpubFile';
import isPdfFile from '@/components/files/isPdfFile';
import { useGetBookChaptersQuery } from '@/store/slices/books.api';

//------------------------------------------------------

const BookActionsCard = ({ libraryId, book }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // A book can have chapter records (titles/structure added while digitizing)
    // before any of them actually have typed content - chapterCount alone isn't
    // enough to know the book is readable as text, so check the chapters' own
    // content too.
    const { data: chapters } = useGetBookChaptersQuery({
        libraryId,
        bookId: book?.id
    }, { skip: !book?.id || !(book?.chapterCount > 0) });
    const hasChapterContent = useMemo(() => chapters?.data?.some(c => c.contents?.length > 0) ?? false, [chapters]);

    if (!book) {
        return null;
    }

    const hasEpub = book.contents?.some(isEpubFile);
    const hasPdf = book.contents?.some(isPdfFile);

    // Order here is also the default/preferred read method: whichever is
    // available first becomes readOptions[0], used as the main button/action.
    const readOptions = [];
    if (hasEpub) {
        readOptions.push({
            key: 'epub',
            label: t('book.actions.read.epub'),
            icon: <IconReaderText />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook?mode=epub`),
        });
    }
    if (hasPdf) {
        readOptions.push({
            key: 'pdf',
            label: t('book.actions.read.pdf'),
            icon: <IconReaderText />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook?mode=pdf`),
        });
    }
    if (hasChapterContent) {
        readOptions.push({
            key: 'ebook',
            label: t('book.actions.read.ebook'),
            icon: <IconReaderText />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook?mode=markdown`),
        });
    }
    if (book.pageCount > 0) {
        readOptions.push({
            key: 'pages',
            label: t('book.actions.read.pages'),
            icon: <IconReaderImage />,
            onClick: () => navigate(`/libraries/${libraryId}/books/${book.id}/ebook?mode=pages`),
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
