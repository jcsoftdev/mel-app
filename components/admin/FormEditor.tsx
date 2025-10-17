import { useThemeColor } from '@/hooks/useThemeColor'
import { useFormAdminStore } from '@/store/formAdminStore'
import { FormResponseDto } from '@/types/forms'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import DraggableFlatList, {
  RenderItemParams,
} from 'react-native-draggable-flatlist'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface FormEditorProps {
  visible: boolean
  onClose: () => void
  form?: FormResponseDto | null
}

type FieldType = 'SELECT' | 'INPUT_TEXT' | 'INPUT_FILE' | 'INPUT_DATE'

interface FormField {
  id?: string
  label: string
  fieldType: FieldType
  isRequired: boolean
  options?: string[]
  placeholder?: string
}

export const FormEditor: React.FC<FormEditorProps> = ({
  visible,
  onClose,
  form,
}) => {
  const [formTitle, setFormTitle] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [fields, setFields] = useState<FormField[]>([])
  const [editingField, setEditingField] = useState<FormField | null>(null)
  const [showFieldEditor, setShowFieldEditor] = useState(false)

  const { updateForm, createForm } = useFormAdminStore()
  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'border')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'tint')

  useEffect(() => {
    if (form) {
      setFormTitle(form.title)
      setFormDescription(form.description || '')
      setFields(
        form.fields.map((field) => ({
          id: field.id,
          label: field.label,
          fieldType: field.fieldType as FieldType,
          isRequired: field.isRequired,
          options: field.options || [],
          placeholder: undefined,
        }))
      )
    } else {
      setFormTitle('')
      setFormDescription('')
      setFields([])
    }
  }, [form])

  const handleSave = async () => {
    if (!formTitle.trim()) {
      Alert.alert('Error', 'El título del formulario es requerido')
      return
    }

    const formData = {
      title: formTitle,
      description: formDescription,
      fields: fields.map((field) => ({
        label: field.label,
        fieldType: field.fieldType,
        isRequired: field.isRequired,
        options: field.fieldType === 'SELECT' ? field.options : undefined,
      })),
    }

    console.log(JSON.stringify(formData, null, 2), form)

    try {
      if (form) {
        await updateForm(form.id, formData)
        Alert.alert('Éxito', 'Formulario actualizado correctamente')
      } else {
        await createForm(formData)
        Alert.alert('Éxito', 'Formulario creado correctamente')
      }
      onClose()
    } catch (error) {
      Alert.alert('Error', 'Error al guardar el formulario')
    }
  }

  const addField = (type: FieldType) => {
    const newField: FormField = {
      label: '',
      fieldType: type,
      isRequired: false,
      options: type === 'SELECT' ? [''] : undefined,
      placeholder: type === 'INPUT_TEXT' ? '' : undefined,
    }
    setEditingField(newField)
    setShowFieldEditor(true)
  }

  const editField = (field: FormField) => {
    setEditingField(field)
    setShowFieldEditor(true)
  }

  const saveField = (field: FormField) => {
    if (field.id) {
      setFields(fields.map((f) => (f.id === field.id ? field : f)))
    } else {
      setFields([...fields, { ...field, id: Date.now().toString() }])
    }
    setShowFieldEditor(false)
    setEditingField(null)
  }

  const deleteField = (fieldId: string) => {
    setFields(fields.filter((f) => f.id !== fieldId))
  }

  const renderFieldItem = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<FormField>) => (
    <TouchableOpacity
      onLongPress={drag}
      disabled={isActive}
      style={[
        styles.fieldItem,
        { borderColor },
        isActive && { opacity: 0.8, transform: [{ scale: 1.02 }] },
      ]}
    >
      <View style={styles.fieldHeader}>
        <View style={styles.fieldInfo}>
          <ThemedText style={styles.fieldLabel}>
            {item.label || 'Campo sin título'}
          </ThemedText>
          <View style={styles.fieldMeta}>
            <ThemedText style={styles.fieldType}>{item.fieldType}</ThemedText>
            {item.isRequired && (
              <View
                style={[
                  styles.requiredBadge,
                  { backgroundColor: primaryColor },
                ]}
              >
                <ThemedText style={styles.requiredText}>Requerido</ThemedText>
              </View>
            )}
          </View>
        </View>
        <View style={styles.fieldActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => editField(item)}
          >
            <ThemedText style={[styles.actionText, { color: primaryColor }]}>
              Editar
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => item.id && deleteField(item.id)}
          >
            <ThemedText style={styles.deleteText}>Eliminar</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  )

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onClose}>
            <ThemedText style={styles.cancelButton}>Cancelar</ThemedText>
          </TouchableOpacity>
          <ThemedText style={styles.title}>
            {form ? 'Editar Formulario' : 'Crear Formulario'}
          </ThemedText>
          <TouchableOpacity onPress={handleSave}>
            <ThemedText style={[styles.saveButton, { color: primaryColor }]}>
              Guardar
            </ThemedText>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Detalles del Formulario
            </ThemedText>
            <TextInput
              style={[styles.input, { borderColor, color: textColor }]}
              placeholder="Título del Formulario"
              value={formTitle}
              onChangeText={setFormTitle}
              placeholderTextColor={textColor + '80'}
            />
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { borderColor, color: textColor },
              ]}
              placeholder="Descripción del Formulario (opcional)"
              value={formDescription}
              onChangeText={setFormDescription}
              multiline
              numberOfLines={3}
              placeholderTextColor={textColor + '80'}
            />
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Campos del Formulario
            </ThemedText>

            <View style={styles.fieldButtons}>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: primaryColor }]}
                onPress={() => addField('INPUT_TEXT')}
              >
                <ThemedText style={styles.addButtonText}>
                  + Campo de Texto
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: primaryColor }]}
                onPress={() => addField('SELECT')}
              >
                <ThemedText style={styles.addButtonText}>
                  + Lista Desplegable
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: primaryColor }]}
                onPress={() => addField('INPUT_FILE')}
              >
                <ThemedText style={styles.addButtonText}>
                  + Subir Foto
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: primaryColor }]}
                onPress={() => addField('INPUT_DATE')}
              >
                <ThemedText style={styles.addButtonText}>+ Fecha</ThemedText>
              </TouchableOpacity>
            </View>

            {fields.length > 0 && (
              <View style={styles.dragListContainer}>
                <ThemedText style={styles.dragHint}>
                  Mantén y arrastra para reordenar campos
                </ThemedText>
                <DraggableFlatList
                  data={fields}
                  onDragEnd={({ data }) => setFields(data)}
                  keyExtractor={(item, index) => item.id || index.toString()}
                  renderItem={renderFieldItem}
                  scrollEnabled={false}
                />
              </View>
            )}
          </View>
        </ScrollView>

        <FieldEditor
          visible={showFieldEditor}
          field={editingField}
          onSave={saveField}
          onCancel={() => {
            setShowFieldEditor(false)
            setEditingField(null)
          }}
        />
      </ThemedView>
    </Modal>
  )
}

