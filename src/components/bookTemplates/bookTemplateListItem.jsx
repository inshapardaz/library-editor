import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Group, Paper, Stack, Text, Tooltip } from '@mantine/core';

// local imports
import { Icon, IconEdit } from '@/components/icons';
import IconNames from '@/components/iconNames';
import If from '@/components/if';
import BookTemplateEditButton from './bookTemplateEditButton';
import BookTemplateFileUpload from './bookTemplateFileUpload';
import BookTemplateDeleteButton from './bookTemplateDeleteButton';
import entityClasses from '@/components/entityListItem.module.css';
//-------------------------------------

const BookTemplateListItem = ({ libraryId, template, onChanged = () => { } }) => {
    const { t } = useTranslation();

    const icon = <Icon name={IconNames.FileWord} width={32} style={{ color: 'var(--ink-soft)' }} />;

    return (
        <Paper withBorder radius="md" p="md" className={entityClasses.item}>
            <Group gap="md" wrap="nowrap" align="center">
                {icon}
                <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                    <Text fw={700} size="lg" truncate="end">{template.name}</Text>
                    <If condition={template.description}>
                        <Text c="dimmed" size="sm" truncate="end">{template.description}</Text>
                    </If>
                </Stack>
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl">
                    <If condition={template.links?.update}>
                        <BookTemplateEditButton libraryId={libraryId} template={template} onCompleted={onChanged}>
                            {({ open }) => (
                                <Tooltip label={t('actions.edit')}>
                                    <ActionIcon onClick={open} variant="default" size="lg">
                                        <IconEdit height={16} />
                                    </ActionIcon>
                                </Tooltip>
                            )}
                        </BookTemplateEditButton>
                    </If>
                    <If condition={template.links?.file_upload}>
                        <BookTemplateFileUpload t={t} libraryId={libraryId} template={template} variant="default" size="lg" />
                    </If>
                    <If condition={template.links?.content}>
                        <Tooltip label={t('actions.download')}>
                            <ActionIcon component="a" href={template.links.content} variant="default" size="lg">
                                <Icon name={IconNames.DownloadDocument} height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={template.links?.delete}>
                        <BookTemplateDeleteButton t={t} libraryId={libraryId} template={template} onDeleted={onChanged}
                            type="actionIcon" variant="default" size="lg" />
                    </If>
                </ActionIcon.Group>
            </Group>
        </Paper>
    )
}

BookTemplateListItem.propTypes = {
    libraryId: PropTypes.string,
    onChanged: PropTypes.func,
    template: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
            file_upload: PropTypes.string,
            content: PropTypes.string,
        })
    })
}

export default BookTemplateListItem;
