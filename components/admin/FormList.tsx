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
import { useFormAdminStore } from '../../store/formAdminStore'
import { FormListResponseDto } from '../../types/forms'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface FormListProps {
  onFormSelect?: (form: FormListResponseDto) => void
  onEditForm?: (form: FormListResponseDto) => void
  onViewSubmissions?: (form: FormListResponseDto) => void
  onDownloadCsv?: (form: FormListResponseDto) => void
}

export function FormList({
  onFormSelect,
  onEditForm,
  onViewSubmissions,
  onDownloadCsv,
}: FormListProps) {
  const {
    forms,
    formsLoading,
    formsError,
    fetchForms,
    deleteForm,
    toggleFormActive,
    clearError,
    setSelectedForm,
  } = useFormAdminStore()

  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'icon')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'primaryMain')
  const errorColor = useThemeColor({}, 'error')

  useEffect(() => {
    fetchForms()
  }, [fetchForms])

  useEffect(() => {
    if (formsError) {
      Alert.alert('Error', formsError, [{ text: 'OK', onPress: clearError }])
    }
  }, [formsError, clearError])

  const handleDeleteForm = (form: FormListResponseDto) => {
    Alert.alert(
      'Eliminar Formulario',
      `¿Estás seguro de que quieres eliminar el formulario "${form.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteForm(form.id)
              Alert.alert('Éxito', 'Formulario eliminado exitosamente')
            } catch (error) {
              Alert.alert('Error', 'Error al eliminar el formulario')
            }
          },
        },
      ]
    )
  }

  const renderFormItem = ({ item }: { item: FormListResponseDto }) => (
    <ThemedView style={[styles.formItem, { borderColor }]}>
      <TouchableOpacity
        style={styles.formContent}
        onPress={() => onViewSubmissions?.(item)}
      >
        <View style={styles.formInfo}>
          <View style={styles.formHeader}>
            <ThemedText style={styles.formTitle}>{item.title}</ThemedText>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: item.isActive ? tintColor : errorColor },
              ]}
            >
              <ThemedText style={styles.statusText}>
                {item.isActive ? 'Activo' : 'Inactivo'}
              </ThemedText>
            </View>
          </View>
          {item.description && (
            <ThemedText style={styles.formDescription}>
              {item.description}
            </ThemedText>
          )}
          <ThemedText style={styles.formDate}>
            Creado: {new Date(item.createdAt).toLocaleDateString()}
          </ThemedText>
          <ThemedText style={styles.formSubmissions}>
            {item._count?.submissions || 0} envío(s)
          </ThemedText>
        </View>
      </TouchableOpacity>

      <View style={styles.formActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: tintColor }]}
          onPress={() => onDownloadCsv?.(item)}
        >
          <Ionicons name="download" size={16} color={backgroundColor} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: primaryColor }]}
          onPress={() => onEditForm?.(item)}
        >
          <Ionicons name="pencil" size={16} color={backgroundColor} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: item.isActive ? errorColor : tintColor },
          ]}
          onPress={() => toggleFormActive(item.id)}
        >
          <Ionicons
            name={item.isActive ? 'eye-off' : 'eye'}
            size={16}
            color={backgroundColor}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: errorColor }]}
          onPress={() => handleDeleteForm(item)}
        >
          <Ionicons name="trash" size={16} color={backgroundColor} />
        </TouchableOpacity>
      </View>
    </ThemedView>
  )

  if (formsLoading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.loadingText}>
          Cargando formularios...
        </ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Formularios</ThemedText>
      </View>

      {forms.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="document-text-outline"
            size={64}
            color={textColor}
            style={styles.emptyIcon}
          />
          <ThemedText style={styles.emptyText}>No hay formularios</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Los formularios se crean automáticamente al sincronizar las
            secciones
          </ThemedText>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            data={forms}
            renderItem={renderFormItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ flexGrow: 1, flexShrink: 0 }}
          />
        </View>
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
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
  formItem: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
  },
  formContent: {
    flex: 1,
  },
  formInfo: {
    flex: 1,
  },
  formHeader: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  formDescription: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  formDate: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 2,
  },
  formSubmissions: {
    fontSize: 14,
    opacity: 0.7,
  },
  formActions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
  },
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
