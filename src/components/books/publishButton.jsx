import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';

// Ui Library Impports
import { ActionIcon, Button, Divider, Group, LoadingOverlay, Modal, ScrollArea, Stack, Switch, Text, Tooltip } from "@mantine/core";
import { useDisclosure } from '@mantine/hooks';

// Local imports
import { IconPublisher } from '@/components/icons';
import { usePublishBookMutation, useUpdateBookMutation } from '@/store/slices/books.api';
import If from '@/components/if';
import { BookStatus, ProcessStatus } from '@/models';
import { success, error, warning } from '@/utils/notifications';
import PublishOutputSelect from '@/components/publishOutputSelect';
import BookTemplateSelect from './bookTemplateSelect';
import RequestList from '@/components/requestList';

//---------------------------------------

// Sentinel sent when no output file was selected: merges chapters without generating a file.
const NO_OUTPUT_TYPE = 'None';

const PublishButton = ({ libraryId, book, onPublished = () => { }, iconOnly = false, ...props }) => {
    const { t } = useTranslation();
    const [opened, { open, close: closeModal }] = useDisclosure(false);
    const [updateStatus, setUpdateStatus] = useState(false);
    const [publishFilesOnly, setPublishFilesOnly] = useState(false);
    const [outputTypes, setOutputTypes] = useState([]);
    const [templateId, setTemplateId] = useState(null);
    const [conflictMessage, setConflictMessage] = useState(null);
    const [conflictIndex, setConflictIndex] = useState(null);
    const [requests, setRequests] = useState([]);

    const publishTypeLabels = {
        'application/msword': t('book.actions.publish.publishTypes.Word'),
        'application/epub+zip': t('book.actions.publish.publishTypes.Epub'),
        'text/plain': t('book.actions.publish.publishTypes.Text'),
        'text/markdown': t('book.actions.publish.publishTypes.Markdown'),
    };

    const openModal = () => {
        setPublishFilesOnly(book.status === BookStatus.Published);
        setRequests([]);
        setConflictMessage(null);
        setConflictIndex(null);
        open();
    };

    const [publishBook, { isLoading: isPublishing }] = usePublishBookMutation();
    const [updateBook, { isLoading: isUpdating }] = useUpdateBookMutation();

    const isBusy = useMemo(() => isPublishing || isUpdating, [isPublishing, isUpdating]);
    const close = () => {
        setConflictMessage(null);
        closeModal();
    }

    const updateRequest = (queueRequests, request, status) => {
        request.status = status;
        setRequests([...queueRequests]);
    }

    const runQueue = async (queueRequests, startIndex, confirmOverwriteFirst) => {
        for (let i = startIndex; i < queueRequests.length; i++) {
            const request = queueRequests[i];
            updateRequest(queueRequests, request, ProcessStatus.InProcess);

            const confirmOverwrite = i === startIndex && confirmOverwriteFirst;
            const result = await publishBook({
                book, payload: {
                    outputType: request.data,
                    onlyPublishFile: publishFilesOnly,
                    templateId,
                    confirmOverwrite
                }
            });

            if (result.error) {
                if (result.error.status === 409) {
                    setConflictMessage(result.error.data?.message ?? t("book.actions.publish.conflictTitle"));
                    setConflictIndex(i);
                    return;
                }

                updateRequest(queueRequests, request, ProcessStatus.Failed);
                continue;
            }

            if (result.data?.warnings?.length) {
                warning({ title: t("book.actions.publish.warningTitle"), message: result.data.warnings.join(' ') });
            }

            updateRequest(queueRequests, request, ProcessStatus.Completed);
        }

        setConflictMessage(null);
        setConflictIndex(null);

        const hasFailure = queueRequests.some(r => r.status === ProcessStatus.Failed);
        if (hasFailure) {
            error({ message: t("book.actions.publish.error") });
            return;
        }

        if (updateStatus) {
            await updateBook({ libraryId, bookId: book.id, payload: { ...book, status: BookStatus.Published } }).unwrap();
        }

        success({ message: t("book.actions.publish.success") });
        onPublished();
    }

    const onPublish = async () => {
        try {
            const types = outputTypes.length ? outputTypes : [NO_OUTPUT_TYPE];
            const queueRequests = types.map((type, index) => ({ id: index, status: ProcessStatus.Pending, data: type }));
            setRequests(queueRequests);
            await runQueue(queueRequests, 0, false);
        }
        catch (e) {
            console.error(e)
            error({ message: t("book.actions.publish.error") })
        };
    }

    const onConfirmOverwrite = async () => {
        try {
            await runQueue(requests, conflictIndex, true);
        }
        catch (e) {
            console.error(e)
            error({ message: t("book.actions.publish.error") })
        };
    }

    return (<>
        <Modal opened={opened} onClose={close} title={t("book.actions.publish.title")}
            closeOnEscape={!isBusy}
            closeButtonProps={{ disabled: isBusy }}>
            <LoadingOverlay visible={isBusy} loaderProps={{ children: t("book.actions.publish.busyMessage") }} />
            <Stack gap="lg">
                <Text>{t("book.actions.publish.message", { title: book.title })}</Text>
                <If condition={book.status !== BookStatus.Published} >
                    <Switch label={t('book.actions.publish.updateBookStatus')}
                        checked={updateStatus}
                        onChange={(event) => setUpdateStatus(event.currentTarget.checked)} />
                </If>
                <Switch label={t('book.actions.publish.publishFilesOnly')}
                    checked={publishFilesOnly}
                    onChange={(event) => setPublishFilesOnly(event.currentTarget.checked)} />
                <PublishOutputSelect t={t}
                    label={t('book.actions.publish.outputTypes.label')}
                    placeholder={t('book.actions.publish.outputTypes.placeholder')}
                    value={outputTypes}
                    onChange={setOutputTypes} />
                <If condition={outputTypes.includes('application/msword')}>
                    <BookTemplateSelect libraryId={libraryId}
                        label={t('book.actions.publish.template.label')}
                        placeholder={t('book.actions.publish.template.placeholder')}
                        value={templateId}
                        onChange={setTemplateId} />
                </If>
                <If condition={!!conflictMessage}>
                    <Stack gap="xs">
                        <Text c="red" fw={600}>{t('book.actions.publish.conflictTitle')}</Text>
                        <Text>{conflictMessage}</Text>
                        <Button color="red" onClick={onConfirmOverwrite} loading={isBusy}>
                            {t('book.actions.publish.conflictConfirm')}
                        </Button>
                    </Stack>
                </If>
                <Divider />
                <Group justify='space-between'>
                    <Button onClick={onPublish} loading={isBusy}>{t('actions.yes')}</Button>
                    <Button variant='default' disabled={isBusy} onClick={close}>{t('actions.no')}</Button>
                </Group>
                <If condition={requests.length > 0}>
                    <ScrollArea.Autosize mah={220} type="auto">
                        <RequestList
                            requests={requests}
                            itemTitleFunc={(type) => publishTypeLabels[type] ?? t('book.actions.publish.publishTypes.None')} />
                    </ScrollArea.Autosize>
                </If>
            </Stack>
        </Modal >
        <If condition={iconOnly}>
            <Tooltip label={t('book.actions.publish.title')}>
                <ActionIcon
                    {...props}
                    aria-label={t('book.actions.publish.title')}
                    onClick={openModal}
                    disabled={book && book.links && !book.links.publish}
                    loading={isPublishing}>
                    <IconPublisher height={16} style={{ color: 'var(--mantine-color-green-6)' }} />
                </ActionIcon>
            </Tooltip>
        </If>
        <If condition={!iconOnly}>
            <Button
                {...props}
                aria-label="publish"
                onClick={openModal}
                disabled={book && book.links && !book.links.publish}
                loading={isPublishing}
                leftSection={<IconPublisher />}>
                {t('book.actions.publish.title')}
            </Button>
        </If>
    </>
    );
}

PublishButton.propTypes = {
    libraryId: PropTypes.any,
    book: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        status: PropTypes.string,
        links: PropTypes.shape({
            publish: PropTypes.string,
        }),
    }),
    onPublished: PropTypes.func,
    iconOnly: PropTypes.bool,
};


export default PublishButton;
