import { useRouter } from 'expo-router'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Login from './Login'

export default function Page() {
  const router = useRouter()

  const handleLogin = (username: string, password: string) => {
    console.log('Logged in with:', username, password)
    router.push('/(tabs)')
  }

  return (
    <View style={styles.container}>
      <Login onLogin={handleLogin} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
})
