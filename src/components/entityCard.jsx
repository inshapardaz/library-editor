import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library Imports
import { Box, Card, Group, Text, Tooltip } from '@mantine/core';

// Local Imports
import Img from '@/components/img';
import classes from './entityCard.module.css';
//---------------------------------------

// The design's card for an author, series, periodical or book: a tinted tile (the image, or an
// icon) over a caption with the name and a line of facts. `overlay` floats a control (e.g. a
// favorite button) over the tile's corner, outside the tile's own link so it stays clickable.
// `hoverContent` is a black-translucent panel that covers the tile, shown only on hover, for
// extra detail (status, assignment, etc.) that doesn't need to be visible all the time.
// `titleActions` renders beside the name (e.g. an actions menu). `nameLines` caps the title to
// that many lines (ellipsis beyond); with `nameTooltip`, the full name shows on hover, for when
// one line isn't enough room to read it.
const EntityCard = ({ to, name, image, icon, aspect = '1', meta, width, overlay, hoverContent, titleActions, nameLines = 2, nameTooltip = false }) => {
    const title = (
        <Text component={Link} to={to} fw={600} fz="md" lineClamp={nameLines} display="block" c="inherit" td="none">
            {name}
        </Text>
    );

    return (
        <Card padding={0} shadow="xs" h="100%" w={width} className={classes.card} style={{ overflow: 'hidden' }}>
            <Box className={classes.tileWrap} style={{ aspectRatio: aspect }}>
                <Link to={to} className={classes.tile} aria-label={name}>
                    <Img src={image} alt="" loading="lazy" w="100%" h="100%" fit="cover" fallback={icon} />
                </Link>
                {overlay && <Box className={classes.overlay}>{overlay}</Box>}
                {hoverContent && (
                    <Box className={classes.hoverInfo}>
                        <Box className={classes.hoverInfoContent}>{hoverContent}</Box>
                    </Box>
                )}
            </Box>
            <Box p="md">
                <Group justify="space-between" wrap="nowrap" gap="xs">
                    {nameTooltip ? <Tooltip label={name} withArrow>{title}</Tooltip> : title}
                    {titleActions}
                </Group>
                {meta}
            </Box>
        </Card>
    );
};

EntityCard.propTypes = {
    to: PropTypes.string.isRequired,
    name: PropTypes.string,
    image: PropTypes.string,
    icon: PropTypes.node,
    aspect: PropTypes.string,
    meta: PropTypes.node,
    width: PropTypes.number,
    overlay: PropTypes.node,
    hoverContent: PropTypes.node,
    titleActions: PropTypes.node,
    nameLines: PropTypes.number,
    nameTooltip: PropTypes.bool,
};

export default EntityCard;
