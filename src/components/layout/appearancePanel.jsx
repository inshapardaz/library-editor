import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { ColorSwatch, Group, SegmentedControl, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';

// Local Imports
import { THEMES, ACCENT_THEMES } from '@/theme';
import { ACCENT_PRESETS, THEME_ACCENT } from '@/theme/accent';
import If from '@/components/if';
import {
    selectedTheme,
    selectedAccentOverrides,
    selectedUrduFont,
    setTheme,
    setAccentColor,
    setUrduFont
} from '@/store/slices/uiSlice';
//----------------------------------------------

// Swatches shown beside each theme's name: [surface, accent]
const SWATCHES = {
    nawishta: ['#f3ead8', '#163831'],
    white: ['#ffffff', '#2f6fdb'],
    dark: ['#0b0e14', '#5b9bf0'],
    sunny: ['#ece2cb', '#b5451b'],
    solarised: ['#11282b', '#e08a4a'],
};

// The site theme — Nawishta, or one of vajehyab.com's four looks (White/Dark/Sunny/Solarised) —
// and the Urdu typeface, both remembered in a cookie shared with the other Nawishta apps. Each
// theme fixes its own light/dark colour scheme, so picking a theme here is also the only
// light/dark control in the app.
const AppearancePanel = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const theme = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const urduFont = useSelector(selectedUrduFont);

    const showAccentPicker = ACCENT_THEMES.includes(theme);
    const defaultAccent = THEME_ACCENT[theme];
    const currentAccent = (accentOverrides?.[theme] ?? defaultAccent)?.toLowerCase();

    return (
        <Stack gap="md" miw={240}>
            <div>
                <Text fw={600} size="sm" mb="xs">{t('appearance.theme')}</Text>
                <SegmentedControl
                    fullWidth
                    orientation="vertical"
                    value={theme}
                    onChange={(value) => dispatch(setTheme(value))}
                    data={THEMES.map((value) => ({
                        value,
                        label: (
                            <Group gap="xs" wrap="nowrap">
                                {SWATCHES[value].map((color) => (
                                    <ColorSwatch key={color} color={color} size={14} withShadow />
                                ))}
                                <Text size="sm">{t(`appearance.themes.${value}`)}</Text>
                            </Group>
                        ),
                    }))}
                />
            </div>
            <If condition={showAccentPicker}>
                <div>
                    <Text fw={600} size="sm" mb="xs">{t('appearance.accentColor')}</Text>
                    <Group gap="xs">
                        <Tooltip label={t('appearance.accentDefault')}>
                            <UnstyledButton onClick={() => dispatch(setAccentColor({ theme, color: null }))}
                                style={{ borderRadius: '50%' }} aria-label={t('appearance.accentDefault')}>
                                <ColorSwatch color={defaultAccent} size={28} withShadow
                                    style={currentAccent === defaultAccent.toLowerCase()
                                        ? { outline: '2px solid var(--mantine-color-accent-6)', outlineOffset: 2 }
                                        : undefined} />
                            </UnstyledButton>
                        </Tooltip>
                        {ACCENT_PRESETS.map((preset) => (
                            <Tooltip key={preset.key} label={t(`appearance.accentColors.${preset.key}`)}>
                                <UnstyledButton onClick={() => dispatch(setAccentColor({ theme, color: preset.hex }))}
                                    style={{ borderRadius: '50%' }} aria-label={t(`appearance.accentColors.${preset.key}`)}>
                                    <ColorSwatch color={preset.hex} size={28} withShadow
                                        style={currentAccent === preset.hex.toLowerCase()
                                            ? { outline: '2px solid var(--mantine-color-accent-6)', outlineOffset: 2 }
                                            : undefined} />
                                </UnstyledButton>
                            </Tooltip>
                        ))}
                    </Group>
                </div>
            </If>
            <div>
                <Text fw={600} size="sm" mb="xs">{t('appearance.urduFont')}</Text>
                <SegmentedControl
                    fullWidth
                    value={urduFont}
                    onChange={(value) => dispatch(setUrduFont(value))}
                    data={[
                        { value: 'nastaleeq', label: t('appearance.nastaleeq') },
                        { value: 'naskh', label: t('appearance.naskh') },
                    ]}
                />
            </div>
        </Stack>
    );
};

export default AppearancePanel;
