import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

// UI Library Imprort
import { useField } from '@mantine/form';

// Local imports
import { useAssignBookPagesMutation } from "@/store/slices/books.api";
import { IconAssign } from "@/components/icons";
import BatchActionDrawer from '@/components/batchActionDrawer';
import UserSelect from '@/components/userSelect';

// ------------------------------------------------------

const PageAssignButton = ({ libraryId, pages = [], t, type, color, size, fullWidth, title, showIcon = true, tooltipOpenDelay, onCompleted = () => { } }) => {
    const [assignPages, { isLoading: isAssigning }] = useAssignBookPagesMutation();
    const user = useSelector(state => state.auth.user)
    const count = pages ? pages.length : 0;

    const idField = useField({
        initialValue: '',
        validate: (value) => (value && value != '' ? null : t("page.user.required"))
    });

    const onOk = async () => {
        await idField.validate();
        let value = idField.getValue();
        if (value && value != '') {
            return value === "none" ? {
                unassign: true
            } :
                {
                    accountId: value === "me" ? user.id : value,
                };
        }

        return false;
    };

    return (<>
        <BatchActionDrawer t={t}
            title={title}
            tooltip={t('page.actions.assign.title')}
            tooltipOpenDelay={tooltipOpenDelay}
            buttonType={type}
            buttonColor={color}
            buttonSize={size}
            fullWidth={fullWidth}
            presentation="modal"
            disabled={count === 0}
            icon={showIcon && <IconAssign />}
            sliderTitle={t("page.actions.assign.title", { count })}
            onOkFunc={onOk}
            busy={isAssigning}
            listTitle={t("page.actions.assign.message")}
            items={pages}
            itemTitleFunc={page => page.sequenceNumber}
            mutation={assignPages}
            successMessage={t("page.actions.assign.success", { count })}
            errorMessage={t("page.actions.assign.error", { count })}
            onSuccess={onCompleted}
            onClose={() => idField.reset()}
        >
            <UserSelect {...idField.getInputProps()}
                t={t}
                libraryId={libraryId}
                addMeOption
                label={t("page.user.label")} />
        </BatchActionDrawer>
    </>);
};

PageAssignButton.propTypes = {
    t: PropTypes.any,
    libraryId: PropTypes.string,
    type: PropTypes.string,
    color: PropTypes.string,
    size: PropTypes.string,
    fullWidth: PropTypes.bool,
    title: PropTypes.string,
    showIcon: PropTypes.bool,
    tooltipOpenDelay: PropTypes.number,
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

export default PageAssignButton;
