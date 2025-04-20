/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

/**
 * Modern and accessible color system for the SOLID Management System interface.
 * Primary: Contemporary Red with violet undertones for a modern, sophisticated look
 * Accent: Complementary violet tones to enhance the modern feel
 * Using WCAG 2.1 compliant contrast ratios
 */

// Primary color palette - Modern Red with violet undertones
const primary = {
  50: '#FFF1F5', // Lightest pink-red
  100: '#FFE4ED', // Light pink-red
  200: '#FF4D6D', // Bright red-pink
  300: '#E31B54', // Vibrant red
  400: '#DC004E', // Main primary - Modern crimson
  500: '#C9184A', // Deep red
  600: '#A4133C', // Dark red
}

// Accent color palette - Modern Violet tones
const accent = {
  300: '#C084FC', // Medium violet
  400: '#9333EA', // Rich violet
  500: '#7E22CE', // Deep violet
}

const primaryColorLight = primary[400] // Modern crimson
const primaryColorDark = primary[300] // Vibrant red for dark mode

const accentColorLight = accent[400] // Rich violet
const accentColorDark = accent[300] // Medium violet for dark mode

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
    // Additional semantic colors
    success: '#2E7D32', // Dark green
    error: primary[500], // Deep red for errors
    warning: '#F57C00', // Dark orange
    info: accent[300], // Medium violet for info
    // Primary variations
    primaryLight: primary[200], // Bright red-pink
    primaryMain: primaryColorLight,
    primaryDark: primary[600], // Dark red
    // Accent variations
    accentLight: accent[300], // Medium violet
    accentMain: accentColorLight,
    accentDark: accent[500], // Deep violet
  },
  dark: {
    text: neutral[100], // Very light gray for dark mode
    background: neutral[900], // Very dark gray
    tint: primaryColorDark,
    icon: neutral[200], // Light enough for contrast
    tabIconDefault: neutral[700], // Medium gray
    tabIconSelected: primaryColorDark,
    button: primaryColorDark,
    // Additional semantic colors
    success: '#66BB6A', // Light green for dark mode
    error: primary[300], // Vibrant red for visibility
    warning: '#FFB74D', // Light orange for dark mode
    info: accent[300], // Medium violet for info
    // Primary variations
    primaryLight: primary[100], // Light pink-red
    primaryMain: primaryColorDark,
    primaryDark: primary[400], // Modern crimson
    // Accent variations
    accentLight: accent[300], // Medium violet
    accentMain: accentColorDark,
    accentDark: accent[400], // Rich violet
  },
}
