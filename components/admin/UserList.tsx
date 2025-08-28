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
import { UserDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface UserListProps {
  onUserSelect?: (user: UserDto) => void
  onCreateUser?: () => void
  onEditUser?: (user: UserDto) => void
  onManageUserRoles?: (user: UserDto) => void
}

export function UserList({
  onUserSelect,
  onCreateUser,
  onEditUser,
  onManageUserRoles,
}: UserListProps) {
  const {
    users,
    usersLoading,
    usersError,
    fetchUsers,
    deleteUser,
    clearErrors,
  } = useRolesStore()

  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'icon')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'primaryMain')
  const errorColor = useThemeColor({}, 'error')
  const accentColor = useThemeColor({}, 'accentMain')

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    if (usersError) {
      Alert.alert('Error', usersError, [{ text: 'OK', onPress: clearErrors }])
    }
  }, [usersError])

  const handleDeleteUser = (user: UserDto) => {
    Alert.alert(
      'Eliminar Usuario',
      `¿Estás seguro de que quieres eliminar al usuario "${user.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteUser(user.id)
            if (success) {
              Alert.alert('Éxito', 'Usuario eliminado correctamente')
            }
          },
        },
      ]
    )
  }

  const renderUserItem = ({ item }: { item: UserDto }) => (
    <ThemedView style={[styles.userItem, { borderColor }]}>
      <TouchableOpacity
        style={styles.userContent}
        onPress={() => onUserSelect?.(item)}
      >
        <View style={styles.userInfo}>
          <ThemedText style={styles.userName}>{item.name}</ThemedText>
          <ThemedText style={styles.userEmail}>{item.email}</ThemedText>
          <ThemedText style={styles.userDate}>
            Creado: {new Date(item.createdAt).toLocaleDateString()}
          </ThemedText>
          {item.roles && (
            <ThemedText style={styles.userRoles}>
              {item.roles.length} rol(es) asignado(s)
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.userActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: accentColor }]}
          onPress={() => onManageUserRoles?.(item)}
        >
          <Ionicons name="people" size={16} color={backgroundColor} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: primaryColor }]}
          onPress={() => onEditUser?.(item)}
        >
          <Ionicons name="pencil" size={16} color={backgroundColor} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.deleteButton,
            { backgroundColor: errorColor },
          ]}
          onPress={() => handleDeleteUser(item)}
        >
          <Ionicons name="trash" size={16} color={backgroundColor} />
        </TouchableOpacity>
      </View>
    </ThemedView>
  )

  if (usersLoading && users.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>Cargando usuarios...</ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Usuarios</ThemedText>
        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: primaryColor }]}
          onPress={onCreateUser}
        >
          <Ionicons name="add" size={20} color={backgroundColor} />
          <ThemedText
            style={[styles.createButtonText, { color: backgroundColor }]}
          >
            Crear Usuario
          </ThemedText>
        </TouchableOpacity>
      </View>

      {users.length === 0 ? (
        <ThemedView style={styles.emptyState}>
          <Ionicons
            name="person-outline"
            size={64}
            color={textColor}
            style={styles.emptyIcon}
          />
          <ThemedText style={styles.emptyText}>
            No se encontraron usuarios
          </ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Crea tu primer usuario para comenzar
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={users.filter((user) => user && user.id)}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          refreshing={usersLoading}
          onRefresh={fetchUsers}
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
  userItem: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  userContent: {
    flex: 1,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    opacity: 0.8,
    marginBottom: 4,
  },
  userDate: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 2,
  },
  userRoles: {
    fontSize: 14,
    opacity: 0.7,
  },
  userActions: {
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
