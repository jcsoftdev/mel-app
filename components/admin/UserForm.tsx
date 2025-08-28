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
  const inputBackgroundColor = useThemeColor({}, 'icon')

  const isEditing = !!user

  useEffect(() => {
    if (visible) {
      fetchRoles()
      if (user) {
        setName(user.name)
        setEmail(user.email)
        setPassword('')
        // Extract role IDs from user's roles
        const userRoleIds = user.userRoles?.map((ur) => ur.roleId) || []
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
      Alert.alert('Validation Error', 'Name is required')
      return false
    }
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Email is required')
      return false
    }
    if (!isEditing && !password.trim()) {
      Alert.alert('Validation Error', 'Password is required for new users')
      return false
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid email address')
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
          'Success',
          `User ${isEditing ? 'updated' : 'created'} successfully`,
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
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={styles.title}>
            {isEditing ? 'Edit User' : 'Create User'}
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Name</ThemedText>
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
              placeholder="Enter user name"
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
              placeholder="Enter email address"
              placeholderTextColor={textColor + '80'}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>
              Password {isEditing && '(leave blank to keep current)'}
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
              placeholder={isEditing ? 'Enter new password' : 'Enter password'}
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
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
              disabled={isSubmitting}
            >
              <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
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
                <ThemedText style={styles.submitButtonText}>
                  Saving...
                </ThemedText>
              ) : (
                <ThemedText style={styles.submitButtonText}>
                  {isEditing ? 'Update User' : 'Create User'}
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
    borderBottomColor: '#e5e5e5',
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
    backgroundColor: '#6b7280',
  },
  submitButton: {
    // backgroundColor set dynamically
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
})
