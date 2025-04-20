import ThemedButton from '@/components/ThemedButton'
import ThemedInput from '@/components/ThemedInput'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useAuthStore } from '@/store/authStore'
import React, { useState } from 'react'

import { jwtDecode } from 'jwt-decode'
interface LoginProps {
  onLogin: (username: string, password: string) => void
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuthStore()

  const handleLogin = () => {
    // Simulate token retrieval
    const token =
      'eyJ0eXAiOiJKV1QiLCJyb2xlIjoidmlzaXRvciIsImFsZyI6IkVTMjU2Iiwia2lkIjoiZTEwZDIyZGYwZTFkMzhlNDRiYTIwMGNhNmMzMGZmMmUifQ.eyJyb2xlIjoiYWRtaW4ifQ.xx9YQ0-7dmcpot1LsUv5BQ4qcRVpZNB1JwutJtePG_Hj9ORhHdSWMBGxPg38NNYNIIAA3AHoFbmeuwMMHv0hMQ'
    const decodedToken = jwtDecode(token) as { role: string }
    login(decodedToken.role)
    onLogin(username, password)
  }

  return (
    <ThemedView
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        borderRadius: 10,
        width: '100%',
      }}
    >
      <ThemedText style={{ fontSize: 20, fontWeight: 'bold', marginBlock: 20 }}>
        Login
      </ThemedText>
      <ThemedInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <ThemedInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <ThemedButton title="Login" onPress={handleLogin} />
    </ThemedView>
  )
}

export default Login
