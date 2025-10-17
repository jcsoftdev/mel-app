import { ThemedText } from '@/components/ThemedText'
import { useThemeColor } from '@/hooks/useThemeColor'
import { useAuthStore } from '@/store/authStore'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'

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
        style={styles.loadingContainer}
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
      colors={[primaryDark, primaryColor]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.screen}
    >
      <View
        style={[
          styles.phoneCard,
          Platform.select({
            android: { elevation: 10 },
            ios: {
              shadowColor: '#000',
              shadowOpacity: 0.12,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 10 },
            },
          }),
        ]}
      >
        <LinearGradient
          colors={[primaryLight, primaryColor, primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View
            style={[
              styles.logoBadge,
              Platform.select({
                android: { elevation: 6 },
                ios: {
                  shadowColor: '#000',
                  shadowOpacity: 0.15,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 6 },
                },
              }),
            ]}
          >
            <Image
              source={require('@/assets/images/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <ThemedText style={[styles.brandText, { color: '#FFFFFFCC' }]}>
            TRAVIPUR
          </ThemedText>
        </LinearGradient>

        <View
          style={[
            styles.formFloatCard,
            Platform.select({
              android: { elevation: 6 },
              ios: {
                shadowColor: '#000',
                shadowOpacity: 0.08,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 6 },
              },
            }),
          ]}
        >
          {error ? (
            <View
              style={[
                styles.errorContainer,
                { backgroundColor: `${errorColor}E6` },
              ]}
            >
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            </View>
          ) : null}

          <View style={styles.inputRow}>
            <Ionicons
              name="mail"
              size={20}
              color={accentColor}
              style={styles.inputIcon}
            />
            <TextInput
              placeholder="Correo electrónico"
              placeholderTextColor="#9AA0A6"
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
            <ThemedText
              style={[styles.fieldErrorText, { color: primaryColor }]}
            >
              {emailError}
            </ThemedText>
          ) : null}

          <View style={styles.inputRow}>
            <Ionicons
              name="lock-closed"
              size={20}
              color={accentColor}
              style={styles.inputIcon}
            />
            <TextInput
              placeholder="Contraseña"
              placeholderTextColor="#9AA0A6"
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
                name={showPassword ? 'eye' : 'eye-off'}
                size={20}
                color={accentColor}
              />
            </TouchableOpacity>
          </View>
          {passwordError ? (
            <ThemedText
              style={[styles.fieldErrorText, { color: primaryColor }]}
            >
              {passwordError}
            </ThemedText>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={handleLogin}
          disabled={isLoading}
          style={{ width: '100%', paddingHorizontal: 26 }}
        >
          <LinearGradient
            colors={[primaryLight, primaryColor]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.loginButton, { opacity: isLoading ? 0.8 : 1 }]}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ThemedText style={styles.buttonText}>LOGIN</ThemedText>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  phoneCard: {
    width: '92%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    paddingBottom: 24,
  },
  hero: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  logoImage: {
    width: 72,
    height: 72,
  },
  brandText: {
    fontSize: 14,
    letterSpacing: 1.5,
  },
  formFloatCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 18,
    marginTop: -28,
  },
  inputRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
    borderRadius: 14,
    marginBottom: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E7EAEE',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#1F2937',
    fontSize: 16,
    paddingRight: 40,
    fontWeight: '500',
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    padding: 4,
  },
  loginButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  errorContainer: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    width: '100%',
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
  },
  fieldErrorText: {
    fontSize: 12,
    marginTop: -6,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
  linksRow: {
    width: '100%',
    paddingHorizontal: 28,
    marginTop: 12,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  linkText: {
    fontSize: 12,
  },
  linkTextRight: {
    fontSize: 12,
  },
})
