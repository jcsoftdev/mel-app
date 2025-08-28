import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { useRolesStore } from '../../store/rolesStore'
import { CreateRoleDto, RoleDto, UpdateRoleDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface RoleFormProps {
  visible: boolean
  role?: RoleDto | null
  onClose: () => void
  onSuccess?: (role: RoleDto) => void
}

export function RoleForm({ visible, role, onClose, onSuccess }: RoleFormProps) {
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { createRole, updateRole, rolesError, clearErrors } = useRolesStore()

  const backgroundColor = useThemeColor({}, 'background')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const inputBackgroundColor = useThemeColor({}, 'icon')

  const isEditing = !!role

  useEffect(() => {
    if (visible) {
      if (role) {
        setName(role.name)
      } else {
        setName('')
      }
      clearErrors()
    }
  }, [visible, role])

  useEffect(() => {
    if (rolesError) {
      Alert.alert('Error', rolesError, [{ text: 'OK', onPress: clearErrors }])
    }
  }, [rolesError])

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Role name is required')
      return
    }

    setIsSubmitting(true)
    try {
      let result: RoleDto | null = null

      if (isEditing && role) {
        const updateData: UpdateRoleDto = { name: name.trim() }
        result = await updateRole(role.id, updateData)
      } else {
        const createData: CreateRoleDto = { name: name.trim() }
        result = await createRole(createData)
      }

      if (result) {
        Alert.alert(
          'Success',
          `Role ${isEditing ? 'updated' : 'created'} successfully`,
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
            {isEditing ? 'Edit Role' : 'Create Role'}
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Role Name</ThemedText>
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
              placeholder="Enter role name"
              placeholderTextColor={textColor + '80'}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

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
              disabled={isSubmitting || !name.trim()}
            >
              {isSubmitting ? (
                <ThemedText style={styles.submitButtonText}>
                  Saving...
                </ThemedText>
              ) : (
                <ThemedText style={styles.submitButtonText}>
                  {isEditing ? 'Update Role' : 'Create Role'}
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </View>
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
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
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
