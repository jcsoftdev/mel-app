import { Ionicons } from '@expo/vector-icons'
import { Directory, File as FSFile, Paths } from 'expo-file-system'

import { useFormAdminStore } from '@/store/formAdminStore'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import { FormEditor } from '../../components/admin/FormEditor'
import { FormList } from '../../components/admin/FormList'
import { FormSubmissionDetail } from '../../components/admin/FormSubmissionDetail'
import { FormSubmissionsList } from '../../components/admin/FormSubmissionsList'
import { PermissionList } from '../../components/admin/PermissionList'
import { RoleForm } from '../../components/admin/RoleForm'
import { RoleList } from '../../components/admin/RoleList'
import { UserForm } from '../../components/admin/UserForm'
import { UserList } from '../../components/admin/UserList'
import PermissionsModal from '../../components/PermissionsModal'
import { ThemedText } from '../../components/ThemedText'
import { ThemedView } from '../../components/ThemedView'
import UserRolesModal from '../../components/UserRolesModal'
import Wrapper from '../../components/Wrapper'
import { useThemeColor } from '../../hooks/useThemeColor'
import { apiService } from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useSectionsStore } from '../../store/sectionsStore'
import { FormListResponseDto, FormResponseDto } from '../../types/forms'
import { RoleDto, UserDto } from '../../types/roles'

const { width: screenWidth } = Dimensions.get('window')
const getResponsiveIconSize = () => {
  if (screenWidth < 350) return 20
  if (screenWidth < 400) return 22
  return 24
}

const getResponsiveFontSize = () => {
  if (screenWidth < 350) return 10
  if (screenWidth < 400) return 10.5
  return 11
}

