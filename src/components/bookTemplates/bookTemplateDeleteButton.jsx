import PropTypes from 'prop-types';

// Local imports
import { useDeleteBookTemplateMutation } from '@/store/slices/bookTemplates.api';
import DeleteButton from "@/components/deleteButton";
//---------------------------------

const BookTemplateDeleteButton = ({ libraryId, template, t, onDeleted = () => { }, ...props }) => {

    const [deleteBookTemplate, { isLoading: isDeleting }] = useDeleteBookTemplateMutation();
    return (<DeleteButton {...props}
        title={t("bookTemplate.actions.delete.title")}
        message={t("bookTemplate.actions.delete.message", { name: template.name })}
        tooltip={t('bookTemplate.actions.delete.label', { name: template.name })}
        successMessage={t("bookTemplate.actions.delete.success", { name: template.name })}
        errorMessage={t("bookTemplate.actions.delete.error", { name: template.name })}
        isDeleting={isDeleting}
        onDelete={() => { return deleteBookTemplate({ libraryId, templateId: template.id }).unwrap() }}
        onDeleted={onDeleted}
    />)
}

BookTemplateDeleteButton.propTypes = {
    libraryId: PropTypes.string,
    t: PropTypes.any,
    onDeleted: PropTypes.func,
    template: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
    })
};

export default BookTemplateDeleteButton;
