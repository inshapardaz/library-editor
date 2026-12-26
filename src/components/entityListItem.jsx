import PropTypes from 'prop-types';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';

// Ui Library Imports
import { Divider, Group, Paper, Stack, Text, rem } from '@mantine/core';

// Local imports
import Img from '@/components/img';
import classes from './entityListItem.module.css';
//-------------------------------------

// The list-view row shared by authors, books, writings, poetry, series, periodicals and issues: a
// bordered card with the cover on the lead side, a title (with room for inline extras such as a
// favorite button), a row of meta facts separated by dividers, and an actions cluster at the end.
export const renderMetaSegments = (segments) => {
    const visible = segments.filter(Boolean);
    if (visible.length === 0) {
        return null;
    }

    return (<Group gap="sm" wrap="wrap">
        {visible.map((segment, index) => (
            <Fragment key={index}>
                {index > 0 && <Divider orientation="vertical" />}
                {segment}
            </Fragment>
        ))}
    </Group>);
};

const EntityListItem = ({ to, name, titleLeading, titleExtra, description, image, icon, meta, actions, height = rem(120), coverWidth = rem(120), nameSize = 'lg' }) => {
    return (
        <Paper withBorder radius="md" className={classes.item} style={{ height }}>
            <Group gap="md" wrap="nowrap" align="stretch" className={classes.row}>
                <div className={classes.cover} style={{ width: coverWidth }}>
                    <Img src={image} alt="" loading="lazy" w="100%" h="100%" fit="cover"
                        className={classes.coverImage}
                        fallback={<div className={classes.coverFallback}>{icon}</div>} />
                </div>
                <Stack gap={6} py="md" style={{ flex: 1, minWidth: 0 }}>
                    <Group gap="xs" wrap="nowrap">
                        {titleLeading}
                        <Text component={Link} to={to} truncate="end" fw={700} size={nameSize} style={{ flex: 1, minWidth: 0 }}>{name}</Text>
                        {titleExtra}
                    </Group>
                    {description && (
                        <Text c="dimmed" size="sm" truncate="end">{description}</Text>
                    )}
                    <Stack gap={6} mt="auto">
                        {meta}
                    </Stack>
                </Stack>
                {actions}
            </Group>
        </Paper>
    );
};

EntityListItem.propTypes = {
    to: PropTypes.string.isRequired,
    name: PropTypes.string,
    titleLeading: PropTypes.node,
    titleExtra: PropTypes.node,
    description: PropTypes.node,
    image: PropTypes.string,
    icon: PropTypes.node,
    meta: PropTypes.node,
    actions: PropTypes.node,
    height: PropTypes.any,
    coverWidth: PropTypes.any,
    nameSize: PropTypes.string,
};

export default EntityListItem;
