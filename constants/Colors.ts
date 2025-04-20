/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const primaryColorLight = '#007BFF'; // Bright Blue
const primaryColorDark = '#1E90FF'; // Dodger Blue

const secondaryColorLight = '#28A745'; // Green
const secondaryColorDark = '#20C997'; // Light Green

export const Colors = {
  light: {
    text: '#212529', // Dark Gray
    background: '#FFFFFF', // White
    tint: primaryColorLight,
    icon: '#495057', // Medium Gray
    tabIconDefault: '#CED4DA', // Light Gray
    tabIconSelected: primaryColorLight,
    button: secondaryColorLight,
  },
  dark: {
    text: '#F8F9FA', // Light Gray
    background: '#343A40', // Dark Gray
    tint: primaryColorDark,
    icon: '#ADB5BD', // Medium Gray
    tabIconDefault: '#6C757D', // Dark Gray
    tabIconSelected: primaryColorDark,
    button: secondaryColorDark,
  },
};
