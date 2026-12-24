import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import moment from "moment";

// Ui Library Imports
import { ActionIcon, Tooltip } from '@mantine/core';

// Local Imports
import { getDateFormatFromFrequency } from '@/utils';
import { IconIssue, IconPages, IconIssueArticle, IconVolumeNumber, IconIssueNumber, IconEdit, IconReaderText } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import IssueDeleteButton from './issueDeleteButton';
//-------------------------------------

const IssueListItem = ({ libraryId, issue, frequency }) => {
    const { t } = useTranslation();

    const icon = <IconIssue width={32} style={{ color: 'var(--ink-soft)' }} />;
    const title = moment(issue.issueDate).format(getDateFormatFromFrequency(frequency));
    const link = `/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const meta = renderMetaSegments([
        <IconText key="volume" size="sm" icon={<IconVolumeNumber height={16} style={iconStyle} />}
            text={t('issue.volumeNumber.title', { volumeNumber: issue.volumeNumber })}
            link={`/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}`} />,
        <IconText key="issue" size="sm" icon={<IconIssueNumber height={16} style={iconStyle} />}
            text={t('issue.issueNumber.title', { issueNumber: issue.issueNumber })} />,
        issue.pageCount != null && (
            <IconText key="pages" size="sm" icon={<IconPages height={16} style={iconStyle} />} text={t('issue.pageCount', { count: issue.pageCount })} />
        ),
        issue.articleCount != null && (
            <IconText key="articles" size="sm" icon={<IconIssueArticle height={16} style={iconStyle} />} text={t('issue.articleCount', { count: issue.articleCount })} />
        ),
    ]);

    return (
        <EntityListItem
            to={link}
            name={title}
            image={issue?.links?.image}
            icon={icon}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={issue.links?.update}>
                        <Tooltip label={t('actions.edit')}>
                            <ActionIcon component={Link} to={`${link}/edit`}
                                variant="default" size="lg">
                                <IconEdit height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={issue.links?.delete}>
                        <IssueDeleteButton libraryId={libraryId} t={t} issue={issue} frequency={frequency} type="actionIcon" variant="default" size="lg" />
                    </If>
                    <Tooltip label={t('actions.view')}>
                        <ActionIcon component={Link} to={link} variant="light" size="lg">
                            <IconReaderText height={16} />
                        </ActionIcon>
                    </Tooltip>
                </ActionIcon.Group>
            } />
    );
}

IssueListItem.propTypes = {
    libraryId: PropTypes.string,
    frequency: PropTypes.string,
    issue: PropTypes.shape({
        id: PropTypes.number,
        issueNumber: PropTypes.number,
        volumeNumber: PropTypes.number,
        issueDate: PropTypes.string,
        periodicalId: PropTypes.number,
        periodicalName: PropTypes.string,
        pageCount: PropTypes.number,
        articleCount: PropTypes.number,
        contents: PropTypes.array,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default IssueListItem;
