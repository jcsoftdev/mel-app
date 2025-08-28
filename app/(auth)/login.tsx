import ThemedInput from '@/components/ThemedInput'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useThemeColor } from '@/hooks/useThemeColor'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, TouchableOpacity, View, TextInput } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const {
    login,
    isLoading,
    error,
    clearError,
    initializeAuth,
    isAuthenticated,
  } = useAuthStore()
  
  const primaryColor = useThemeColor({}, 'primaryMain')
  const primaryDark = useThemeColor({}, 'primaryDark')
  const primaryLight = useThemeColor({}, 'primaryLight')
  const accentColor = useThemeColor({}, 'accentMain')
  const errorColor = useThemeColor({}, 'error')
  const backgroundColor = useThemeColor({}, 'background')

  useEffect(() => {
    initializeAuth()
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/(tabs)')
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        clearError()
      }, 5000)

      return () => clearTimeout(timer)
    }
  }, [error])

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) {
      setEmailError('El correo electrónico es requerido')
      return false
    }
    if (!emailRegex.test(email)) {
      setEmailError('Por favor ingresa un correo electrónico válido')
      return false
    }
    setEmailError('')
    return true
  }

  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError('La contraseña es requerida')
      return false
    }
    if (password.length < 6) {
      setPasswordError('La contraseña debe tener al menos 6 caracteres')
      return false
    }
    setPasswordError('')
    return true
  }

  const handleLogin = async () => {
    clearError()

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
    } catch (error) {
      console.error('Error de inicio de sesión:', error)
    }
  }

  if (isLoading) {
    return (
      <LinearGradient
        colors={[primaryColor, primaryDark, primaryDark]}
        style={styles.container}
      >
        <ActivityIndicator size="large" color="#FFFFFF" />
        <ThemedText style={styles.loadingText}>
          Verificando autenticación...
        </ThemedText>
      </LinearGradient>
    )
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <LinearGradient
      colors={[primaryColor, primaryDark, primaryDark]}
      style={styles.container}
    >
      <View style={styles.headerContainer}>
        <View style={styles.userIconContainer}>
          <Ionicons name="person" size={60} color="#FFFFFF" />
        </View>
        
        <View style={[styles.logoContainer, { backgroundColor: backgroundColor }]}>
          <ThemedText style={[styles.appName, { color: primaryColor }]}>TRAVIPUR</ThemedText>
        </View>
      </View>

      <View style={styles.formContainer}>
        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: `${errorColor}E6` }]}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        ) : null}

        <View style={styles.inputContainer}>
          <Ionicons name="mail" size={20} color={accentColor} style={styles.inputIcon} />
          <TextInput
            placeholder="Email"
            placeholderTextColor="#CCCCCC"
            value={email}
            onChangeText={(text) => {
              setEmail(text)
              if (emailError) setEmailError('')
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
        </View>
        {emailError ? (
          <ThemedText style={[styles.fieldErrorText, { color: primaryLight }]}>{emailError}</ThemedText>
        ) : null}

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed" size={20} color={accentColor} style={styles.inputIcon} />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#CCCCCC"
            value={password}
            onChangeText={(text) => {
              setPassword(text)
              if (passwordError) setPasswordError('')
            }}
            secureTextEntry={!showPassword}
            style={styles.input}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? "eye" : "eye-off"}
              size={20}
              color={accentColor}
            />
          </TouchableOpacity>
        </View>
        {passwordError ? (
          <ThemedText style={[styles.fieldErrorText, { color: primaryLight }]}>{passwordError}</ThemedText>
        ) : null}

        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: primaryColor, opacity: isLoading ? 0.7 : 1 },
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
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  userIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoContainer: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  formContainer: {
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
  },
  inputContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 25,
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingVertical: 15,
    position: 'relative',
  },
  inputIcon: {
    marginRight: 15,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 40,
  },
  eyeIcon: {
    position: 'absolute',
    right: 20,
    padding: 5,
  },
  button: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  errorContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  fieldErrorText: {
    fontSize: 12,
    marginTop: -15,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
})
