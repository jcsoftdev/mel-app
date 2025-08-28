import ThemedInput from '@/components/ThemedInput'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useThemeColor } from '@/hooks/useThemeColor'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const router = useRouter()
  const {
    login,
    isLoading,
    error,
    clearError,
    initializeAuth,
    isAuthenticated,
  } = useAuthStore()
  const tintColor = useThemeColor({}, 'tint')

  useEffect(() => {
    // Initialize auth on component mount
    initializeAuth()
  }, [])

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      router.replace('/(tabs)')
    }
  }, [isAuthenticated])

  useEffect(() => {
    // Clear error when component unmounts or when inputs change
    if (error) {
      const timer = setTimeout(() => {
        clearError()
      }, 5000) // Clear error after 5 seconds

      return () => clearTimeout(timer)
    }
  }, [error])

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) {
      setEmailError('Email is required')
      return false
    }
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address')
      return false
    }
    setEmailError('')
    return true
  }

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError('Password is required')
      return false
    }
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return false
    }
    setPasswordError('')
    return true
  }

  const handleLogin = async () => {
    // Clear previous errors
    clearError()

    // Validate inputs
    const isEmailValid = validateEmail(email)
    const isPasswordValid = validatePassword(password)

    if (!isEmailValid || !isPasswordValid) {
      return
    }

    try {
      const success = await login(email, password)

      if (success) {
        router.replace('/(tabs)')
      }
      // Error handling is done in the auth store
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  // Show loading while checking authentication status
  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color={tintColor} />
        <ThemedText style={{ marginTop: 16 }}>
          Checking authentication...
        </ThemedText>
      </ThemedView>
    )
  }

  // Don't render login form if already authenticated (will redirect)
  if (isAuthenticated) {
    return null
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.formContainer}>
        <ThemedText style={styles.title}>Welcome Back</ThemedText>

        {error ? (
          <ThemedText style={styles.errorText}>{error}</ThemedText>
        ) : null}

        <ThemedInput
          placeholder="Email"
          value={email}
          onChangeText={(text) => {
            setEmail(text)
            if (emailError) setEmailError('')
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />
        {emailError ? (
          <ThemedText style={styles.fieldErrorText}>{emailError}</ThemedText>
        ) : null}

        <ThemedInput
          placeholder="Password"
          value={password}
          onChangeText={(text) => {
            setPassword(text)
            if (passwordError) setPasswordError('')
          }}
          secureTextEntry
          style={styles.input}
        />
        {passwordError ? (
          <ThemedText style={styles.fieldErrorText}>{passwordError}</ThemedText>
        ) : null}

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: tintColor, opacity: isLoading ? 0.7 : 1 },
          ]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <ThemedText style={styles.buttonText}>Login</ThemedText>
          )}
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  input: {
    width: '100%',
    marginBottom: 15,
  },
  button: {
    width: '100%',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 14,
    marginBottom: 15,
    textAlign: 'center',
  },
  fieldErrorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
})
