import { Ionicons } from '@expo/vector-icons'
import React, { useEffect } from 'react'
import {
  Alert,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { useRolesStore } from '../../store/rolesStore'
import { RoleDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface RoleListProps {
  onRoleSelect?: (role: RoleDto) => void
  onCreateRole?: () => void
  onEditRole?: (role: RoleDto) => void
}

export function RoleList({
  onRoleSelect,
  onCreateRole,
  onEditRole,
}: RoleListProps) {
  const {
    roles,
    rolesLoading,
    rolesError,
    fetchRoles,
    deleteRole,
    clearErrors,
  } = useRolesStore()

  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'icon')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'primaryMain')
  const errorColor = useThemeColor({}, 'error')

  useEffect(() => {
    fetchRoles()
  }, [])

  useEffect(() => {
    if (rolesError) {
      Alert.alert('Error', rolesError, [{ text: 'OK', onPress: clearErrors }])
    }
  }, [rolesError])

  const handleDeleteRole = (role: RoleDto) => {
    Alert.alert(
      'Eliminar Rol',
      `¿Estás seguro de que quieres eliminar el rol "${role.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteRole(role.id)
            if (success) {
              Alert.alert('Éxito', 'Rol eliminado exitosamente')
            }
          },
        },
      ]
    )
  }

  const renderRoleItem = ({ item }: { item: RoleDto }) => (
    <ThemedView style={[styles.roleItem, { borderColor }]}>
      <TouchableOpacity
        style={styles.roleContent}
        onPress={() => onRoleSelect?.(item)}
      >
        <View style={styles.roleInfo}>
          <ThemedText style={styles.roleName}>{item.name}</ThemedText>
          <ThemedText style={styles.roleDate}>
            Creado: {new Date(item.createdAt).toLocaleDateString()}
          </ThemedText>
          {item.userRoles && (
            <ThemedText style={styles.roleUsers}>
              {item.userRoles.length} usuario(s) asignado(s)
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.roleActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: primaryColor }]}
          onPress={() => onEditRole?.(item)}
        >
          <Ionicons name="pencil" size={16} color={backgroundColor} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.deleteButton,
            { backgroundColor: errorColor },
          ]}
          onPress={() => handleDeleteRole(item)}
        >
          <Ionicons name="trash" size={16} color={backgroundColor} />
        </TouchableOpacity>
      </View>
    </ThemedView>
  )

  if (rolesLoading && roles.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>Cargando roles...</ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Roles</ThemedText>
        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: primaryColor }]}
          onPress={onCreateRole}
        >
          <Ionicons name="add" size={20} color={backgroundColor} />
          <ThemedText
            style={[styles.createButtonText, { color: backgroundColor }]}
          >
            Crear Rol
          </ThemedText>
        </TouchableOpacity>
      </View>

      {roles.length === 0 ? (
        <ThemedView style={styles.emptyState}>
          <Ionicons
            name="people-outline"
            size={64}
            color={textColor}
            style={styles.emptyIcon}
          />
          <ThemedText style={styles.emptyText}>No se encontraron roles</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Crea tu primer rol para comenzar
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={roles}
          renderItem={renderRoleItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          refreshing={rolesLoading}
          onRefresh={fetchRoles}
        />
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  list: {
    flex: 1,
  },
  roleItem: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  roleContent: {
    flex: 1,
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  roleDate: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 2,
  },
  roleUsers: {
    fontSize: 14,
    opacity: 0.7,
  },
  roleActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
  },
  deleteButton: {},
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 32,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyIcon: {
    opacity: 0.5,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
})
