import { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ActionIcon, Drawer } from '@mantine/core';

// Local Imports
import { IconSettings } from '@/components/icons';
import SettingsPanel from './settingsPanel';
//----------------------------------------------

// Header entry beside Profile: opens a sidebar with every "how the app looks and reads"
// preference (language, theme, Urdu font) together, instead of the separate language/appearance
// menus.
const SettingsDrawer = () => {
    const { t } = useTranslation();
    const [opened, setOpened] = useState(false);

    return (<>
        <ActionIcon variant="subtle" size="lg" aria-label={t('settings.title')} onClick={() => setOpened(true)}>
            <IconSettings height={20} />
        </ActionIcon>
        <Drawer opened={opened} onClose={() => setOpened(false)} position="right" title={t('settings.title')} size="xs">
            <SettingsPanel />
        </Drawer>
    </>);
};

export default SettingsDrawer;
