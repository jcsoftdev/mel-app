import { useThemeColor } from '@/hooks/useThemeColor'
import { useRolesStore } from '@/store/rolesStore'
import { RoleDto, UserDto } from '@/types/roles'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

interface UserRolesModalProps {
  visible: boolean
  user: UserDto | null
  onClose: () => void
}

const UserRolesModal: React.FC<UserRolesModalProps> = ({
  visible,
  user,
  onClose,
}) => {
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  const { roles, fetchRoles, updateUserRoles } = useRolesStore()
  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'tint')

  useEffect(() => {
    if (visible) {
      fetchRoles()
      if (user?.roles) {
        setSelectedRoles(user.roles.map((ur) => ur.roleId))
      } else {
        setSelectedRoles([])
      }
    }
  }, [visible, user])

  useEffect(() => {
    if (user?.roles) {
      setSelectedRoles(user.roles.map((ur) => ur.roleId))
    } else {
      setSelectedRoles([])
    }
  }, [user])

  const toggleRole = (roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    )
  }

  const handleSave = async () => {
    if (!user) return

    try {
      await updateUserRoles(user.id, { roleIds: selectedRoles })
      Alert.alert('Éxito', 'Roles de usuario actualizados correctamente')
      onClose()
    } catch (error) {
      Alert.alert('Error', 'Error al actualizar los roles del usuario')
    }
  }

  const renderRole = ({ item: role }: { item: RoleDto }) => {
    const isSelected = selectedRoles.includes(role.id)

    return (
      <TouchableOpacity
        style={[
          styles.roleItem,
          {
            backgroundColor: isSelected ? primaryColor + '20' : 'transparent',
            borderColor: isSelected ? primaryColor : textColor + '30',
          },
        ]}
        onPress={() => toggleRole(role.id)}
      >
        <View style={styles.roleContent}>
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: isSelected ? primaryColor : 'transparent',
                borderColor: primaryColor,
              },
            ]}
          >
            {isSelected && (
              <Text
                style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}
              >
                ✓
              </Text>
            )}
          </View>
          <View style={styles.roleInfo}>
            <Text style={{ color: textColor, fontSize: 16, fontWeight: '500' }}>
              {role.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>
            Gestionar Roles para {user?.name}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.closeButton, { color: primaryColor }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[styles.subtitle, { color: textColor }]}>
            Selecciona los roles para asignar a este usuario:
          </Text>

          <FlatList
            data={roles}
            keyExtractor={(item) => item.id}
            renderItem={renderRole}
            style={styles.rolesList}
            showsVerticalScrollIndicator={false}
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={[styles.buttonText, { color: textColor }]}>
                Cancelar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.saveButton,
                { backgroundColor: primaryColor },
              ]}
              onPress={handleSave}
            >
              <Text style={[styles.buttonText, { color: 'white' }]}>
                Guardar Cambios
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 15,
    opacity: 0.8,
  },
  rolesList: {
    flex: 1,
  },
  roleItem: {
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
    padding: 15,
  },
  roleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButton: {
    // backgroundColor set dynamically
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
})

export default UserRolesModal
