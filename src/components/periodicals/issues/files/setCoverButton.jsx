import PropTypes from 'prop-types';
import { useState } from 'react';

// Ui Library Imports
import { Button, LoadingOverlay, Text, Tooltip } from '@mantine/core';
import { modals } from '@mantine/modals';

// Local imports
import { error, success } from '@/utils/notifications';
import { IconSetImage } from '@/components/icons';
import { dataURItoBlob, getTitlePage, downloadPdf } from '@/utils';
import { useUpdateIssueImageMutation } from '@/store/slices/issues.api';

//---------------------------------
const SetCoverButton = ({ libraryId, periodicalId, volumeNumber, issueNumber, file, t, onComplete = () => { }, ...props }) => {
    const [busy, setBusy] = useState(false);
    const [updateIssueImage] = useUpdateIssueImageMutation();

    const setIssueCover = async () => {
        setBusy(true);
        try {
            const fileContent = await downloadPdf(file.links.download);
            const img = await getTitlePage(fileContent);
            await updateIssueImage({ libraryId, periodicalId, volumeNumber, issueNumber, payload: dataURItoBlob(img) }).unwrap();
            if (onComplete) {
                onComplete();
            }
            success({ message: t("issue.actions.setCover.success") })
            modals.closeAll();
        }
        catch (e) {
            console.error(e);
            error({ message: t("issue.actions.setCover.error") })
        }
        finally {
            setBusy(false);
        }
    };

    const openSetCoverModal = () =>
        modals.openConfirmModal({
            title: t("issue.actions.setCover.title"),
            centered: true,
            children: (
                <>
                    <LoadingOverlay visible={busy} zIndex={1000} overlayProps={{ radius: "sm", blur: 2 }} />
                    <Text size="sm">
                        {t("issue.actions.setCover.message")}
                    </Text>
                </>
            ),
            confirmProps: { loading: busy },
            cancelProps: { loading: busy },
            closeOnConfirm: false,
            onConfirm: setIssueCover,
        });

    return (
        <Tooltip label={t("issue.actions.setCover.title")}>
            <Button {...props}
                onClick={openSetCoverModal}>
                <IconSetImage height={14} />
            </Button>
        </Tooltip>

    );
}

SetCoverButton.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.any,
    volumeNumber: PropTypes.number,
    issueNumber: PropTypes.number,
    file: PropTypes.shape({
        links: PropTypes.shape({
            download: PropTypes.string.isRequired
        }).isRequired
    }).isRequired,
    t: PropTypes.any,
    onComplete: PropTypes.func,
};

export default SetCoverButton;
