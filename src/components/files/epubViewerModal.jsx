import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// UI library imports
import { Modal, LoadingOverlay } from '@mantine/core';
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { fetchFileArrayBuffer } from '@/utils/fetchFileArrayBuffer';
import { error as showError } from '@/utils/notifications';

//---------------------------------
const EpubViewerModal = ({ opened, onClose, fileUrl, fileName, errorMessage, sourceType = 'epub' }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!opened || !fileUrl) {
            setData(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        fetchFileArrayBuffer(fileUrl)
            .then((buffer) => {
                if (!cancelled) setData(buffer);
            })
            .catch((e) => {
                console.error(e);
                if (!cancelled) {
                    showError({ message: errorMessage });
                    onClose();
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [opened, fileUrl]);

    return (
        <Modal opened={opened} onClose={onClose} fullScreen title={fileName} padding={0}>
            <LoadingOverlay visible={loading} zIndex={1000} overlayProps={{ radius: 'sm', blur: 2 }} />
            {data && (
                <Reader
                    source={{ type: sourceType, data }}
                    bookInfo={{ title: fileName }}
                    showCloseButton
                    onClose={onClose}
                    onError={(e) => {
                        console.error(e);
                        showError({ message: errorMessage });
                    }}
                />
            )}
        </Modal>
    );
};

EpubViewerModal.propTypes = {
    opened: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    fileUrl: PropTypes.string,
    fileName: PropTypes.string,
    errorMessage: PropTypes.string,
    sourceType: PropTypes.oneOf(['epub', 'pdf']),
};

export default EpubViewerModal;
