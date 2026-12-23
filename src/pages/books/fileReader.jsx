import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// UI library import
import { ActionIcon, Breadcrumbs, Button, Container, rem, Skeleton, Stack } from "@mantine/core";
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { useGetBookQuery } from '@/store/slices/books.api';
import Error from '@/components/error';
import { IconBook, IconFullScreen, IconFullScreenExit } from '@/components/icons';
import isEpubFile from '@/components/files/isEpubFile';
import { fetchFileArrayBuffer } from '@/utils/fetchFileArrayBuffer';
import { error as showError } from '@/utils/notifications';
import useFullscreen from '@/hooks/useFullscreen';
import classes from './fileReader.module.css'
//------------------------------------------------------

const FileReaderPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { ref, toggle, fullscreen } = useFullscreen();
    const { libraryId, bookId, fileId } = useParams();

    const [data, setData] = useState(null);
    const [loadingFile, setLoadingFile] = useState(false);
    const [fileError, setFileError] = useState(false);

    const {
        data: book,
        error: errorLoadingBook,
        isFetching: loadingBook,
        refetch: refetchBook
    } = useGetBookQuery({
        libraryId,
        bookId
    });

    const content = useMemo(() => book?.contents?.find(x => x.id == fileId), [book?.contents, fileId]);
    const isEpub = useMemo(() => isEpubFile(content), [content]);
    const isPdf = content?.mimeType === 'application/pdf';
    const sourceType = isEpub ? 'epub' : 'pdf';

    const loadFile = () => {
        if (!content?.links?.download) return;

        let cancelled = false;
        setFileError(false);
        setLoadingFile(true);
        fetchFileArrayBuffer(content.links.download)
            .then((buffer) => {
                if (!cancelled) setData(buffer);
            })
            .catch((e) => {
                console.error(e);
                if (!cancelled) setFileError(true);
            })
            .finally(() => {
                if (!cancelled) setLoadingFile(false);
            });

        return () => {
            cancelled = true;
        };
    };

    useEffect(loadFile, [content?.links?.download]);

    if (loadingBook || loadingFile) {
        return (<Container fluid mt="sm">
            <Stack>
                {
                    Array(20).fill(1).map((e, index) => <Skeleton key={index} height={rem(24)} radius="md" />)
                }
            </Stack>
        </Container>);
    }

    if (errorLoadingBook || (content && !isEpub && !isPdf) || !content) {
        return (<Container fluid mt="sm">
            <Error title={t('book.error.loading.title')}
                detail={t('book.error.loading.detail')}
                onRetry={refetchBook} />
        </Container>);
    }

    if (fileError) {
        return (<Container fluid mt="sm">
            <Error title={t('book.actions.viewFile.title')}
                detail={t('book.actions.viewFile.error')}
                onRetry={loadFile} />
        </Container>);
    }

    const items = [
        (<Button variant="transparent" color="accent" size="compact-sm" component={Link} to={`/libraries/${libraryId}/books/${book.id}?section=files`} leftSection={<IconBook />} key='book'>
            {book.title}
        </Button>),
        (<Button variant="transparent" color="accent" size="compact-sm" key="file">
            {content.fileName}
        </Button>),
    ]

    return (<Container fluid ref={ref} className={classes.reader}>
        <div className={classes.header}>
            <Breadcrumbs>{items}</Breadcrumbs>
        </div>
        <div className={classes.contents}>
            {data && (
                <Reader
                    source={{ type: sourceType, data }}
                    bookInfo={{ title: content.fileName }}
                    showCloseButton
                    onClose={() => navigate(`/libraries/${libraryId}/books/${book.id}?section=files`)}
                    onError={(e) => {
                        console.error(e);
                        showError({ message: t('book.actions.viewFile.error') });
                    }}
                />
            )}
        </div>
        <ActionIcon onClick={toggle} size={36} variant="default" style={{ position: 'fixed', bottom: 'var(--mantine-spacing-md)', insetInlineEnd: 'var(--mantine-spacing-md)' }}>
            {fullscreen ? <IconFullScreenExit /> : <IconFullScreen />}
        </ActionIcon>
    </Container>)
}

export default FileReaderPage;
