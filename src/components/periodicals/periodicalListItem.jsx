import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Tooltip } from '@mantine/core';

// Local Imports
import { IconPeriodical, IconPages, IconEdit, IconReaderText } from '@/components/icons';
import IconText from '@/components/iconText';
import FrequencyIcon from './frequencyIcon';
import If from '@/components/if';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import PeriodicalDeleteButton from './periodicalDeleteButton';
//-------------------------------------

const PeriodicalListItem = ({ libraryId, periodical }) => {
    const { t } = useTranslation();

    const icon = <IconPeriodical width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/periodicals/${periodical.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const meta = renderMetaSegments([
        <FrequencyIcon key="frequency" frequency={periodical.frequency} showLabel c="dimmed" size="sm" height={16} style={iconStyle} />,
        periodical.issueCount != null && (
            <IconText key="issues" size="sm" icon={<IconPages height={16} style={iconStyle} />}
                text={t('periodical.issueCount', { count: periodical.issueCount })} />
        ),
    ]);

    return (
        <EntityListItem
            to={link}
            name={periodical.title}
            image={periodical?.links?.image}
            icon={icon}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={periodical.links?.update}>
                        <Tooltip label={t('actions.edit')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/periodicals/${periodical.id}/edit`}
                                variant="default" size="lg">
                                <IconEdit height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={periodical.links?.delete}>
                        <PeriodicalDeleteButton libraryId={libraryId} t={t} periodical={periodical} type="actionIcon" variant="default" size="lg" />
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

PeriodicalListItem.propTypes = {
    libraryId: PropTypes.string,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        language: PropTypes.string,
        issueCount: PropTypes.number,
        frequency: PropTypes.any,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default PeriodicalListItem;
