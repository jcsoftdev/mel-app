import { useThemeColor } from '@/hooks/useThemeColor'
import { useRolesStore } from '@/store/rolesStore'
import { useSectionsStore } from '@/store/sectionsStore'
import { RoleDto } from '@/types/roles'
import { DocumentDto, SectionTreeResponse } from '@/types/sections'
import { Ionicons } from '@expo/vector-icons'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

interface PermissionsModalProps {
  visible: boolean
  role: RoleDto | null
  onClose: () => void
}

const PermissionsModal: React.FC<PermissionsModalProps> = ({
  visible,
  role,
  onClose,
}) => {
  const [selectedSections, setSelectedSections] = useState<string[]>([])
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  const [currentPath, setCurrentPath] = useState<SectionTreeResponse[]>([])
  const [navigationStack, setNavigationStack] = useState<
    SectionTreeResponse[][]
  >([])
  const [currentDocuments, setCurrentDocuments] = useState<DocumentDto[]>([])
  const [pendingChanges, setPendingChanges] = useState<{
    sectionsToAdd: string[]
    sectionsToRemove: string[]
    documentsToAdd: string[]
    documentsToRemove: string[]
  }>({
    sectionsToAdd: [],
    sectionsToRemove: [],
    documentsToAdd: [],
    documentsToRemove: [],
  })
  const [isApplyingChanges, setIsApplyingChanges] = useState(false)
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const {
    sectionPermissions,
    documentPermissions,
    fetchRolePermissions,
    addRoleSectionAccess,
    removeRoleSectionAccess,
    addRoleDocumentAccess,
    removeRoleDocumentAccess,
  } = useRolesStore()

  const { data: sectionsData, fetchSectionsTree } = useSectionsStore()
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'tint')

  useEffect(() => {
    if (visible && role) {
      fetchRolePermissions(role.id)
      fetchSectionsTree()
      setCurrentPath(sectionsData || [])
      setNavigationStack([])
      setCurrentDocuments([])
    }
  }, [visible, role])

  useEffect(() => {
    if (sectionsData && currentPath.length === 0) {
      setCurrentPath(sectionsData)
      setCurrentDocuments([])
    }
  }, [sectionsData])

  useEffect(() => {
    if (role) {
      const roleSectionPermissions = (sectionPermissions || [])
        .filter((sp) => sp.roleId === role.id)
        .map((sp) => sp.sectionId)

      const roleDocumentPermissions = (documentPermissions || [])
        .filter((dp) => dp.roleId === role.id)
        .map((dp) => dp.documentId)

      setSelectedSections(roleSectionPermissions)
      setSelectedDocuments(roleDocumentPermissions)
    }
  }, [sectionPermissions, documentPermissions, role])

  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!visible) {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
      setPendingChanges({
        sectionsToAdd: [],
        sectionsToRemove: [],
        documentsToAdd: [],
        documentsToRemove: [],
      })
    }
  }, [visible])

  const applyPendingChanges = useCallback(async () => {
    if (!role) return

    const {
      sectionsToAdd,
      sectionsToRemove,
      documentsToAdd,
      documentsToRemove,
    } = pendingChanges
    const hasChanges =
      sectionsToAdd.length > 0 ||
      sectionsToRemove.length > 0 ||
      documentsToAdd.length > 0 ||
      documentsToRemove.length > 0

    if (!hasChanges) return

    setIsApplyingChanges(true)

    try {
      if (sectionsToAdd.length > 0) {
        await addRoleSectionAccess(role.id, sectionsToAdd)
      }

      for (const sectionId of sectionsToRemove) {
        await removeRoleSectionAccess(role.id, sectionId)
      }

      for (const documentId of documentsToAdd) {
        await addRoleDocumentAccess(role.id, documentId)
      }

      for (const documentId of documentsToRemove) {
        await removeRoleDocumentAccess(role.id, documentId)
      }

      setPendingChanges({
        sectionsToAdd: [],
        sectionsToRemove: [],
        documentsToAdd: [],
        documentsToRemove: [],
      })
      setLastSaveTime(new Date())
      setShowSuccessMessage(true)

      setTimeout(() => {
        setShowSuccessMessage(false)
      }, 2000)

      return true
    } catch (error) {
      console.error('Error applying permission changes:', error)

      let errorTitle = 'Error al actualizar permisos'
      let errorMessage = 'No se pudieron guardar los cambios'

      if (error instanceof Error) {
        if (
          error.message.includes('network') ||
          error.message.includes('fetch')
        ) {
          errorTitle = 'Error de conexión'
          errorMessage = 'Verifica tu conexión a internet e intenta nuevamente'
        } else if (
          error.message.includes('unauthorized') ||
          error.message.includes('403')
        ) {
          errorTitle = 'Sin permisos'
          errorMessage = 'No tienes autorización para realizar esta acción'
        } else if (
          error.message.includes('not found') ||
          error.message.includes('404')
        ) {
          errorTitle = 'Recurso no encontrado'
          errorMessage = 'El rol o recurso ya no existe'
        } else {
          errorMessage = `${errorMessage}: ${error.message}`
        }
      }

      Alert.alert(errorTitle, errorMessage)
    } finally {
      setIsApplyingChanges(false)
    }
  }, [
    role,
    pendingChanges,
    addRoleSectionAccess,
    removeRoleSectionAccess,
    addRoleDocumentAccess,
    removeRoleDocumentAccess,
  ])

  const debouncedApplyChanges = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }
    debounceTimeoutRef.current = setTimeout(() => {
      applyPendingChanges()
    }, 500)
  }, [applyPendingChanges])

  const toggleSectionAccess = (sectionId: string) => {
    if (!role) return

    const isCurrentlySelected = selectedSections.includes(sectionId)

    if (isCurrentlySelected) {
      setSelectedSections((prev) => prev.filter((id) => id !== sectionId))
      setPendingChanges((prev) => ({
        ...prev,
        sectionsToAdd: prev.sectionsToAdd.filter((id) => id !== sectionId),
        sectionsToRemove: [
          ...prev.sectionsToRemove.filter((id) => id !== sectionId),
          sectionId,
        ],
      }))
    } else {
      setSelectedSections((prev) => [...prev, sectionId])
      setPendingChanges((prev) => ({
        ...prev,
        sectionsToRemove: prev.sectionsToRemove.filter(
          (id) => id !== sectionId
        ),
        sectionsToAdd: [
          ...prev.sectionsToAdd.filter((id) => id !== sectionId),
          sectionId,
        ],
      }))
    }

    debouncedApplyChanges()
  }

  const navigateToSection = (section: SectionTreeResponse) => {
    const hasChildren = section.children && section.children.length > 0
    const hasDocuments = section.documents && section.documents.length > 0

    if (hasChildren || hasDocuments) {
      const hasPendingChanges =
        pendingChanges.sectionsToAdd.length > 0 ||
        pendingChanges.sectionsToRemove.length > 0 ||
        pendingChanges.documentsToAdd.length > 0 ||
        pendingChanges.documentsToRemove.length > 0

      if (hasPendingChanges && !isApplyingChanges) {
        Alert.alert(
          'Cambios pendientes',
          'Tienes cambios sin guardar. Se aplicarán automáticamente al navegar.',
          [
            {
              text: 'Cancelar',
              style: 'cancel',
            },
            {
              text: 'Continuar',
              onPress: () => {
                setNavigationStack((prev) => [...prev, currentPath])
                setCurrentPath(hasChildren ? section.children || [] : [])
                setCurrentDocuments(section.documents || [])
              },
            },
          ]
        )
      } else {
        setNavigationStack((prev) => [...prev, currentPath])
        setCurrentPath(hasChildren ? section.children || [] : [])
        setCurrentDocuments(section.documents || [])
      }
    }
  }

  const toggleDocumentAccess = (documentId: string) => {
    if (!role) return

    const isCurrentlySelected = selectedDocuments.includes(documentId)

    if (isCurrentlySelected) {
      setSelectedDocuments((prev) => prev.filter((id) => id !== documentId))
      setPendingChanges((prev) => ({
        ...prev,
        documentsToAdd: prev.documentsToAdd.filter((id) => id !== documentId),
        documentsToRemove: [
          ...prev.documentsToRemove.filter((id) => id !== documentId),
          documentId,
        ],
      }))
    } else {
      setSelectedDocuments((prev) => [...prev, documentId])
      setPendingChanges((prev) => ({
        ...prev,
        documentsToRemove: prev.documentsToRemove.filter(
          (id) => id !== documentId
        ),
        documentsToAdd: [
          ...prev.documentsToAdd.filter((id) => id !== documentId),
          documentId,
        ],
      }))
    }

    debouncedApplyChanges()
  }

  const navigateBack = () => {
    if (navigationStack.length > 0) {
      const hasPendingChanges =
        pendingChanges.sectionsToAdd.length > 0 ||
        pendingChanges.sectionsToRemove.length > 0 ||
        pendingChanges.documentsToAdd.length > 0 ||
        pendingChanges.documentsToRemove.length > 0

      if (hasPendingChanges && !isApplyingChanges) {
        Alert.alert(
          'Cambios pendientes',
          'Tienes cambios sin guardar. Se aplicarán automáticamente al navegar.',
          [
            {
              text: 'Cancelar',
              style: 'cancel',
            },
            {
              text: 'Continuar',
              onPress: () => {
                const previousPath = navigationStack[navigationStack.length - 1]
                setNavigationStack((prev) => prev.slice(0, -1))
                setCurrentPath(previousPath)
                setCurrentDocuments([])
              },
            },
          ]
        )
      } else {
        const previousPath = navigationStack[navigationStack.length - 1]
        setNavigationStack((prev) => prev.slice(0, -1))
        setCurrentPath(previousPath)
        setCurrentDocuments([])
      }
    }
  }

  const getCurrentBreadcrumb = () => {
    if (navigationStack.length === 0) {
      return 'Root Sections'
    }
    return `Level ${navigationStack.length + 1}`
  }

  const handleClose = async () => {
    const hasPendingChanges =
      pendingChanges.sectionsToAdd.length > 0 ||
      pendingChanges.sectionsToRemove.length > 0 ||
      pendingChanges.documentsToAdd.length > 0 ||
      pendingChanges.documentsToRemove.length > 0

    if (hasPendingChanges && !isApplyingChanges) {
      await applyPendingChanges()
    }

    onClose()
  }

  const renderSection = ({ item: section }: { item: SectionTreeResponse }) => {
    const isSelected = selectedSections.includes(section.id)
    const hasChildren = section.children && section.children.length > 0
    const hasDocuments = section.documents && section.documents.length > 0
    const canNavigate = hasChildren || hasDocuments

    return (
      <View
        style={[
          styles.permissionItem,
          {
            backgroundColor: isSelected ? primaryColor + '15' : backgroundColor,
            borderColor: isSelected ? primaryColor : textColor + '20',
          },
        ]}
      >
        <TouchableOpacity
          style={styles.permissionContent}
          onPress={() => toggleSectionAccess(section.id)}
        >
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
              <Ionicons name="checkmark" size={14} color="white" />
            )}
          </View>
          <View style={styles.permissionInfo}>
            <Ionicons
              name="folder"
              size={18}
              color={primaryColor}
              style={styles.itemIcon}
            />
            <View>
              <Text style={[styles.itemTitle, { color: textColor }]}>
                {section.name}
              </Text>
              <Text style={[styles.itemSubtitle, { color: textColor }]}>
                Sección
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {canNavigate && (
          <TouchableOpacity
            style={styles.navigateButton}
            onPress={() => navigateToSection(section)}
          >
            <Ionicons name="chevron-forward" size={20} color={primaryColor} />
          </TouchableOpacity>
        )}
      </View>
    )
  }

  const renderDocument = ({ item: document }: { item: DocumentDto }) => {
    const isSelected = selectedDocuments.includes(document.id)

    return (
      <View
        style={[
          styles.permissionItem,
          {
            backgroundColor: isSelected ? primaryColor + '15' : backgroundColor,
            borderColor: isSelected ? primaryColor : textColor + '20',
            marginLeft: 20,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.permissionContent}
          onPress={() => toggleDocumentAccess(document.id)}
        >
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
              <Ionicons name="checkmark" size={14} color="white" />
            )}
          </View>
          <View style={styles.permissionInfo}>
            <Ionicons
              name="document"
              size={18}
              color={textColor + '80'}
              style={styles.itemIcon}
            />
            <View>
              <Text style={[styles.itemTitle, { color: textColor }]}>
                {document.title}
              </Text>
              <Text style={[styles.itemSubtitle, { color: textColor }]}>
                Documento
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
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
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: textColor }]}>
              Gestionar Permisos para {role?.name}
            </Text>
            {(isApplyingChanges ||
              showSuccessMessage ||
              pendingChanges.sectionsToAdd.length > 0 ||
              pendingChanges.sectionsToRemove.length > 0 ||
              pendingChanges.documentsToAdd.length > 0 ||
              pendingChanges.documentsToRemove.length > 0) && (
              <View style={styles.statusContainer}>
                {isApplyingChanges && (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={primaryColor} />
                    <Text style={[styles.statusText, { color: textColor }]}>
                      Guardando...
                    </Text>
                  </View>
                )}
                {showSuccessMessage && (
                  <View style={styles.successContainer}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#4CAF50"
                    />
                    <Text style={[styles.statusText, { color: '#4CAF50' }]}>
                      Guardado
                    </Text>
                  </View>
                )}
                {!isApplyingChanges &&
                  !showSuccessMessage &&
                  (pendingChanges.sectionsToAdd.length > 0 ||
                    pendingChanges.sectionsToRemove.length > 0 ||
                    pendingChanges.documentsToAdd.length > 0 ||
                    pendingChanges.documentsToRemove.length > 0) && (
                    <View style={styles.pendingContainer}>
                      <Ionicons name="time-outline" size={16} color="#FF9500" />
                      <Text style={[styles.statusText, { color: '#FF9500' }]}>
                        Cambios pendientes...
                      </Text>
                    </View>
                  )}
              </View>
            )}
          </View>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.closeButton, { color: primaryColor }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.navigationHeader}>
          {navigationStack.length > 0 && (
            <TouchableOpacity style={styles.backButton} onPress={navigateBack}>
              <Ionicons name="chevron-back" size={20} color={primaryColor} />
              <Text style={[styles.backText, { color: primaryColor }]}>
                Atrás
              </Text>
            </TouchableOpacity>
          )}
          <Text style={[styles.breadcrumb, { color: textColor }]}>
            {getCurrentBreadcrumb()}
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Acceso a Secciones
            </Text>
            <Text style={[styles.sectionSubtitle, { color: textColor }]}>
              Selecciona secciones para otorgar acceso. Navega a las carpetas
              para establecer permisos granulares.
            </Text>

            <View style={styles.permissionsList}>
              <FlatList
                data={currentPath}
                keyExtractor={(item) => item.id}
                renderItem={renderSection}
                scrollEnabled={false}
              />

              {currentDocuments.length > 0 && (
                <View style={styles.documentsSection}>
                  <Text style={[styles.documentsHeader, { color: textColor }]}>
                    Documentos en esta sección:
                  </Text>
                  <FlatList
                    data={currentDocuments}
                    keyExtractor={(item) => item.id}
                    renderItem={renderDocument}
                    scrollEnabled={false}
                  />
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: primaryColor,
                opacity: isApplyingChanges ? 0.7 : 1,
              },
            ]}
            onPress={handleClose}
            disabled={isApplyingChanges}
          >
            {isApplyingChanges ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ActivityIndicator
                  size="small"
                  color="white"
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.buttonText, { color: 'white' }]}>
                  Guardando...
                </Text>
              </View>
            ) : (
              <Text style={[styles.buttonText, { color: 'white' }]}>Listo</Text>
            )}
          </TouchableOpacity>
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
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  navigationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  backText: {
    fontSize: 16,
    marginLeft: 5,
  },
  breadcrumb: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 15,
  },
  permissionsList: {
    flex: 1,
  },
  permissionItem: {
    borderWidth: 1.5,
    borderRadius: 16,
    marginBottom: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 70,
  },
  permissionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  navigateButton: {
    padding: 12,
    marginLeft: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderWidth: 2.5,
    borderRadius: 8,
    marginRight: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    marginRight: 14,
    opacity: 0.9,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 22,
  },
  itemSubtitle: {
    fontSize: 14,
    opacity: 0.8,
    fontWeight: '500',
  },
  documentsSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 2,
    borderTopColor: '#e8e8e8',
  },
  documentsHeader: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    opacity: 0.9,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    margin: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerContent: {
    flex: 1,
    flexDirection: 'column',
  },
  statusContainer: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '500',
  },
})

export default PermissionsModal
