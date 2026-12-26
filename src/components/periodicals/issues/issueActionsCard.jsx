import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';

// UI Library Imports
import { ActionIcon, Button, Stack, Tooltip } from "@mantine/core";

// Local Imports
import { IconReaderText, IconEdit, IconDelete } from '@/components/icons';
import If from '@/components/if';
import IssuePublishButton from './issuePublishButton';
import IssueDeleteButton from './issueDeleteButton';
import EpubViewerModal from '@/components/files/epubViewerModal';
import BookFormat from '@/models/bookFormat';

//------------------------------------------------------

const IssueActionsCard = ({ libraryId, periodical, issue }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [pdfOpened, { open: openPdf, close: closePdf }] = useDisclosure(false);

    if (!issue) {
        return null;
    }

    const pdfContent = issue.contents?.find(c => c.mimeType === BookFormat.Pdf);
    const to = `/libraries/${libraryId}/periodicals/${periodical?.id}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}`;

    return (<Stack>
        <If condition={pdfContent != null}>
            <Button size="md" fullWidth leftSection={<IconReaderText />} onClick={openPdf}>
                {t('issue.actions.read.title')}
            </Button>
            <EpubViewerModal
                opened={pdfOpened}
                onClose={closePdf}
                sourceType="pdf"
                fileUrl={pdfContent?.links?.download}
                fileName={pdfContent?.fileName}
                errorMessage={t('issue.actions.viewFile.error')}
            />
        </If>

        <ActionIcon.Group w="100%">
            <If condition={issue.links?.update}>
                <Tooltip label={t('actions.edit')}>
                    <ActionIcon size="xl" variant='default' style={{ flex: 1 }} component={Link} to={`${to}/edit`} aria-label={t('actions.edit')}>
                        <IconEdit height={16} />
                    </ActionIcon>
                </Tooltip>
            </If>

            <If condition={issue.pageCount > 0}>
                <IssuePublishButton iconOnly size="xl" variant='default' style={{ flex: 1 }} issue={issue} />
            </If>

            <If condition={issue.links?.delete}>
                <IssueDeleteButton type="actionIcon" size="xl" variant='default' style={{ flex: 1 }}
                    icon={<IconDelete height={16} style={{ color: 'var(--mantine-color-red-6)' }} />}
                    libraryId={libraryId} t={t} issue={issue} frequency={periodical?.frequency}
                    onDeleted={() => navigate(`/libraries/${libraryId}/periodicals/${periodical?.id}`)} />
            </If>
        </ActionIcon.Group>
    </Stack>);
};

IssueActionsCard.propTypes = {
    libraryId: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        frequency: PropTypes.string,
    }),
    issue: PropTypes.shape({
        id: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueNumber: PropTypes.number,
        pageCount: PropTypes.number,
        contents: PropTypes.arrayOf(PropTypes.shape({
            mimeType: PropTypes.string,
            fileName: PropTypes.string,
            links: PropTypes.shape({
                download: PropTypes.string,
            }),
        })),
        links: PropTypes.shape({
            update: PropTypes.string,
            delete: PropTypes.string,
        }),
    })
};

export default IssueActionsCard;
