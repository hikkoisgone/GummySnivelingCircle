/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#17272f',
    tint: '#176b4e',

    // Core surfaces
    background: '#eef3f4',
    foreground: '#17272f',

    // Cards / elevated surfaces
    card: '#ffffff',
    cardForeground: '#17272f',

    // Primary action color (buttons, links, active states)
    primary: '#176b4e',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#e5eef0',
    secondaryForeground: '#17272f',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#e4ebed',
    mutedForeground: '#65747b',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#d8eee5',
    accentForeground: '#176b4e',

    // Destructive actions (delete, error states)
    destructive: '#b72832',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#d9e3e5',
    input: '#c8d6d9',

    // VicRoads companion brand surfaces
    navy: '#102d4a',
    navySoft: '#1b4567',
    mint: '#d9f2e7',
    mintStrong: '#b8e4d0',
    leaf: '#39ae67',
    paleLavender: '#efeff5',
    paleBlue: '#edf4f5',
    red: '#c52c35',
    redSoft: '#f5dcdd',
    success: '#237c55',
    warmGray: '#f7f8f7',
    homeBackground: '#e9eef7',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 18,
};

export default colors;
