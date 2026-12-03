import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';

// UI library imports
import { Modal, LoadingOverlay } from '@mantine/core';
import { Reader } from '@inshapardaz/qari/components/Reader';

// Local imports
import { API_URL } from '@/config';
import { axiosPrivate, axiosPublic } from '@/utils/axios.helpers';
import { error as showError } from '@/utils/notifications';

//---------------------------------
const fetchEpubArrayBuffer = async (url) => {
    const client = url.startsWith(API_URL) ? axiosPrivate : axiosPublic;
    const response = await client({
        url,
        method: 'GET',
        responseType: 'arraybuffer',
    });
    return response.data;
};

const EpubViewerModal = ({ opened, onClose, fileUrl, fileName, errorMessage }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!opened || !fileUrl) {
            setData(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        fetchEpubArrayBuffer(fileUrl)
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
                    source={{ type: 'epub', data }}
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
};

export default EpubViewerModal;
