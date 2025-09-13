import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { useRolesStore } from '../../store/rolesStore'
import { CreateUserDto, UpdateUserDto, UserDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface UserFormProps {
  visible: boolean
  user?: UserDto | null
  onClose: () => void
  onSuccess?: (user: UserDto) => void
}

export function UserForm({ visible, user, onClose, onSuccess }: UserFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { roles, createUser, updateUser, fetchRoles, usersError, clearErrors } =
    useRolesStore()

  const backgroundColor = useThemeColor({}, 'background')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const inputBackgroundColor = useThemeColor({}, 'card')
  const primaryColor = useThemeColor({}, 'primaryMain')
  const borderColor = useThemeColor({}, 'border')
  const cardColor = useThemeColor({}, 'card')
  const accentColor = useThemeColor({}, 'accentMain')

  const isEditing = !!user

  useEffect(() => {
    if (visible) {
      fetchRoles()
      if (user) {
        setName(user.name)
        setEmail(user.email)
        setPassword('')
        // Extract role IDs from user's roles
        const userRoleIds = user.roles?.map((ur) => ur.roleId) || []
        setSelectedRoleIds(userRoleIds)
      } else {
        setName('')
        setEmail('')
        setPassword('')
        setSelectedRoleIds([])
      }
      clearErrors()
    }
  }, [visible, user])

  useEffect(() => {
    if (usersError) {
      Alert.alert('Error', usersError, [{ text: 'OK', onPress: clearErrors }])
    }
  }, [usersError])

  const toggleRoleSelection = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    )
  }

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Error de Validación', 'El nombre es requerido')
      return false
    }
    if (!email.trim()) {
      Alert.alert('Error de Validación', 'El email es requerido')
      return false
    }
    if (!isEditing && !password.trim()) {
      Alert.alert(
        'Error de Validación',
        'La contraseña es requerida para nuevos usuarios'
      )
      return false
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      Alert.alert(
        'Error de Validación',
        'Por favor ingresa una dirección de email válida'
      )
      return false
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      let result: UserDto | null = null

      if (isEditing && user) {
        const updateData: UpdateUserDto = {
          name: name.trim(),
          email: email.trim(),
        }
        if (password.trim()) {
          updateData.password = password.trim()
        }
        result = await updateUser(user.id, updateData)
      } else {
        const createData: CreateUserDto = {
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          roleIds: selectedRoleIds,
        }
        result = await createUser(createData)
      }

      if (result) {
        Alert.alert(
          'Éxito',
          `Usuario ${isEditing ? 'actualizado' : 'creado'} correctamente`,
          [
            {
              text: 'OK',
              onPress: () => {
                onSuccess?.(result!)
                onClose()
              },
            },
          ]
        )
      }
    } catch (error) {
      // Error handling is done through the store
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setName('')
    setEmail('')
    setPassword('')
    setSelectedRoleIds([])
    clearErrors()
    onClose()
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={styles.title}>
            {isEditing ? 'Editar Usuario' : 'Crear Usuario'}
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Nombre</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: inputBackgroundColor,
                  color: textColor,
                  borderColor: inputBackgroundColor,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholder="Ingresa el nombre del usuario"
              placeholderTextColor={textColor + '80'}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: inputBackgroundColor,
                  color: textColor,
                  borderColor: inputBackgroundColor,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              placeholder="Ingresa la dirección de email"
              placeholderTextColor={textColor + '80'}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>
              Contraseña{' '}
              {isEditing && '(dejar en blanco para mantener la actual)'}
            </ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: inputBackgroundColor,
                  color: textColor,
                  borderColor: inputBackgroundColor,
                },
              ]}
              value={password}
              onChangeText={setPassword}
              placeholder={
                isEditing ? 'Ingresa nueva contraseña' : 'Ingresa contraseña'
              }
              placeholderTextColor={textColor + '80'}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

          {!isEditing && (
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Roles</ThemedText>
              <View style={styles.rolesContainer}>
                {roles.map((role) => (
                  <TouchableOpacity
                    key={role.id}
                    style={[
                      styles.roleChip,
                      {
                        backgroundColor: selectedRoleIds.includes(role.id)
                          ? tintColor
                          : inputBackgroundColor,
                      },
                    ]}
                    onPress={() => toggleRoleSelection(role.id)}
                    disabled={isSubmitting}
                  >
                    <ThemedText
                      style={[
                        styles.roleChipText,
                        {
                          color: selectedRoleIds.includes(role.id)
                            ? 'white'
                            : textColor,
                        },
                      ]}
                    >
                      {role.name}
                    </ThemedText>
                    {selectedRoleIds.includes(role.id) && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.cancelButton,
                { backgroundColor: accentColor },
              ]}
              onPress={handleClose}
              disabled={isSubmitting}
            >
              <ThemedText
                style={[styles.cancelButtonText, { color: textColor }]}
              >
                Cancelar
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.submitButton,
                { backgroundColor: tintColor },
                isSubmitting && styles.disabledButton,
              ]}
              onPress={handleSubmit}
              disabled={
                isSubmitting ||
                !name.trim() ||
                !email.trim() ||
                (!isEditing && !password.trim())
              }
            >
              {isSubmitting ? (
                <ThemedText
                  style={[styles.submitButtonText, { color: textColor }]}
                >
                  Guardando...
                </ThemedText>
              ) : (
                <ThemedText
                  style={[styles.submitButtonText, { color: textColor }]}
                >
                  {isEditing ? 'Actualizar Usuario' : 'Crear Usuario'}
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ThemedView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 32,
  },
  form: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  roleChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    paddingBottom: 32,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    // backgroundColor set dynamically
  },
  submitButton: {
    // backgroundColor set dynamically
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
})
