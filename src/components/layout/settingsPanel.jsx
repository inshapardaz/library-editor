import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { SegmentedControl, Stack, Text } from '@mantine/core';

// Local Imports
import { languages, selectedLanguage, setLocale } from '@/store/slices/uiSlice';
import AppearancePanel from './appearancePanel';
//----------------------------------------------

// The settings sidebar's contents: language on top of the existing theme/font picker
// (AppearancePanel), so every "how this app looks and reads" preference lives in one place.
const SettingsPanel = () => {
    const { t, i18n } = useTranslation();
    const dispatch = useDispatch();
    const lang = useSelector(selectedLanguage);

    const onLanguageSelected = (val) => {
        i18n.changeLanguage(val);
        dispatch(setLocale(val));
    };

    return (
        <Stack gap="xl">
            <div>
                <Text fw={600} size="sm" mb="xs">{t('appearance.languageTitle')}</Text>
                <SegmentedControl
                    fullWidth
                    orientation="vertical"
                    value={lang?.key}
                    onChange={onLanguageSelected}
                    data={Object.values(languages).map((item) => ({ value: item.key, label: item.name }))}
                />
            </div>
            <AppearancePanel />
        </Stack>
    );
};

export default SettingsPanel;
