import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { Box, Button, Card, Group, Text } from '@mantine/core';
import { Carousel } from '@mantine/carousel';

// Local imports
import classes from './authorContentCarousel.module.css';
//------------------------------------------------------

// One section of the author page: a chrome title bar (icon, title, "View all") over a carousel
// of the author's latest items in that category. Renders nothing when there is nothing to show -
// the author page itself decides whether to show an empty placeholder in that case.
const AuthorContentCarousel = ({ icon, title, viewAllLink, items, renderItem }) => {
    const { t } = useTranslation();

    if (!items || items.length === 0) {
        return null;
    }

    return (
        <Card withBorder padding={0} radius="md">
            <Card.Section className={classes.header}>
                <Group justify="space-between" wrap="nowrap">
                    <Group gap="xs">
                        {icon}
                        <Text fw={700}>{title}</Text>
                    </Group>
                    <Button component={Link} to={viewAllLink} variant="subtle" size="compact-sm">
                        {t('actions.viewAll')}
                    </Button>
                </Group>
            </Card.Section>
            <Box p="md">
                <Carousel
                    slideSize={{ base: '100%', xs: '50%', sm: '33.333333%', md: '25%', lg: '20%' }}
                    slideGap="md"
                    align="start"
                    withControls={items.length > 1}
                >
                    {items.map((item) => (
                        <Carousel.Slide key={item.id}>{renderItem(item)}</Carousel.Slide>
                    ))}
                </Carousel>
            </Box>
        </Card>
    );
};

AuthorContentCarousel.propTypes = {
    icon: PropTypes.node,
    title: PropTypes.node,
    viewAllLink: PropTypes.string,
    items: PropTypes.array,
    renderItem: PropTypes.func,
};

export default AuthorContentCarousel;
