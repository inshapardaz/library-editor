import PropTypes from 'prop-types';
import { cloneElement, isValidElement, useCallback, useState } from "react";
import { useEffect } from "react";

// Ui Library imports
import { Button, Divider, Drawer, Modal, ScrollArea, Stack, Tooltip } from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';

// Local imports
import { ProcessStatus } from "@/models";
import { error, success } from '@/utils/notifications';
import RequestList from '@/components/requestList';
// -------------------------------------------

const BatchActionDrawer = ({
    title,
    icon,
    tooltip,
    tooltipOpenDelay,
    buttonType,
    buttonColor,
    buttonSize,
    buttonStyle,
    fullWidth,
    disabled,
    sliderTitle,
    position = 'right',
    size = 'sm',
    presentation = 'drawer',
    // Called when ok button pressed. If returns false or null, it will do nothing.
    // Return payload for requests and it will call mutation with it
    // if payload is a function, this function will be called for each call to api and response from this function
    // will be sent as payload. Request data would be passed to the function
    // Do any validation on this callback if needed
    onOkFunc = () => { },
    onShow = () => { },
    onClose = () => { },
    onSuccess = () => { },
    errorMessage,
    successMessage,
    busy,
    listTitle,
    items,
    itemTitleFunc,
    itemDescriptionFunc,
    // Mutation to be called. Mutation must take parameter like following:
    //  { requests, payload, onProgress }
    // - requests : this is the list of request objects to make,
    //   structure of request is { status: ProcessStatus.Pending,id: 1, data: { text : 'some text' } }
    // - payload :  this is the payload to be sent as part of request
    //   if this is a callback it will be called with the request data and must return the payload for request for that particular object else payload object is sent.
    // - onProgress : callback called for each item when its progress status for request is changed. Parameter is request object with updated status
    mutation,
    t,
    children,
}) => {
    const [opened, { open, close }] = useDisclosure(false);
    const [requests, setRequests] = useState([]);
    const isMobile = useMediaQuery('(max-width: 48em)');

    const onShowDrawer = () => {
        open(true);
        onShow();
    }
    const onCloseDrawer = useCallback(() => {
        close();
        if (onClose) {
            onClose();
        }
    }, [close, onClose]);

    const onProgress = useCallback((request) => {
        let newRequests = [...requests];
        let index = newRequests.findIndex(x => x.id === request.id);
        if (index === -1) return;
        if (request.status) {
            newRequests[index].status = request.status;
        }

        setRequests(newRequests);
    }, [requests]);

    const onSubmit = useCallback(async () => {
        try {
            var payload = await onOkFunc();

            if (!payload) {
                return;
            }

            if (mutation) {
                await mutation({ requests, payload, onProgress })
            }

            const hasFailure = requests.find(x => x.status == ProcessStatus.Failed);

            if (hasFailure) {
                if (errorMessage) {
                    error({ message: errorMessage });
                }
            } else {
                if (successMessage) {
                    success({ message: successMessage })
                }

                onCloseDrawer();
                onSuccess();
            }
        }
        catch (e) {
            console.error(e);
            if (errorMessage) {
                error({ message: errorMessage });
            }
        }
    }, [errorMessage, mutation, onCloseDrawer, onOkFunc, onProgress, onSuccess, requests, successMessage]);

    useEffect(() => {
        if (busy) return;
        if (items) {
            let mappedRequests = items.map((item, index) => ({
                status: ProcessStatus.Pending,
                id: index,
                data: item
            }));

            setRequests(mappedRequests);
        }
    }, [open, items, busy]);

    const fillRemainingSpace = presentation === 'modal' && isMobile;

    const body = (
        <Stack style={fillRemainingSpace ? {
            width: '100%',
            height: '100%',
            flex: 1,
            minHeight: 0,
        } : {
            width: '100%',
        }}
        >
            {title}
            {children}
            <Button type="primary" onClick={onSubmit} disabled={busy}>
                {t('actions.ok')}
            </Button>
            <Divider />
            {fillRemainingSpace ? (
                <ScrollArea style={{ flex: 1, minHeight: 0 }} type="auto">
                    <RequestList
                        title={listTitle}
                        requests={requests}
                        itemTitleFunc={itemTitleFunc}
                        itemDescription={itemDescriptionFunc} />
                </ScrollArea>
            ) : (
                <ScrollArea.Autosize mah={300} type="auto">
                    <RequestList
                        title={listTitle}
                        requests={requests}
                        itemTitleFunc={itemTitleFunc}
                        itemDescription={itemDescriptionFunc} />
                </ScrollArea.Autosize>
            )}
        </Stack>
    );

    const displayIcon = disabled && isValidElement(icon)
        ? cloneElement(icon, { style: { ...icon.props.style, color: 'var(--mantine-color-dimmed)' } })
        : icon;

    return (
        <>
            <Tooltip label={tooltip} openDelay={tooltipOpenDelay}>
                <Button
                    variant={buttonType}
                    color={buttonColor}
                    size={buttonSize}
                    style={buttonStyle}
                    fullWidth={fullWidth}
                    onClick={onShowDrawer}
                    disabled={disabled}
                    leftSection={title ? displayIcon : null}
                >
                    {title ? title : displayIcon}
                </Button>
            </Tooltip>
            {presentation === 'modal' ? (
                <Modal
                    title={sliderTitle}
                    opened={opened}
                    onClose={onCloseDrawer}
                    size={size}
                    centered={!isMobile}
                    fullScreen={isMobile}
                    withCloseButton={!busy}
                    closeOnClickOutside={!busy}
                    styles={isMobile ? {
                        content: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
                        body: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' },
                    } : undefined}>
                    {body}
                </Modal>
            ) : (
                <Drawer
                    title={sliderTitle}
                    position={position}
                    opened={opened}
                    onClose={onCloseDrawer}
                    size={size}
                    withCloseButton={!busy}
                    closeOnClickOutside={!busy}>
                    {body}
                </Drawer>
            )}
        </>);
};

BatchActionDrawer.propTypes = {
    title: PropTypes.string,
    icon: PropTypes.node,
    tooltip: PropTypes.string,
    tooltipOpenDelay: PropTypes.number,
    buttonType: PropTypes.string,
    buttonColor: PropTypes.string,
    buttonSize: PropTypes.string,
    buttonStyle: PropTypes.object,
    fullWidth: PropTypes.bool,
    disabled: PropTypes.bool,
    sliderTitle: PropTypes.string,
    position: PropTypes.string,
    size: PropTypes.string,
    presentation: PropTypes.oneOf(['drawer', 'modal']),
    onOkFunc: PropTypes.func,
    onShow: PropTypes.func,
    onClose: PropTypes.func,
    errorMessage: PropTypes.string,
    successMessage: PropTypes.string,
    busy: PropTypes.bool,
    listTitle: PropTypes.string,
    items: PropTypes.array,
    itemTitleFunc: PropTypes.func,
    itemDescriptionFunc: PropTypes.func,
    mutation: PropTypes.func,
    onSuccess: PropTypes.func,
    t: PropTypes.any,
    children: PropTypes.any,
};

export default BatchActionDrawer;
