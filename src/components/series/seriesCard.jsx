import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library import
import { ActionIcon, Group, Tooltip } from '@mantine/core';

// Local imports
import EntityCard from '@/components/entityCard';
import { IconSeries, IconBooks, IconEdit } from '@/components/icons';
import IconText from '../iconText';
import If from '@/components/if';
import SeriesDeleteButton from './seriesDeleteButton';
//---------------------------------------

const SeriesCard = ({ libraryId, series, width }) => {
    const { t } = useTranslation();
    const iconStyle = { color: 'var(--ink-soft)' };
    const hasActions = Boolean(series.links?.update || series.links?.delete);

    return (
        <EntityCard
            to={`/libraries/${libraryId}/series/${series.id}`}
            name={series.name}
            image={series?.links?.image}
            icon={<IconSeries width={44} style={iconStyle} />}
            width={width}
            nameTooltip
            meta={
                <Group gap="md" mt="xs" wrap="nowrap" justify="space-between">
                    <If condition={series.bookCount != null}>
                        <IconText
                            icon={<IconBooks height={14} style={iconStyle} />}
                            text={series.bookCount}
                            tooltip={t('series.bookCount', { count: series.bookCount })} />
                    </If>
                    <If condition={hasActions}>
                        <ActionIcon.Group>
                            <If condition={series.links?.update}>
                                <Tooltip label={t('actions.edit')}>
                                    <ActionIcon component={Link} to={`/libraries/${libraryId}/series/${series.id}/edit`}
                                        variant="subtle" size="sm">
                                        <IconEdit height={14} />
                                    </ActionIcon>
                                </Tooltip>
                            </If>
                            <If condition={series.links?.delete}>
                                <SeriesDeleteButton libraryId={libraryId} t={t} series={series} type="actionIcon" variant="subtle" size="sm" />
                            </If>
                        </ActionIcon.Group>
                    </If>
                </Group>
            } />
    );
}

SeriesCard.propTypes = {
    libraryId: PropTypes.string,
    width: PropTypes.number,
    series: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        bookCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
};

export default SeriesCard
