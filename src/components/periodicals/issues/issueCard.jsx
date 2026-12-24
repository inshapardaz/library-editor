import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import moment from "moment";

// Ui Library import
import { ActionIcon, Card, Center, Group, Menu, Stack, Text } from '@mantine/core';

// Local imports
import { getDateFormatFromFrequency } from '@/utils';
import { IconIssue, IconPages, IconIssueArticle, IconVolumeNumber, IconIssueNumber, IconEdit, IconDotsVertical } from '@/components/icons';
import If from '@/components/if';
import Img from '@/components/img';
import IssueDeleteButton from './issueDeleteButton';
import classes from './issueCard.module.css';
//---------------------------------------

const IMAGE_WIDTH = 220;

const IssueCard = ({ libraryId, issue, frequency }) => {
    const { t } = useTranslation();
    const iconStyle = { color: 'var(--ink-soft)' };

    const icon = <Center h="100%" w="100%"><IconIssue width={IMAGE_WIDTH * 0.6} style={iconStyle} /></Center>;
    const title = moment(issue.issueDate).format(getDateFormatFromFrequency(frequency));
    const to = `/libraries/${libraryId}/periodicals/${issue.periodicalId}/volumes/${issue.volumeNumber}/issues/${issue.issueNumber}`;

    return (
        <Card w={IMAGE_WIDTH} shadow="sm" padding="sm" radius="md" withBorder>
            <Card.Section className={`${classes.imageWrap} ${classes.coverWrap}`}>
                <Img w="100%" h="100%" fit='cover' radius="sm" src={issue?.links?.image} fallback={icon} />
                <div className={classes.hoverInfo}>
                    <Stack gap={4} className={classes.hoverInfoContent}>
                        <Group gap={4} wrap="nowrap">
                            <IconVolumeNumber height={14} style={{ color: 'white' }} />
                            <Text size="xs" c="white">{t('issue.volumeNumber.title', { volumeNumber: issue.volumeNumber })}</Text>
                        </Group>
                        <Group gap={4} wrap="nowrap">
                            <IconIssueNumber height={14} style={{ color: 'white' }} />
                            <Text size="xs" c="white">{t('issue.issueNumber.title', { issueNumber: issue.issueNumber })}</Text>
                        </Group>
                        <If condition={issue.pageCount != null}>
                            <Group gap={4} wrap="nowrap">
                                <IconPages height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{t('issue.pageCount', { count: issue.pageCount })}</Text>
                            </Group>
                        </If>
                        <If condition={issue.articleCount != null}>
                            <Group gap={4} wrap="nowrap">
                                <IconIssueArticle height={14} style={{ color: 'white' }} />
                                <Text size="xs" c="white">{t('issue.articleCount', { count: issue.articleCount })}</Text>
                            </Group>
                        </If>
                    </Stack>
                </div>
            </Card.Section>

            <Group justify="space-between" wrap="nowrap" gap="xs" mt="sm" mb="xs">
                <Text component={Link} to={to} truncate="end" fw={700} size="16px" c="var(--ink)">{title}</Text>
                <If condition={issue.links?.update || issue.links?.delete != null}>
                    <Menu shadow="md" width={180} position="bottom-end">
                        <Menu.Target>
                            <ActionIcon variant="transparent" color="accent" size="sm">
                                <IconDotsVertical height={16} />
                            </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                            <If condition={issue.links?.update}>
                                <Menu.Item component={Link} to={`${to}/edit`} leftSection={<IconEdit height={16} />}>
                                    {t('actions.edit')}
                                </Menu.Item>
                            </If>
                            <If condition={issue.links?.delete != null}>
                                <IssueDeleteButton libraryId={libraryId} issue={issue} frequency={frequency} t={t} type="menuItem" />
                            </If>
                        </Menu.Dropdown>
                    </Menu>
                </If>
            </Group>
        </Card>
    )
}

IssueCard.propTypes = {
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
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    })
};

export default IssueCard
