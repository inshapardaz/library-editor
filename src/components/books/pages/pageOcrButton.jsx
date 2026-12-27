import PropTypes from 'prop-types';

// UI Library Imprort
import { useField } from '@mantine/form';

// Local imports
import { useOcrBookPagesMutation } from "@/store/slices/books.api";
import { IconOcrDocument } from "@/components/icons";
import BatchActionDrawer from '@/components/batchActionDrawer';
import { Divider, Switch, Text, TextInput } from '@mantine/core';
import { useState } from 'react';

// ------------------------------------------------------

const PageOcrButton = ({ book, pages = [], t, type, color, size, fullWidth, title, showIcon = true, tooltipOpenDelay, onCompleted = () => { } }) => {
    const [ocrBookPages, { isLoading: isBusy }] = useOcrBookPagesMutation();
    const [saveKey, setSaveKey] = useState(true);
    const [cleanUp, setCleanUp] = useState(false);
    const count = pages ? pages.length : 0;

    const keyField = useField({
        initialValue: localStorage.getItem('ocrKey') ?? '',
        validate: (value) => (value && value != '' ? null : t("page.actions.ocr.key.required"))
    });

    const onOk = async () => {
        await keyField.validate();
        let value = keyField.getValue();

        if (saveKey) {
            if (value) {
                localStorage.setItem('ocrKey', value);
            }
        } else {
            localStorage.removeItem('ocrKey');
        }

        if (value && value != '') {
            return (page) => {
                if (page && page.links && page.links.ocr) {
                    return { key: value, cleanUp: cleanUp, language: book?.language };
                }
                return null;
            }
        }

        return false;
    };

    return (<>
        <BatchActionDrawer t={t}
            title={title}
            tooltip={t('page.actions.ocr.title', { count })}
            tooltipOpenDelay={tooltipOpenDelay}
            buttonType={type}
            buttonColor={color}
            buttonSize={size}
            fullWidth={fullWidth}
            presentation="modal"
            disabled={count === 0}
            icon={showIcon && <IconOcrDocument />}
            sliderTitle={t("page.actions.ocr.title", { count })}
            onOkFunc={onOk}
            busy={isBusy}
            listTitle={t("page.actions.ocr.message")}
            items={pages}
            itemTitleFunc={page => page.sequenceNumber}
            mutation={ocrBookPages}
            successMessage={t("page.actions.ocr.success", { count })}
            errorMessage={t("page.actions.ocr.error", { count })}
            onSuccess={onCompleted}
            onClose={() => keyField.reset()}
        >
            <TextInput {...keyField.getInputProps()}
                label={t('page.actions.ocr.key.label')}
                description={t('page.actions.ocr.key.description')}
            />

            <Switch checked={saveKey} onChange={(event) => setSaveKey(event.currentTarget.checked)}
                label={t('page.actions.ocr.saveKey.label')}
            />

            <Text>{t('page.actions.ocr.saveKey.description')}</Text>
            <Divider />

            <Switch checked={cleanUp} onChange={(event) => setCleanUp(event.currentTarget.checked)}
                label={t('page.actions.ocr.cleanUp.label')}
                description={t('page.actions.ocr.cleanUp.description')}
            />
        </BatchActionDrawer>
    </>);
};

PageOcrButton.propTypes = {
    t: PropTypes.any,
    libraryId: PropTypes.string,
    type: PropTypes.string,
    color: PropTypes.string,
    size: PropTypes.string,
    fullWidth: PropTypes.bool,
    title: PropTypes.string,
    showIcon: PropTypes.bool,
    tooltipOpenDelay: PropTypes.number,
    book: PropTypes.shape({
        language: PropTypes.string,
    }),
    pages: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number,
            title: PropTypes.string,
            links: PropTypes.shape({
                delete: PropTypes.string,
            }),
        })),
    isLoading: PropTypes.object,
    onCompleted: PropTypes.func
};

export default PageOcrButton;
