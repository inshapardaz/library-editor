import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// Ui Library imports
import { Button, Container, Group, Stack, Text, Title } from '@mantine/core';

// Local imports
import classes from './errorPage.module.css';
//----------------------------------------------

// Full-page error (404/403/500): a themed replacement for the raw ui.mantine.dev demo these
// pages used to be - same code/icon/title/description/action shape, but built from the app's own
// CSS variables (accent colour, paper surfaces) instead of hardcoded Mantine gray/blue and a
// font the app never loads, so it actually matches every theme rather than just the default one.
const ErrorPage = ({ code, icon, title, description, actionLabel, actionTo = '/', actionHref }) => (
    <Container size="sm" className={classes.root}>
        <Stack align="center" gap="md">
            <div className={classes.icon}>{icon}</div>
            {code && <Text className={classes.code}>{code}</Text>}
            <Title order={2} ta="center">{title}</Title>
            <Text c="dimmed" ta="center" className={classes.description}>{description}</Text>
            <Group justify="center">
                {actionHref
                    ? <Button size="md" component="a" href={actionHref}>{actionLabel}</Button>
                    : <Button size="md" component={Link} to={actionTo}>{actionLabel}</Button>}
            </Group>
        </Stack>
    </Container>
);

ErrorPage.propTypes = {
    code: PropTypes.string,
    icon: PropTypes.node,
    title: PropTypes.node,
    description: PropTypes.node,
    actionLabel: PropTypes.node,
    actionTo: PropTypes.string,
    actionHref: PropTypes.string,
};

export default ErrorPage;
