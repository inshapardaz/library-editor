import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// import { Helmet, HelmetProvider } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

// UI libraries
import { DirectionProvider, Loader, MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { DatesProvider } from '@mantine/dates';

// Local imports
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/dates/styles.css';
import '@/styles/appearance.css';

import Router from "./router";
import { selectedLanguage, selectedTheme, selectedAccentOverrides, selectedUrduFont } from "@/store/slices/uiSlice";
import { createAppTheme, FORCED_COLOR_SCHEME } from "@/theme";
import { makeAccentPalette } from "@/theme/accent";
import { init } from '@/store/slices/authSlice';
import If from '@/components/if';
// ------------------------------------------------------------------

function App() {
    const { t } = useTranslation();
    const lang = useSelector(selectedLanguage);
    const userLoadStatus = useSelector((state) => state?.auth?.loadUserStatus)
    const dispatch = useDispatch();

    const themeName = useSelector(selectedTheme);
    const accentOverrides = useSelector(selectedAccentOverrides);
    const urduFont = useSelector(selectedUrduFont);
    const accentOverride = accentOverrides?.[themeName] ?? null;
    const theme = useMemo(() => createAppTheme(themeName, accentOverride), [themeName, accentOverride]);

    // The palette and the Urdu typeface (see styles/appearance.css) are attributes on <html>
    useEffect(() => {
        document.documentElement.setAttribute('data-nw-theme', themeName);
    }, [themeName]);
    useEffect(() => {
        document.documentElement.setAttribute('data-urdu-font', urduFont);
    }, [urduFont]);

    // appearance.css's per-theme accent tokens (header/nav highlight, hero CTA, "active tab" /
    // link colour, etc.) are static per [data-nw-theme] - an inline style override on <html>
    // beats that stylesheet rule (no !important there) so the chosen accent reaches them too,
    // not just Mantine's own colors.accent palette (set via createAppTheme above).
    useEffect(() => {
        const root = document.documentElement.style;
        const accentVars = ['--nw-accent-ink', '--nw-chrome-highlight', '--nw-hero-highlight', '--nw-mono-fg', '--nw-cta-bg', '--nw-cta-bg-hover'];
        if (accentOverride) {
            const palette = makeAccentPalette(accentOverride);
            root.setProperty('--nw-accent-ink', accentOverride);
            root.setProperty('--nw-chrome-highlight', accentOverride);
            root.setProperty('--nw-hero-highlight', accentOverride);
            root.setProperty('--nw-mono-fg', accentOverride);
            root.setProperty('--nw-cta-bg', accentOverride);
            root.setProperty('--nw-cta-bg-hover', palette[5]);
        } else {
            accentVars.forEach((name) => root.removeProperty(name));
        }
    }, [accentOverride]);

    useEffect(() => {
        if (userLoadStatus === 'idle')
            dispatch(init());
    }, [dispatch, userLoadStatus]);

    const currentLocal = lang ? lang.locale : 'en';
    return (
        <>
            {/* <HelmetProvider>
        <Helmet htmlAttributes={{ lang: currentLocal }}>
          <title>{t('app')}</title>
        </Helmet> */}
            <DirectionProvider >
                <MantineProvider theme={theme} defaultColorScheme="auto" forceColorScheme={FORCED_COLOR_SCHEME[themeName]}>
                    <DatesProvider settings={{ locale: currentLocal }}>
                        <Notifications limit={5} position="bottom-right" />
                        <ModalsProvider labels={{ confirm: t('actions.yes'), cancel: t('actions.no') }}>
                            <If condition={userLoadStatus === 'loading'}
                                elseChildren={<Router />}>
                                <div style={{ position: 'fixed', top: '50%', left: '50%' }}><Loader /></div>
                            </If>
                        </ModalsProvider>
                    </DatesProvider>
                </MantineProvider>
            </DirectionProvider>
            {/* </HelmetProvider> */}
        </>
    )
}

export default App
