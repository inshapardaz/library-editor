import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';

// UI Library Imports
import { Stack, Card, Text, Group, Tooltip, Progress } from "@mantine/core";

// Local Imports
import {
    IconIssue,
    IconPages,
    IconVolumeNumber,
    IconIssueNumber,
    IconIssueArticle
} from '@/components/icons';

import IconText from '@/components/iconText';
import If from '@/components/if';
import { getStatusColor } from '@/models/editingStatus';
import { getBookStatusText, BookStatusIcon } from '@/components/books/bookStatusIcon';
import EditingStatusIcon from '@/components/editingStatusIcon';
import classes from './issueInfo.module.css';

//------------------------------------------------------

const IssueInfo = ({ libraryId, periodical, issue }) => {
    const { t } = useTranslation();

    if (!periodical || !issue) {
        return null;
    }

    return (<Stack>
        <Card withBorder padding={0}>
            <Card.Section className={classes.header}>
                <Group justify="space-between" wrap="nowrap">
                    <Text fw={700}>{t('issue.details')}</Text>
                    <IconIssue height={24} />
                </Group>
            </Card.Section>
            <Stack p="md">
                <IconText size="sm" icon={<BookStatusIcon status={issue.status} height={24} style={{ color: 'var(--ink-soft)' }} />} text={getBookStatusText({ status: issue.status, t })} />

                <IconText size="sm" icon={<IconVolumeNumber height={24} style={{ color: 'var(--ink-soft)' }} />}
                    text={t('issue.volumeNumber.title', { volumeNumber: issue.volumeNumber })}
                    link={`/libraries/${libraryId}/periodicals/${periodical.id}/volumes/${issue.volumeNumber}`} />

                <IconText size="sm" icon={<IconIssueNumber height={24} style={{ color: 'var(--ink-soft)' }} />}
                    text={t('issue.issueNumber.title', { issueNumber: issue.issueNumber })} />

                <If condition={issue.pageCount > 0}>
                    <IconText size="sm" icon={<IconPages height={24} style={{ color: 'var(--ink-soft)' }} />}
                        text={t('issue.pageCount', { count: issue.pageCount })} />
                </If>
                <If condition={issue.articleCount > 0}>
                    <IconText size="sm" icon={<IconIssueArticle height={24} style={{ color: 'var(--ink-soft)' }} />}
                        text={t('issue.articleCount', { count: issue.articleCount })} />
                </If>
            </Stack>
        </Card>

        <If condition={issue && issue.pageStatus && issue.pageStatus.length > 0}>
            <Card withBorder padding={0}>
                <Card.Section className={classes.progressHeader}>
                    <Text fw={700} c="var(--nw-accent-ink)">{t('issue.pagesStatus')}</Text>
                </Card.Section>
                <Stack p="md">
                    <Stack gap="sm">
                        {issue.pageStatus?.map(s =>
                        (
                            <Tooltip key={s.status} label={`${t(`editingStatus.${s.status}`)} : ${s.count}`}>
                                <Group component={Link} to={`/libraries/${libraryId}/periodicals/${periodical.id}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}?section=pages&status=${s.status}`}>
                                    <EditingStatusIcon editingStatus={s.status} t={t} style={{ color: 'var(--ink-soft)' }} />
                                    <Progress size="lg" value={s.percentage} color={getStatusColor(s.status)} style={{ flex: 1 }} />
                                </Group>
                            </Tooltip>)
                        )}
                    </Stack>
                </Stack>
            </Card>
        </If>
    </Stack>);
};

IssueInfo.propTypes = {
    libraryId: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        frequency: PropTypes.string
    }),
    issue: PropTypes.shape({
        id: PropTypes.number,
        issueNumber: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueDate: PropTypes.string,
        periodicalId: PropTypes.number,
        periodicalName: PropTypes.string,
        pageCount: PropTypes.number,
        articleCount: PropTypes.number,
        status: PropTypes.string,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        }),
        contents: PropTypes.arrayOf(PropTypes.shape({
            id: PropTypes.number,
            bookId: PropTypes.number,
            fileName: PropTypes.string,
            mimeType: PropTypes.string,
            language: PropTypes.string,
        })),
        pageStatus: PropTypes.arrayOf(PropTypes.shape({
            status: PropTypes.string,
            count: PropTypes.number,
            percentage: PropTypes.number,
        }))
    })
};

export default IssueInfo;