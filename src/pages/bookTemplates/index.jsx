import { useTranslation } from "react-i18next";
import { useContext } from "react";
import { useParams } from "react-router-dom";

// UI Library Imports
import { Button, Container } from "@mantine/core";

// Local imports
import { LibraryContext } from '@/contexts'
import { useGetBookTemplatesQuery } from '@/store/slices/bookTemplates.api';
import PageHeader from "@/components/pageHeader";
import DataView from "@/components/dataView";
import BookTemplateListItem from "@/components/bookTemplates/bookTemplateListItem";
import BookTemplateEditButton from "@/components/bookTemplates/bookTemplateEditButton";
import IconNames from '@/components/iconNames';
import { IconAdd } from '@/components/icons';
//---------------------------------------

const BookTemplatesPage = () => {
    const { t } = useTranslation();
    const { libraryId } = useParams();
    const { library } = useContext(LibraryContext);

    const {
        data: templates,
        refetch,
        isError,
        isFetching,
    } = useGetBookTemplatesQuery({ libraryId }, { skip: !libraryId });

    return (<Container fluid>
        <PageHeader
            title={t('bookTemplate.title')}
            defaultIcon={IconNames.FileWord}
            breadcrumbs={[
                { title: t('header.home'), href: `/libraries/${libraryId}`, icon: IconNames.Home },
                { title: t('header.bookTemplates'), icon: IconNames.FileWord },
            ]} />
        <Container size="responsive">
            <DataView
                dataSource={{ data: templates ?? [] }}
                isFetching={isFetching}
                isError={isError}
                errorTitle={t('bookTemplate.list.error.loading.title')}
                errorDetail={t('bookTemplate.list.error.loading.detail')}
                emptyText={t('bookTemplate.list.empty')}
                onReload={refetch}
                showViewToggle={false}
                showSearch={false}
                showPagination={false}
                defaultViewType='list'
                actions={library?.links?.create_template ? (
                    <BookTemplateEditButton libraryId={libraryId}>
                        {({ open }) => (
                            <Button leftSection={<IconAdd height={16} />} onClick={open}>
                                {t('bookTemplate.actions.add.title')}
                            </Button>
                        )}
                    </BookTemplateEditButton>
                ) : null}
                listItemRender={template => (
                    <BookTemplateListItem
                        libraryId={libraryId}
                        key={template.id}
                        template={template}
                        onChanged={refetch}
                    />
                )}
            />
        </Container>
    </Container>);
}

export default BookTemplatesPage;
