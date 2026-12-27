import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from 'react-router-dom';

// UI Library Imports
import { ActionIcon, Button, Stack, Tooltip } from "@mantine/core";

// Local Imports
import { IconReaderText, IconReaderImage, IconEdit, IconDelete } from '@/components/icons';
import If from '@/components/if';
import SplitButton from '@/components/splitButton';
import IssuePublishButton from './issuePublishButton';
import IssueDeleteButton from './issueDeleteButton';
import isEpubFile from '@/components/files/isEpubFile';
import isPdfFile from '@/components/files/isPdfFile';
import { useGetIssueArticlesQuery } from '@/store/slices/issueArticles.api';

//------------------------------------------------------

const IssueActionsCard = ({ libraryId, periodical, issue }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // An issue can have article records (titles/structure added while digitizing) before any
    // of them actually have typed content - articleCount alone isn't enough to know the issue
    // is readable as text, so check the articles' own content too.
    const { data: articles } = useGetIssueArticlesQuery({
        libraryId,
        periodicalId: periodical?.id,
        volumeNumber: issue?.volumeNumber,
        issueNumber: issue?.issueNumber,
        pageSize: issue?.articleCount
    }, { skip: !issue?.id || !(issue?.articleCount > 0) });
    const hasArticleContent = useMemo(() => articles?.data?.some(a => a.contents?.length > 0) ?? false, [articles]);

    if (!issue) {
        return null;
    }

    const hasEpub = issue.contents?.some(isEpubFile);
    const hasPdf = issue.contents?.some(isPdfFile);
    const to = `/libraries/${libraryId}/periodicals/${periodical?.id}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}`;
    const ebookTo = `${to}/ebook`;

    // Order here is also the default/preferred read method: whichever is
    // available first becomes readOptions[0], used as the main button/action.
    const readOptions = [];
    if (hasEpub) {
        readOptions.push({
            key: 'epub',
            label: t('issue.actions.read.epub'),
            icon: <IconReaderText />,
            onClick: () => navigate(`${ebookTo}?mode=epub`),
        });
    }
    if (hasPdf) {
        readOptions.push({
            key: 'pdf',
            label: t('issue.actions.read.pdf'),
            icon: <IconReaderText />,
            onClick: () => navigate(`${ebookTo}?mode=pdf`),
        });
    }
    if (hasArticleContent) {
        readOptions.push({
            key: 'ebook',
            label: t('issue.actions.read.ebook'),
            icon: <IconReaderText />,
            onClick: () => navigate(`${ebookTo}?mode=markdown`),
        });
    }
    if (issue.pageCount > 0) {
        readOptions.push({
            key: 'pages',
            label: t('issue.actions.read.pages'),
            icon: <IconReaderImage />,
            onClick: () => navigate(`${ebookTo}?mode=pages`),
        });
    }

    return (<Stack>
        <If condition={readOptions.length === 1}>
            <Button size="md" fullWidth leftSection={readOptions[0]?.icon} onClick={readOptions[0]?.onClick}>
                {readOptions[0]?.label}
            </Button>
        </If>

        <If condition={readOptions.length > 1}>
            <SplitButton
                fullWidth
                size={42}
                button={<Button size="md" leftSection={readOptions[0]?.icon} onClick={readOptions[0]?.onClick}>{t('issue.actions.read.title')}</Button>}
                options={readOptions}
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
        articleCount: PropTypes.number,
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
