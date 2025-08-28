import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'
import { ThemedText } from '../../components/ThemedText'
import { ThemedView } from '../../components/ThemedView'
import Wrapper from '../../components/Wrapper'
import { PermissionList } from '../../components/admin/PermissionList'
import { RoleForm } from '../../components/admin/RoleForm'
import { RoleList } from '../../components/admin/RoleList'
import { UserForm } from '../../components/admin/UserForm'
import { UserList } from '../../components/admin/UserList'
import { useThemeColor } from '../../hooks/useThemeColor'
import { RoleDto, UserDto } from '../../types/roles'

export default function AdminScreen() {
  const [activeSection, setActiveSection] = useState<
    'roles' | 'users' | 'permissions'
  >('roles')
  const [showRoleForm, setShowRoleForm] = useState(false)
  const [showUserForm, setShowUserForm] = useState(false)
  const [selectedRole, setSelectedRole] = useState<RoleDto | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null)

  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')

  const renderSectionButton = (
    section: 'roles' | 'users' | 'permissions',
    icon: string,
    title: string
  ) => (
    <TouchableOpacity
      key={section}
      style={[
        styles.sectionButton,
        {
          backgroundColor:
            activeSection === section ? tintColor : 'transparent',
        },
      ]}
      onPress={() => setActiveSection(section)}
    >
      <Ionicons
        name={icon as any}
        size={24}
        color={activeSection === section ? 'white' : textColor}
        style={styles.buttonIcon}
      />
      <ThemedText
        style={[
          styles.sectionButtonText,
          {
            color: activeSection === section ? 'white' : textColor,
          },
        ]}
      >
        {title}
      </ThemedText>
    </TouchableOpacity>
  )

  const handleCreateRole = () => {
    setSelectedRole(null)
    setShowRoleForm(true)
  }

  const handleEditRole = (role: RoleDto) => {
    setSelectedRole(role)
    setShowRoleForm(true)
  }

  const handleCreateUser = () => {
    setSelectedUser(null)
    setShowUserForm(true)
  }

  const handleEditUser = (user: UserDto) => {
    setSelectedUser(user)
    setShowUserForm(true)
  }

  const handleManageUserRoles = (user: UserDto) => {
    // TODO: Implement user roles management modal
    console.log('Manage roles for user:', user.name)
  }

  const handleManagePermissions = (role: RoleDto) => {
    // TODO: Implement permission management modal
    console.log('Manage permissions for role:', role.name)
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'roles':
        return (
          <RoleList
            onCreateRole={handleCreateRole}
            onEditRole={handleEditRole}
            onRoleSelect={(role) => console.log('Selected role:', role.name)}
          />
        )
      case 'users':
        return (
          <UserList
            onCreateUser={handleCreateUser}
            onEditUser={handleEditUser}
            onManageUserRoles={handleManageUserRoles}
            onUserSelect={(user) => console.log('Selected user:', user.name)}
          />
        )
      case 'permissions':
        return <PermissionList onManagePermissions={handleManagePermissions} />
      default:
        return null
    }
  }

  return (
    <Wrapper>
      <ThemedView style={styles.container}>
        <ThemedText style={styles.title}>Admin Panel</ThemedText>

        <View style={styles.navigation}>
          {renderSectionButton('roles', 'people', 'Roles')}
          {renderSectionButton('users', 'person', 'Users')}
          {renderSectionButton(
            'permissions',
            'shield-checkmark',
            'Permissions'
          )}
        </View>

        <View style={styles.content}>{renderContent()}</View>

        <RoleForm
          visible={showRoleForm}
          role={selectedRole}
          onClose={() => {
            setShowRoleForm(false)
            setSelectedRole(null)
          }}
          onSuccess={() => {
            // Form will handle closing and success message
          }}
        />

        <UserForm
          visible={showUserForm}
          user={selectedUser}
          onClose={() => {
            setShowUserForm(false)
            setSelectedUser(null)
          }}
          onSuccess={() => {
            // Form will handle closing and success message
          }}
        />
      </ThemedView>
    </Wrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  buttonIcon: {
    marginBottom: 4,
  },
  sectionButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  placeholder: {
    textAlign: 'center',
    opacity: 0.5,
    fontStyle: 'italic',
    marginTop: 40,
  },
})
