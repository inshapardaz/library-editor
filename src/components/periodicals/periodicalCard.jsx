import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { ActionIcon, Group, Tooltip } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconPeriodical, IconEdit } from '@/components/icons';
import FrequencyIcon from './frequencyIcon';
import If from '@/components/if';
import PeriodicalDeleteButton from './periodicalDeleteButton';
//---------------------------------------

const PeriodicalCard = ({ libraryId, periodical, width }) => {
    const { t } = useTranslation();
    const iconStyle = { color: 'var(--ink-soft)' };
    const hasActions = Boolean(periodical.links?.update || periodical.links?.delete);

    return (
        <EntityCard
            to={`/libraries/${libraryId}/periodicals/${periodical.id}`}
            name={periodical.title}
            image={periodical?.links?.image}
            icon={<IconPeriodical width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            meta={
                <Group gap="md" mt="xs" wrap="nowrap" justify="space-between">
                    <FrequencyIcon frequency={periodical.frequency} showLabel c="dimmed" size="xs" height={14} style={iconStyle} />
                    <If condition={hasActions}>
                        <ActionIcon.Group>
                            <If condition={periodical.links?.update}>
                                <Tooltip label={t('actions.edit')}>
                                    <ActionIcon component={Link} to={`/libraries/${libraryId}/periodicals/${periodical.id}/edit`}
                                        variant="subtle" size="sm">
                                        <IconEdit height={14} />
                                    </ActionIcon>
                                </Tooltip>
                            </If>
                            <If condition={periodical.links?.delete}>
                                <PeriodicalDeleteButton libraryId={libraryId} t={t} periodical={periodical} type="actionIcon" variant="subtle" size="sm" />
                            </If>
                        </ActionIcon.Group>
                    </If>
                </Group>
            } />
    );
}

PeriodicalCard.propTypes = {
    libraryId: PropTypes.string,
    width: PropTypes.number,
    periodical: PropTypes.shape({
        id: PropTypes.number,
        title: PropTypes.string,
        description: PropTypes.string,
        language: PropTypes.string,
        frequency: PropTypes.string,
        issueCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string,
        })
    })
};

export default PeriodicalCard