interface FieldEditorProps {
  visible: boolean
  field: FormField | null
  onSave: (field: FormField) => void
  onCancel: () => void
}

const FieldEditor: React.FC<FieldEditorProps> = ({
  visible,
  field,
  onSave,
  onCancel,
}) => {
  const [label, setLabel] = useState('')
  const [required, setRequired] = useState(false)
  const [placeholder, setPlaceholder] = useState('')
  const [options, setOptions] = useState<string[]>([])

  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'border')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'tint')

  useEffect(() => {
    if (field) {
      setLabel(field.label)
      setRequired(field.isRequired)
      setPlaceholder(field.placeholder || '')
      setOptions(field.options || [''])
    }
  }, [field])

  const handleSave = () => {
    if (!label.trim()) {
      Alert.alert('Error', 'El nombre del campo es requerido')
      return
    }

    if (field?.fieldType === 'SELECT') {
      const validOptions = options.filter((opt) => opt.trim())
      if (validOptions.length === 0) {
        Alert.alert(
          'Error',
          'Debe agregar al menos una opción a la lista desplegable'
        )
        return
      }
    }

    const updatedField: FormField = {
      ...field!,
      label,
      isRequired: required,
      placeholder: field?.fieldType === 'INPUT_TEXT' ? placeholder : undefined,
      options:
        field?.fieldType === 'SELECT'
          ? options.filter((opt) => opt.trim())
          : undefined,
    }

    onSave(updatedField)
  }

  const addOption = () => {
    setOptions([...options, ''])
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index))
  }

  if (!field) return null

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={[styles.header, { borderBottomColor: borderColor }]}>
          <TouchableOpacity onPress={onCancel}>
            <ThemedText style={styles.cancelButton}>Cancelar</ThemedText>
          </TouchableOpacity>
          <ThemedText style={styles.title}>Editar Campo</ThemedText>
          <TouchableOpacity onPress={handleSave}>
            <ThemedText style={[styles.saveButton, { color: primaryColor }]}>
              Guardar
            </ThemedText>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Configuración del Campo
            </ThemedText>

            <TextInput
              style={[styles.input, { borderColor, color: textColor }]}
              placeholder="Nombre del Campo"
              value={label}
              onChangeText={setLabel}
              placeholderTextColor={textColor + '80'}
            />

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setRequired(!required)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkbox,
                  { borderColor: required ? primaryColor : borderColor },
                  required && { backgroundColor: primaryColor, borderWidth: 1 },
                ]}
              >
                {required && (
                  <ThemedText style={styles.checkmark}>✓</ThemedText>
                )}
              </View>
              <ThemedText style={[styles.checkboxLabel, { color: textColor }]}>
                Campo Requerido
              </ThemedText>
            </TouchableOpacity>

            {field.fieldType === 'INPUT_TEXT' && (
              <TextInput
                style={[styles.input, { borderColor, color: textColor }]}
                placeholder="Texto de Ayuda (placeholder)"
                value={placeholder}
                onChangeText={setPlaceholder}
                placeholderTextColor={textColor + '80'}
              />
            )}

            {field.fieldType === 'SELECT' && (
              <View>
                <ThemedText style={styles.subsectionTitle}>Opciones</ThemedText>
                {options.map((option, index) => (
                  <View key={index} style={styles.optionRow}>
                    <TextInput
                      style={[
                        styles.optionInput,
                        { borderColor, color: textColor },
                      ]}
                      placeholder={`Opción ${index + 1}`}
                      value={option}
                      onChangeText={(value) => updateOption(index, value)}
                      placeholderTextColor={textColor + '80'}
                    />
                    <TouchableOpacity
                      style={styles.removeOptionButton}
                      onPress={() => removeOption(index)}
                    >
                      <ThemedText style={styles.removeOptionText}>×</ThemedText>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.addOptionButton, { borderColor }]}
                  onPress={addOption}
                >
                  <ThemedText
                    style={[styles.addOptionText, { color: primaryColor }]}
                  >
                    + Agregar Opción
                  </ThemedText>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </ThemedView>
    </Modal>
  )
}

const styles = {
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold' as const,
  },
  cancelButton: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: 'bold' as const,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    marginBottom: 12,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top' as const,
  },
  fieldButtons: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 8,
    marginBottom: 16,
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  fieldItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  fieldHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  fieldType: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fieldActions: {
    flexDirection: 'row' as const,
    gap: 12,
  },
  editButton: {
    padding: 4,
  },
  deleteButton: {
    padding: 4,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#ff4444',
  },
  checkboxContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  checkmark: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold' as const,
    lineHeight: 20,
  },
  checkboxLabel: {
    fontSize: 16,
  },
  optionRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 8,
  },
  optionInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
    marginRight: 8,
  },
  removeOptionButton: {
    width: 30,
    height: 30,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    backgroundColor: '#ff4444',
    borderRadius: 15,
  },
  removeOptionText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold' as const,
  },
  addOptionButton: {
    borderWidth: 1,
    borderStyle: 'dashed' as const,
    borderRadius: 6,
    padding: 12,
    alignItems: 'center' as const,
    marginTop: 8,
  },
  addOptionText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  dragListContainer: {
    marginTop: 8,
  },
  dragHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center' as const,
    fontStyle: 'italic' as const,
  },
  fieldInfo: {
    flex: 1,
  },
  fieldMeta: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginTop: 4,
    gap: 8,
  },
  requiredBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  requiredText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold' as const,
  },
}
