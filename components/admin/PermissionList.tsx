import { Ionicons } from '@expo/vector-icons'
import React, { useEffect } from 'react'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { useRolesStore } from '../../store/rolesStore'
import { RoleDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface PermissionListProps {
  onManagePermissions: (role: RoleDto) => void
}

export function PermissionList({ onManagePermissions }: PermissionListProps) {
  const { roles, rolesLoading, rolesError, fetchRoles, clearErrors } =
    useRolesStore()

  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const borderColor = useThemeColor({}, 'icon')
  const backgroundColor = useThemeColor({}, 'background')
  const cardColor = useThemeColor({}, 'card')
  const primaryColor = useThemeColor({}, 'primaryMain')
  const primaryLight = useThemeColor({}, 'primaryLight')
  const errorColor = useThemeColor({}, 'error')

  useEffect(() => {
    fetchRoles()
  }, [])

  const renderRoleItem = ({ item: role }: { item: RoleDto }) => {
    return (
      <View
        style={[
          styles.roleCard,
          {
            borderColor: borderColor + '30',
            backgroundColor: cardColor,
            shadowColor: primaryColor,
          },
        ]}
      >
        <View style={styles.roleHeader}>
          <View style={[styles.roleIcon, { backgroundColor: primaryLight }]}>
            <Ionicons name="shield-checkmark" size={24} color={primaryColor} />
          </View>
          <View style={styles.roleInfo}>
            <ThemedText style={styles.roleName}>{role.name}</ThemedText>
            <ThemedText style={[styles.roleId, { color: textColor + '80' }]}>
              ID: {role.id}
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.manageButton, { backgroundColor: primaryColor }]}
          onPress={() => onManagePermissions(role)}
        >
          <Ionicons name="settings" size={18} color={backgroundColor} />
          <ThemedText
            style={[styles.manageButtonText, { color: backgroundColor }]}
          >
            Gestionar Permisos
          </ThemedText>
        </TouchableOpacity>
      </View>
    )
  }

  const renderEmptyState = () => (
    <ThemedView style={styles.emptyState}>
      <Ionicons name="shield-outline" size={64} color={textColor + '30'} />
      <ThemedText style={[styles.emptyTitle, { color: textColor + '70' }]}>
        No hay roles disponibles
      </ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: textColor + '50' }]}>
        Crea un rol para comenzar a gestionar permisos
      </ThemedText>
    </ThemedView>
  )

  if (rolesLoading) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="hourglass" size={32} color={primaryColor} />
          <ThemedText style={[styles.loadingText, { color: textColor + '80' }]}>
            Cargando roles...
          </ThemedText>
        </View>
      </ThemedView>
    )
  }

  if (rolesError) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={32} color={errorColor} />
          <ThemedText style={[styles.errorTitle, { color: errorColor }]}>
            Error al cargar roles
          </ThemedText>
          <ThemedText style={[styles.errorText, { color: textColor + '70' }]}>
            {rolesError}
          </ThemedText>
        </View>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="shield-checkmark" size={28} color={tintColor} />
          <ThemedText style={styles.title}>Gestión de Permisos</ThemedText>
        </View>
        <ThemedText style={[styles.subtitle, { color: textColor + '80' }]}>
          Selecciona un rol para gestionar sus permisos
        </ThemedText>
      </View>

      <FlatList
        data={roles}
        renderItem={renderRoleItem}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  header: {
    marginBottom: 24,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  listContainer: {
    paddingBottom: 20,
  },
  separator: {
    height: 12,
  },
  roleCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 24,
  },
  roleId: {
    fontSize: 14,
    fontWeight: '500',
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  manageButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
})