export default function AdminScreen() {
  const [activeSection, setActiveSection] = useState<
    'roles' | 'users' | 'permissions' | 'sections'
  >('roles')
  const [showRoleForm, setShowRoleForm] = useState(false)
  const [showUserForm, setShowUserForm] = useState(false)
  const [userRolesModalVisible, setUserRolesModalVisible] = useState(false)
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false)
  const [selectedRole, setSelectedRole] = useState<RoleDto | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null)
  const [showFormEditor, setShowFormEditor] = useState(false)
  const [selectedForm, setSelectedForm] = useState<FormResponseDto | null>(null)
  const [showSubmissionsList, setShowSubmissionsList] = useState(false)
  const [showSubmissionDetail, setShowSubmissionDetail] = useState(false)
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null)

  const router = useRouter()

  const primaryColor = useThemeColor({}, 'primaryMain')
  const primaryDark = useThemeColor({}, 'primaryDark')
  const themeTextColor = useThemeColor({}, 'text')
  const themeBackgroundColor = useThemeColor({}, 'background')
  const { user } = useAuthStore()
  const { syncSections, syncLoading } = useSectionsStore()
  const { fetchForms } = useFormAdminStore()
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')

  const isAdmin = user?.roles?.includes('admin')

  useEffect(() => {
    if (!isAdmin) {
      router.replace('/(tabs)')
    }
  }, [isAdmin, router])

  if (!isAdmin) {
    return null
  }

  const renderSectionButton = (
    section: 'roles' | 'users' | 'permissions' | 'sections',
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
        size={getResponsiveIconSize()}
        color={activeSection === section ? 'white' : textColor}
        style={styles.buttonIcon}
      />
      <ThemedText
        style={[
          styles.sectionButtonText,
          {
            color: activeSection === section ? 'white' : textColor,
            fontSize: getResponsiveFontSize(),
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
    setSelectedUser(user)
    setUserRolesModalVisible(true)
  }

  const handleManagePermissions = (role: RoleDto) => {
    setSelectedRole(role)
    setPermissionsModalVisible(true)
  }

  const handleEditForm = async (form: FormListResponseDto) => {
    try {
      const response = await apiService.getForm(form.id)
      setSelectedForm(response.data)
      setShowFormEditor(true)
    } catch (error) {
      console.error('Error fetching form:', error)
    }
  }

  const handleViewSubmissions = async (form: FormListResponseDto) => {
    try {
      // Fetch the form data and submissions separately
      const [formResponse, submissionsResponse] = await Promise.all([
        apiService.getForm(form.id),
        apiService.getFormSubmissions(form.id),
      ])

      if (formResponse.data && submissionsResponse.data) {
        // Combine form data with submissions
        const formWithSubmissions = {
          ...formResponse.data,
          submissions: submissionsResponse.data,
        }
        setSelectedForm(formWithSubmissions)
        setShowSubmissionsList(true)
      } else {
        console.error('Failed to fetch form or submissions')
      }
    } catch (error) {
      console.error('Error fetching form submissions:', error)
    }
  }

  const handleDownloadCsv = async (form: FormListResponseDto) => {
    try {
      const response = await apiService.downloadFormSubmissionsCsv(form.id)

      if (response?.error) {
        alert(`Error descargando CSV: ${response.error}`)
        return
      }
      if (!response?.data) {
        alert('No se recibieron datos del servidor. Por favor, inténtalo de nuevo.')
        return
      }

      const filename = `form_submissions_${form.id}_${
        new Date().toISOString().split('T')[0]
      }.csv`

      // Normalize to text
      const data: any = response.data
      let csvText: string
      if (typeof data === 'string') csvText = data
      else if (data && typeof data.text === 'function')
        csvText = await data.text()
      else if (data instanceof Uint8Array)
        csvText = new TextDecoder('utf-8').decode(data)
      else if (data instanceof ArrayBuffer)
        csvText = new TextDecoder('utf-8').decode(new Uint8Array(data))
      else csvText = String(data)

      if (Platform.OS === 'web') return

      const withBom = `\uFEFF${csvText}`

      let savedFile: string | null = null

      if (Platform.OS === 'android') {
        try {
          const dir = await Directory.pickDirectoryAsync()
          const dest = dir.createFile(filename, 'text/csv')
          dest.write(withBom) // sync write
          savedFile = dest.uri
        } catch {
          const dest = new FSFile(Paths.document, filename)
          dest.write(withBom)
          savedFile = dest.uri
        }
      } else {
        const dest = new FSFile(Paths.document, filename)
        dest.write(withBom)
        savedFile = dest.uri
      }

      alert(`CSV guardado`)
    } catch (err) {
      console.error(err)
      alert('Error descargando CSV. Por favor, inténtalo de nuevo.')
    }
  }
  const handleUserSelect = (submission: any) => {
    setSelectedSubmission(submission)
    setShowSubmissionDetail(true)
  }

  const handleBackToForms = () => {
    setShowSubmissionsList(false)
    setSelectedForm(null)
  }

  const handleBackToSubmissions = () => {
    setShowSubmissionDetail(false)
    setSelectedSubmission(null)
  }

  const closeUserRolesModal = () => {
    setUserRolesModalVisible(false)
    setSelectedUser(null)
  }

  const closePermissionsModal = () => {
    setPermissionsModalVisible(false)
    setSelectedRole(null)
  }

  const handleSyncSections = async () => {
    try {
      const success = await syncSections()
      if (success) {
        console.log('Secciones sincronizadas exitosamente')
        // Refresh forms after successful sync
        await fetchForms()
      } else {
        console.error(
          'Error al sincronizar secciones: No se pudo completar la operación'
        )
      }
    } catch (error) {
      console.error('Error al sincronizar secciones:', error)
    }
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
      case 'sections':
        if (showSubmissionDetail && selectedSubmission) {
          return (
            <FormSubmissionDetail
              submission={selectedSubmission}
              onBack={handleBackToSubmissions}
            />
          )
        }

        if (showSubmissionsList && selectedForm) {
          return (
            <FormSubmissionsList
              form={selectedForm}
              onUserSelect={handleUserSelect}
              onBack={handleBackToForms}
            />
          )
        }

        return (
          <View style={styles.contentSection}>
            <ThemedText style={styles.sectionTitle}>
              Gestión de Secciones y Formularios
            </ThemedText>
            <TouchableOpacity
              style={[
                styles.syncButton,
                {
                  backgroundColor: syncLoading ? primaryDark : primaryColor,
                  opacity: syncLoading ? 0.7 : 1,
                },
              ]}
              onPress={handleSyncSections}
              disabled={syncLoading}
            >
              {syncLoading ? (
                <ActivityIndicator size="small" color={themeTextColor} />
              ) : (
                <Ionicons name="sync" size={20} color={'white'} />
              )}
              <ThemedText style={styles.syncButtonText}>
                {syncLoading ? 'Sincronizando...' : 'Sincronizar Secciones'}
              </ThemedText>
            </TouchableOpacity>
            <FormList
              onEditForm={handleEditForm}
              onViewSubmissions={handleViewSubmissions}
              onDownloadCsv={handleDownloadCsv}
            />
          </View>
        )
      default:
        return null
    }
  }

  return (
    <Wrapper>
      <ThemedView style={styles.container}>
        <ThemedText style={styles.title}>Panel de Administración</ThemedText>

        <View style={styles.navigation}>
          {renderSectionButton('roles', 'people', 'Roles')}
          {renderSectionButton('users', 'person', 'Usuarios')}
          {renderSectionButton('permissions', 'shield-checkmark', 'Permisos')}
          {renderSectionButton('sections', 'folder', 'Secciones')}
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

        <UserRolesModal
          visible={userRolesModalVisible}
          user={selectedUser}
          onClose={closeUserRolesModal}
        />

        <PermissionsModal
          visible={permissionsModalVisible}
          role={selectedRole}
          onClose={closePermissionsModal}
        />

        <FormEditor
          visible={showFormEditor}
          form={selectedForm}
          onClose={() => {
            setShowFormEditor(false)
            setSelectedForm(null)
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
    justifyContent: 'space-between',
    paddingHorizontal: screenWidth < 350 ? 12 : 16,
    marginBottom: 20,
    gap: screenWidth < 350 ? 4 : 8,
    flexWrap: screenWidth < 320 ? 'wrap' : 'nowrap',
  },
  sectionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: screenWidth < 350 ? 12 : 16,
    paddingHorizontal: screenWidth < 350 ? 6 : 8,
    borderRadius: 12,
    minHeight: screenWidth < 350 ? 70 : 80,
    maxWidth: screenWidth < 400 ? 100 : 120,
  },
  buttonIcon: {
    marginBottom: 6,
  },
  sectionButtonText: {
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: screenWidth < 350 ? 12 : 14,
    flexShrink: 1,
  },
  content: {
    flex: 1,
  },
  contentSection: {
    flex: 1,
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
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
    marginTop: 16,
  },
  syncButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
})
