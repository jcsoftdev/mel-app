/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

/**
 * Modern and accessible color system for the Travipur Management System interface.
 * Primary: Teal/Turquoise colors extracted from the Travipur logo
 * Accent: Complementary blue tones to enhance the brand identity
 * Using WCAG 2.1 compliant contrast ratios
 */

// Primary color palette - Teal/Turquoise from Travipur logo
const primary = {
  50: '#E0F7FA', // Lightest teal
  100: '#B2EBF2', // Light teal
  200: '#80DEEA', // Medium light teal
  300: '#4DD0E1', // Bright teal from logo
  400: '#26C6DA', // Medium teal
  500: '#00BCD4', // Standard teal
  600: '#00ACC1', // Main primary - Travipur teal
  700: '#0097A7', // Dark teal
  800: '#00838F', // Darker teal
  900: '#006064', // Darkest teal
}

// Accent color palette - Complementary blue tones
const accent = {
  300: '#64B5F6', // Light blue
  400: '#42A5F5', // Medium blue
  500: '#2196F3', // Standard blue
  600: '#1E88E5', // Dark blue
}

const primaryColorLight = primary[600] // Travipur teal
const primaryColorDark = primary[300] // Bright teal for dark mode

const accentColorLight = accent[500] // Standard blue
const accentColorDark = accent[300] // Light blue for dark mode

// Neutral shades for better readability
const neutral = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  700: '#616161',
  800: '#424242',
  900: '#212121',
}

export const Colors = {
  light: {
    text: neutral[900], // Near black for maximum contrast
    background: neutral[50], // Very light gray for subtle depth
    tint: primaryColorLight,
    icon: neutral[700], // Dark enough for contrast
    tabIconDefault: neutral[200], // Light gray
    tabIconSelected: primaryColorLight,
    button: primaryColorLight,
    border: neutral[200], // Light gray for borders
    success: '#2E7D32', // Dark green
    error: '#D32F2F', // Red for errors
    warning: '#F57C00', // Dark orange
    info: accent[400], // Medium blue for info
    card: '#FFFFFF', // White for cards
    primaryLight: primary[200], // Medium light teal
    primaryMain: primaryColorLight,
    primaryDark: primary[800], // Darker teal
    secondary: primary[100], // Light teal
    accentLight: accent[300], // Light blue
    accentMain: accentColorLight,
    accentDark: accent[600], // Dark blue
  },
  dark: {
    text: neutral[100], // Very light gray for dark mode
    background: neutral[900], // Very dark gray
    tint: primaryColorDark,
    icon: neutral[200], // Light enough for contrast
    tabIconDefault: neutral[700], // Medium gray
    tabIconSelected: primaryColorDark,
    button: primaryColorDark,
    border: neutral[700], // Medium gray for borders in dark mode
    success: '#66BB6A', // Light green for dark mode
    error: '#EF5350', // Light red for visibility
    warning: '#FFB74D', // Light orange for dark mode
    info: accent[300], // Light blue for info
    card: neutral[800], // Dark gray for cards
    primaryLight: primary[100], // Light teal
    primaryMain: primaryColorDark,
    primaryDark: primary[600], // Travipur teal
    secondary: primary[200], // Medium light teal
    accentLight: accent[300], // Light blue
    accentMain: accentColorDark,
    accentDark: accent[500], // Standard blue
  },
}
