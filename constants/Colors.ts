/**
 * Modern and accessible color system for the Travipur Management System interface.
 * Primary: Refined teal/turquoise colors extracted directly from the Travipur logo
 * Accent: Tuned aqua-blue tones to enhance brand identity
 * Using WCAG 2.1 compliant contrast ratios
 */

// Primary color palette - Teal/Aqua from Travipur logo
const primary = {
  50: '#E0F7FA', // Lightest teal
  100: '#B2EBF2', // Light teal
  200: '#80DEEA', // Medium light teal
  300: '#19A4C4', // Bright aqua highlight from logo
  400: '#36B19D', // Balanced aqua-green
  500: '#0A7D8C', // Main Travipur teal (logo mid-tone)
  600: '#0A6D7B', // Slightly darker teal
  700: '#055E6A', // Deep teal
  800: '#024859', // Logo dark navy/blue-green
  900: '#01353F', // Darkest brand tone
}

// Accent color palette - Aqua-blue complements
const accent = {
  300: '#3BAFDA', // Light aqua-blue
  400: '#1C88C7', // Medium aqua-blue
  500: '#1565A0', // Stronger blue-teal
  600: '#0D4F7A', // Deep accent blue
}

const primaryColorLight = primary[500] // Travipur teal (brand mid-tone)
const primaryColorDark = primary[300] // Bright aqua highlight for dark mode

const accentColorLight = accent[400] // Medium aqua-blue
const accentColorDark = accent[300] // Light aqua-blue for dark mode

// Neutral shades for readability
const neutral = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  700: '#616161',
  800: '#2A2A2A',
  900: '#121212',
}

export const Colors = {
  light: {
    text: neutral[900], // Near black for maximum contrast
    background: neutral[50], // Very light gray
    tint: primaryColorLight,
    icon: neutral[700],
    tabIconDefault: neutral[200],
    tabIconSelected: primaryColorLight,
    button: primaryColorLight,
    border: neutral[200],
    success: '#2EAD75', // Emerald-teal for success
    error: '#D32F2F', // Red
    warning: '#FFA726', // Amber
    info: primary[300], // Bright aqua highlight
    card: '#FFFFFF',
    primaryLight: primary[200],
    primaryMain: primaryColorLight,
    primaryDark: primary[800],
    secondary: primary[100],
    accentLight: accent[300],
    accentMain: accentColorLight,
    accentDark: accent[600],
    form: accent[400],
  },
  dark: {
    text: neutral[100],
    background: neutral[900],
    tint: primaryColorDark,
    icon: neutral[200],
    tabIconDefault: neutral[700],
    tabIconSelected: primaryColorDark,
    button: primaryColorDark,
    border: neutral[700],
    success: '#2EAD75', // Emerald-teal still works in dark
    error: '#EF5350',
    warning: '#FFB74D',
    info: accent[300], // Aqua info color
    card: neutral[800],
    primaryLight: primary[100],
    primaryMain: primaryColorDark,
    primaryDark: primary[600],
    secondary: primary[200],
    accentLight: accent[300],
    accentMain: accentColorDark,
    accentDark: accent[500],
    form: accent[400],
  },
}
