import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";

// UI Library Imports
import { Box, Button, rem, Stack, Text, Title, useMantineTheme } from "@mantine/core"

// Local imnports
import { IconAlert, IconArrowLeft, IconRefreshAlert } from "@/components/icons";

//----------------------------------

const Error = ({ title, detail, onRetry, onBack }) => {
    const { t } = useTranslation();
    const theme = useMantineTheme();

    return (<Box h={rem(450)}>
        <Stack justify="center" align="center">
            <IconAlert height={rem(192)} style={{ color: theme.colors.gray[4] }} />
            {title && <Title>{title}</Title>}
            {detail && <Text c="dimmed" ta="center">{detail}</Text>}
            <Stack gap="xs" align="center">
                {onRetry && <Button variant='outline' color="accent" rightSection={<IconRefreshAlert />} onClick={onRetry}>{t('actions.retry')}</Button>}
                {onBack && <Button variant='subtle' color="accent" leftSection={<IconArrowLeft />} onClick={onBack}>{t('actions.back')}</Button>}
            </Stack>
        </Stack>
    </Box>)
}

Error.propTypes = {
    title: PropTypes.string,
    detail: PropTypes.string,
    onRetry: PropTypes.func,
    onBack: PropTypes.func,
}
export default Error;