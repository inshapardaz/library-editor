import PropTypes from 'prop-types';
import { cloneElement, isValidElement, useCallback, useRef, useState } from "react";
import { useEffect } from "react";

// Ui Library imports
import { ActionIcon, Box, Button, Divider, Drawer, Group, Menu, Modal, Progress, ScrollArea, Stack, Text, Tooltip } from '@mantine/core';
import { useDisclosure, useMediaQuery } from '@mantine/hooks';

// Local imports
import { ProcessStatus } from "@/models";
import { error, success } from '@/utils/notifications';
import RequestList from '@/components/requestList';
import { IconChevronDown, IconChevronUp } from '@/components/icons';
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
    const [listExpanded, { toggle: toggleListExpanded }] = useDisclosure(false);
    const [started, setStarted] = useState(false);
    const [requests, setRequests] = useState([]);
    const requestsRef = useRef(requests);
    requestsRef.current = requests;
    const isMobile = useMediaQuery('(max-width: 48em)');

    const total = requests.length;
    const completedCount = requests.filter(x => x.status === ProcessStatus.Completed).length;
    const failedCount = requests.filter(x => x.status === ProcessStatus.Failed).length;
    const completedPercent = total > 0 ? (completedCount / total) * 100 : 0;
    const failedPercent = total > 0 ? (failedCount / total) * 100 : 0;

    const onShowDrawer = () => {
        open(true);
        onShow();
    }
    const onCloseDrawer = useCallback(() => {
        close();
        setStarted(false);
        if (onClose) {
            onClose();
        }
    }, [close, onClose]);

    const onProgress = useCallback((request) => {
        setRequests(current => {
            let index = current.findIndex(x => x.id === request.id);
            if (index === -1) return current;

            let newRequests = [...current];
            if (request.status) {
                newRequests[index] = { ...newRequests[index], status: request.status };
            }

            return newRequests;
        });
    }, []);

    const onSubmit = useCallback(async () => {
        try {
            var payload = await onOkFunc();

            if (!payload) {
                return;
            }

            setStarted(true);

            if (mutation) {
                await mutation({ requests, payload, onProgress })
            }

            const hasFailure = requestsRef.current.find(x => x.status == ProcessStatus.Failed);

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
            {started && (
                <>
                    <Divider />
                    <Group gap="xs" wrap="nowrap" align="center">
                        <Box style={{ flex: 1 }}>
                            <Progress.Root size="xl">
                                <Progress.Section value={completedPercent} color="green" />
                                <Progress.Section value={failedPercent} color="red" />
                            </Progress.Root>
                        </Box>
                        <Text size="sm" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
                            {completedCount + failedCount}/{total}
                        </Text>
                        <Tooltip label={t(listExpanded ? 'actions.hide' : 'actions.showMore')}>
                            <ActionIcon variant="default" onClick={toggleListExpanded}>
                                {listExpanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                            </ActionIcon>
                        </Tooltip>
                    </Group>
                    {listExpanded && (
                        fillRemainingSpace ? (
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
                        )
                    )}
                </>
            )}
        </Stack>
    );

    const displayIcon = disabled && isValidElement(icon)
        ? cloneElement(icon, { style: { ...icon.props.style, color: 'var(--mantine-color-dimmed)' } })
        : icon;

    return (
        <>
            {buttonType === 'menuItem' ? (
                <Menu.Item
                    color={buttonColor}
                    onClick={onShowDrawer}
                    disabled={disabled}
                    leftSection={displayIcon}
                >
                    {title ? title : tooltip}
                </Menu.Item>
            ) : (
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
            )}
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
