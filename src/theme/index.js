import { Badge, Card, Chip, Divider, Menu, Pagination, Paper, Popover, SegmentedControl, Tabs, createTheme } from '@mantine/core';
import { makeAccentPalette, THEME_ACCENT, DEFAULT_ACCENT } from './accent';

// The app offers five looks, picked in the appearance menu and kept in a cookie shared with the
// other Nawishta apps:
//   nawishta  - the paper/spine design (warm paper, spine green, gold); follows the visitor's OS
//               light/dark preference automatically
//   white     - light theme modelled on vajehyab.com's روشن (White)
//   dark      - dark theme modelled on vajehyab.com's تیرہ (Dark)
//   sunny     - warm paper/sepia theme modelled on vajehyab.com's آفتابی (Sunny)
//   solarised - dark teal theme modelled on vajehyab.com's مہتابی (Solarised)
// Each of the four non-nawishta themes fixes its own colour scheme, so there is no separate
// light/dark toggle — picking a theme picks its scheme too. Surface colours are CSS custom
// properties per theme (styles/appearance.css); the Mantine theme supplies the accent palette,
// type and shape.

export const THEMES = ['nawishta', 'white', 'dark', 'sunny', 'solarised'];
export const DEFAULT_THEME = 'nawishta';

// Only these two generic themes let the user pick their own accent colour; Nawishta/Sunny/
// Solarised keep their own fixed brand colour.
export const ACCENT_THEMES = ['white', 'dark'];

export const FORCED_COLOR_SCHEME = {
    nawishta: undefined,
    white: 'light',
    dark: 'dark',
    sunny: 'light',
    solarised: 'dark',
};

const FONT_FALLBACK = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// The spine green used for the header/footer/nav chrome (see styles/appearance.css for the
// --spine/--paper/--gold custom properties those components are built from).
const SPINE = ['#eaf1ee', '#cfe0d9', '#a9c9bd', '#7fb09d', '#5a9882', '#3d7f69', '#2a6654', '#1f4a40', '#163831', '#0f2621'];

export const createAppTheme = (variant = DEFAULT_THEME, accentOverride = null) => createTheme({
    scale: 0.94,
    primaryColor: 'accent',
    primaryShade: { light: 6, dark: 5 },
    colors: { accent: makeAccentPalette(accentOverride ?? THEME_ACCENT[variant] ?? DEFAULT_ACCENT), spine: SPINE },
    fontFamily: `"Open Sans Variable", "Open Sans", ${FONT_FALLBACK}`,
    headings: {
        fontFamily: `"Open Sans Variable", "Open Sans", ${FONT_FALLBACK}`,
        fontWeight: '700',
        sizes: {
            h1: { fontSize: '2.125rem', lineHeight: '1.25' },
            h2: { fontSize: '1.625rem', lineHeight: '1.3' },
            h3: { fontSize: '1.25rem', lineHeight: '1.3' },
            h4: { fontSize: '1.125rem', lineHeight: '1.35' },
            h5: { fontSize: '1rem', lineHeight: '1.4' },
            h6: { fontSize: '0.875rem', lineHeight: '1.4' },
        },
    },
    defaultRadius: 'sm',
    radius: { xs: '2px', sm: '4px', md: '8px', lg: '16px', xl: '32px' },
    components: {
        Card: Card.extend({
            defaultProps: { radius: 'md', withBorder: true },
            styles: { root: { backgroundColor: 'var(--paper-card)', borderColor: 'var(--nw-line)' } },
        }),
        Paper: Paper.extend({ styles: { root: { backgroundColor: 'var(--paper-card)', borderColor: 'var(--nw-line)' } } }),
        Badge: Badge.extend({ defaultProps: { radius: 'xl' } }),
        Chip: Chip.extend({ defaultProps: { radius: 'xl' } }),
        Pagination: Pagination.extend({ defaultProps: { radius: 'sm' } }),
        // The underline/outline border is hardcoded to Mantine's own gray scale (keyed off
        // light/dark colour scheme only), same issue as Divider below - point it at the theme's
        // own line colour instead so it matches every theme, not just the two Mantine knows about.
        Tabs: Tabs.extend({ defaultProps: { color: 'accent' }, styles: { root: { '--tab-border-color': 'var(--nw-line)' } } }),
        // The root's track background is hardcoded to a plain gray in Mantine's own styles
        // (keyed off light/dark colour scheme, not the `color` prop), so every theme - sunny
        // included, which forces the light scheme - needs it pointed at the theme's own sunken
        // surface colour instead.
        SegmentedControl: SegmentedControl.extend({
            defaultProps: { color: 'accent' },
            styles: {
                root: { backgroundColor: 'var(--paper-deep)', border: '1px solid var(--nw-line)', padding: 'var(--mantine-spacing-xs)' },
                // The selected segment reads as a chunky rounded square sitting inside the pill-shaped
                // track, not a pill itself - give it its own, smaller radius than the root.
                indicator: { borderRadius: 'var(--mantine-radius-md)' },
                control: { border: 'none' },
                label: { padding: 'var(--mantine-spacing-xs)' },
            },
        }),
        Menu: Menu.extend({ styles: { dropdown: { backgroundColor: 'var(--paper-card)', borderColor: 'var(--nw-line)' } } }),
        Popover: Popover.extend({ styles: { dropdown: { backgroundColor: 'var(--paper-card)', borderColor: 'var(--nw-line)' } } }),
        Divider: Divider.extend({ styles: { root: { borderColor: 'var(--nw-line)' } } }),
    },
});
