import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Tooltip } from '@mantine/core';

// Local Imports
import { IconSeries, IconBooks, IconEdit, IconReaderText } from '@/components/icons';
import IconText from '@/components/iconText';
import If from '@/components/if';
import EntityListItem, { renderMetaSegments } from '@/components/entityListItem';
import SeriesDeleteButton from './seriesDeleteButton';
//-------------------------------------

const SeriesListItem = ({ libraryId, series }) => {
    const { t } = useTranslation();

    const icon = <IconSeries width={32} style={{ color: 'var(--ink-soft)' }} />;
    const link = `/libraries/${libraryId}/series/${series.id}`;
    const iconStyle = { color: 'var(--ink-soft)' };

    const meta = renderMetaSegments([
        series.bookCount != null && (
            <IconText key="books" size="sm" icon={<IconBooks height={16} style={iconStyle} />}
                text={t('author.bookCount', { count: series.bookCount })} />
        ),
    ]);

    return (
        <EntityListItem
            to={link}
            name={series.name}
            image={series?.links?.image}
            icon={icon}
            meta={meta}
            actions={
                <ActionIcon.Group visibleFrom="xs" ms="md" me="xl" style={{ alignSelf: 'center' }}>
                    <If condition={series.links?.update}>
                        <Tooltip label={t('actions.edit')}>
                            <ActionIcon component={Link} to={`/libraries/${libraryId}/series/${series.id}/edit`}
                                variant="default" size="lg">
                                <IconEdit height={16} />
                            </ActionIcon>
                        </Tooltip>
                    </If>
                    <If condition={series.links?.delete}>
                        <SeriesDeleteButton libraryId={libraryId} t={t} series={series} type="actionIcon" variant="default" size="lg" />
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

SeriesListItem.propTypes = {
    libraryId: PropTypes.string,
    series: PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        description: PropTypes.string,
        bookCount: PropTypes.number,
        links: PropTypes.shape({
            image: PropTypes.string,
            update: PropTypes.string,
            delete: PropTypes.string
        })
    })
}

export default SeriesListItem;
