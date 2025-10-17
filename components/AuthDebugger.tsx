import { storageService } from '@/services/storage'
import { useAuthStore } from '@/store/authStore'
import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

export default function AuthDebugger() {
  const { isAuthenticated, user, isLoading, initializeAuth } = useAuthStore()
  const [storageInfo, setStorageInfo] = useState<{
    hasToken: boolean
    hasUser: boolean
    tokenLength: number
  }>({ hasToken: false, hasUser: false, tokenLength: 0 })

  const checkStorage = async () => {
    const token = await storageService.getToken()
    const user = await storageService.getUser()
    setStorageInfo({
      hasToken: !!token,
      hasUser: !!user,
      tokenLength: token?.length || 0,
    })
  }

  useEffect(() => {
    checkStorage()
  }, [isAuthenticated])

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔍 Información de Debug de Auth</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estado de Zustand:</Text>
        <Text>• Autenticado: {isAuthenticated ? '✅' : '❌'}</Text>
        <Text>• Cargando: {isLoading ? '⏳' : '✅'}</Text>
        <Text>• ID de Usuario: {user?.id || 'Ninguno'}</Text>
        <Text>• Email de Usuario: {user?.email || 'Ninguno'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estado de Almacenamiento:</Text>
        <Text>• Tiene Token: {storageInfo.hasToken ? '✅' : '❌'}</Text>
        <Text>• Longitud de Token: {storageInfo.tokenLength}</Text>
        <Text>• Tiene Usuario: {storageInfo.hasUser ? '✅' : '❌'}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={initializeAuth}>
          <Text style={styles.buttonText}>🔄 Re-inicializar Auth</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={checkStorage}>
          <Text style={styles.buttonText}>📱 Verificar Almacenamiento</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 4,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
})
