import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { useRolesStore } from '../../store/rolesStore'
import { RoleDto } from '../../types/roles'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface PermissionListProps {
  onManagePermissions: (role: RoleDto) => void
}

export function PermissionList({ onManagePermissions }: PermissionListProps) {
  const {
    roles,
    sectionPermissions,
    documentPermissions,
    permissionsLoading,
    permissionsError,
    fetchRoles,
    fetchRolePermissions,
  } = useRolesStore()

  const [selectedRole, setSelectedRole] = useState<RoleDto | null>(null)
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const borderColor = useThemeColor({}, 'icon')

  useEffect(() => {
    fetchRoles()
  }, [])

  useEffect(() => {
    if (selectedRole) {
      fetchRolePermissions(selectedRole.id)
    }
  }, [selectedRole])

  const handleRoleSelect = (role: RoleDto) => {
    setSelectedRole(role)
  }

  const renderRoleItem = (role: RoleDto) => {
    const isSelected = selectedRole?.id === role.id
    return (
      <TouchableOpacity
        key={role.id}
        style={[
          styles.roleItem,
          {
            borderColor,
            backgroundColor: isSelected ? tintColor + '20' : 'transparent',
          },
        ]}
        onPress={() => handleRoleSelect(role)}
      >
        <View style={styles.roleInfo}>
          <ThemedText style={styles.roleName}>{role.name}</ThemedText>
          <ThemedText
            style={[styles.roleDescription, { color: textColor + '80' }]}
          >
            Role ID: {role.id}
          </ThemedText>
        </View>
        <TouchableOpacity
          style={[styles.manageButton, { backgroundColor: tintColor }]}
          onPress={() => onManagePermissions(role)}
        >
          <Ionicons name="settings" size={16} color="white" />
          <ThemedText style={styles.manageButtonText}>Manage</ThemedText>
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  const renderPermissionSection = (
    title: string,
    permissions: any[],
    type: 'section' | 'document'
  ) => (
    <ThemedView style={styles.permissionSection}>
      <ThemedText style={styles.permissionSectionTitle}>{title}</ThemedText>
      {permissions.length > 0 ? (
        permissions.map((permission, index) => (
          <View key={index} style={[styles.permissionItem, { borderColor }]}>
            <View style={styles.permissionInfo}>
              <ThemedText style={styles.permissionName}>
                {type === 'section'
                  ? permission.sectionName
                  : permission.documentName}
              </ThemedText>
              <ThemedText
                style={[styles.permissionAccess, { color: textColor + '80' }]}
              >
                Access: {permission.access}
              </ThemedText>
            </View>
          </View>
        ))
      ) : (
        <ThemedText style={[styles.noPermissions, { color: textColor + '60' }]}>
          No {type} permissions assigned
        </ThemedText>
      )}
    </ThemedView>
  )

  if (permissionsLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>
          Loading permissions...
        </ThemedText>
      </ThemedView>
    )
  }

  if (permissionsError) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.errorText}>
          Error: {permissionsError}
        </ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Permission Management</ThemedText>
      <ThemedText style={[styles.subtitle, { color: textColor + '80' }]}>
        Select a role to view and manage its permissions
      </ThemedText>

      <View style={styles.content}>
        <View style={styles.rolesColumn}>
          <ThemedText style={styles.columnTitle}>Roles</ThemedText>
          <ScrollView
            style={styles.rolesList}
            showsVerticalScrollIndicator={false}
          >
            {roles.map(renderRoleItem)}
          </ScrollView>
        </View>

        <View style={styles.permissionsColumn}>
          <ThemedText style={styles.columnTitle}>
            {selectedRole
              ? `Permissions for ${selectedRole.name}`
              : 'Select a role'}
          </ThemedText>
          {selectedRole ? (
            <ScrollView
              style={styles.permissionsList}
              showsVerticalScrollIndicator={false}
            >
              {renderPermissionSection(
                'Section Permissions',
                sectionPermissions,
                'section'
              )}
              {renderPermissionSection(
                'Document Permissions',
                documentPermissions,
                'document'
              )}
            </ScrollView>
          ) : (
            <ThemedView style={styles.noSelection}>
              <Ionicons
                name="shield-outline"
                size={48}
                color={textColor + '40'}
              />
              <ThemedText
                style={[styles.noSelectionText, { color: textColor + '60' }]}
              >
                Select a role to view its permissions
              </ThemedText>
            </ThemedView>
          )}
        </View>
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    gap: 20,
  },
  rolesColumn: {
    flex: 1,
  },
  permissionsColumn: {
    flex: 2,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  rolesList: {
    flex: 1,
  },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  roleInfo: {
    flex: 1,
  },
  roleName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  roleDescription: {
    fontSize: 12,
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  manageButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  permissionsList: {
    flex: 1,
  },
  permissionSection: {
    marginBottom: 20,
  },
  permissionSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  permissionItem: {
    padding: 12,
    marginBottom: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  permissionAccess: {
    fontSize: 12,
  },
  noPermissions: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  noSelection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noSelectionText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 50,
    color: 'red',
  },
})
