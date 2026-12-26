import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// UI library imports
import { ActionIcon, Box, Button, Card, Center, Divider, Group, NavLink, NumberInput, SimpleGrid, Skeleton, Stack, Text } from '@mantine/core';
import { getHotkeyHandler } from '@mantine/hooks';

// Local imports
import { useGetIssuesYearsQuery } from '@/store/slices/issues.api';
import { IconAnnually, IconEdit, IconDelete, IconFilter, IconPeriodical, IconSearch } from '@/components/icons';
import PeriodicalFrequency from '@/models/periodicalFrequency'
import PeriodicalDeleteButton from '@/components/periodicals/periodicalDeleteButton';
import Img from '@/components/img';
import classes from './periodicalSideBar.module.css';
//----------------------------------------------
const PeriodicalSideBar = ({ libraryId, periodicalId, periodical, volumeNumber }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const year = searchParams.get("year");
    const [volumeValue, setVolumeValue] = useState(volumeNumber ?? '');
    const [issueValue, setIssueValue] = useState('');

    const onGo = () => {
        if (volumeValue === '' || volumeValue == null) {
            navigate(`/libraries/${libraryId}/periodicals/${periodicalId}`);
        } else if (issueValue === '' || issueValue == null) {
            navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeValue}`);
        } else {
            navigate(`/libraries/${libraryId}/periodicals/${periodicalId}/volumes/${volumeValue}/issues/${issueValue}`);
        }
    };

    const { data: issueYears, isFetching, error }
        = useGetIssuesYearsQuery({ libraryId, periodicalId },
            { skip: libraryId == null || periodicalId == null });

    const profile = (
        <Stack gap="md">
            <Box className={classes.cover}>
                <Img src={periodical?.links?.image} alt={periodical?.title}
                    fallback={<IconPeriodical width={56} style={{ color: 'var(--mantine-color-accent-4)' }} />}
                    w="100%" h="100%" fit="cover" />
            </Box>
            {periodical?.links?.update && (
                <Button component={Link} to={`/libraries/${libraryId}/periodicals/${periodicalId}/edit`}
                    variant="default" leftSection={<IconEdit height={16} />} fullWidth>
                    {t('actions.edit')}
                </Button>
            )}
            {periodical?.links?.delete != null && (
                <PeriodicalDeleteButton libraryId={libraryId} t={t} periodical={periodical}
                    type="default" variant="outline" color="red" fullWidth
                    label={t('actions.delete')}
                    icon={<IconDelete height={16} />}
                    onDeleted={() => navigate(`/libraries/${libraryId}/periodicals`)} />
            )}
        </Stack>
    );

    const header = (<Box className={classes.header}>
        <Group gap="xs" mb="sm">
            <IconFilter height={18} />
            <Text fw={700}>{t('periodicals.sidebar.title')}</Text>
        </Group>
        <Group gap="xs" wrap="nowrap">
            <NumberInput
                className={classes.search}
                placeholder={t('issue.volumeNumber.label')}
                value={volumeValue}
                min={0}
                hideControls
                onChange={setVolumeValue}
                onKeyDown={getHotkeyHandler([['Enter', onGo]])}
                style={{ flex: 1 }}
            />
            <NumberInput
                className={classes.search}
                placeholder={t('issue.issueNumber.label')}
                value={issueValue}
                min={0}
                hideControls
                disabled={volumeValue === '' || volumeValue == null}
                onChange={setIssueValue}
                onKeyDown={getHotkeyHandler([['Enter', onGo]])}
                style={{ flex: 1 }}
            />
            <ActionIcon size={36} variant="light" color="accent" onClick={onGo} aria-label={t('actions.go')}>
                <IconSearch height={16} />
            </ActionIcon>
        </Group>
    </Box>);

    if (isFetching) {
        return (<Stack gap="md">
            {profile}
            <Card withBorder padding={0} radius="md">
                {header}
                <Divider />
                <SimpleGrid
                    cols={1}
                    p="md"
                    spacing={{ base: 10, sm: 'xl' }}
                    verticalSpacing={{ base: 'md', sm: 'xl' }}
                >
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={32} />)}
                </SimpleGrid>
            </Card>
        </Stack>);
    }

    if (error) {
        return (<Stack gap="md">
            {profile}
            <Card withBorder padding={0} radius="md">
                {header}
                <Divider />
                <Center maw={400} h={100} bg="var(--paper-deep)">

                </Center>
            </Card>
        </Stack>)
    }

    if (!issueYears || !issueYears.data || issueYears.data.length < 1) {
        return (<Stack gap="md">
            {profile}
            <Card withBorder padding={0} radius="md">
                {header}
                <Divider />
                <Center maw={400} h={100} bg="var(--paper-deep)">
                    {t('issues.empty.title')}
                </Center>
            </Card>
        </Stack>)
    }

    return (<Stack gap="md">
        {profile}
        <Card withBorder padding={0} radius="md">
            {header}
            <Divider />
            <NavLink
                key="frequency-daily"
                component={Link}
                to={`/libraries/${libraryId}/periodicals/${periodicalId}`}
                active={!year}
                label={t('actions.viewAll')}
                leftSection={<IconAnnually frequency={PeriodicalFrequency.Daily} />}
            />
            <Divider />
            {
                issueYears.data.filter(c => c.count > 0)
                    .map(issueYear => (<NavLink
                        key={issueYear.year}
                        component={Link}
                        active={year == issueYear.year}
                        to={`/libraries/${libraryId}/periodicals/${periodicalId}?year=${issueYear.year}`}
                        label={issueYear.year}
                        rightSection={
                            <Text size="sm" c="dimmed">
                                {issueYear.count}
                            </Text>
                        }
                        leftSection={<IconAnnually />}
                    />))
            }
        </Card>
    </Stack>);
}

PeriodicalSideBar.propTypes = {
    libraryId: PropTypes.string,
    periodicalId: PropTypes.string,
    volumeNumber: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    }),
};

export default PeriodicalSideBar;
