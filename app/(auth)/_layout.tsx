import { useThemeColor } from '@/hooks/useThemeColor'
import { Stack } from 'expo-router'

export default function AuthLayout() {
  const background = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: background,
        },
        headerTitleStyle: {
          color: textColor,
        },
        headerShown: false,
      }}
    />
  )
}
