import { ThemedDateInput } from '@/components/ThemedDateInput'
import ThemedFileInput from '@/components/ThemedFileInput'
import ThemedInput from '@/components/ThemedInput'
import ThemedSelect from '@/components/ThemedSelect'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { Config } from '@/constants/Config'
import { useThemeColor } from '@/hooks/useThemeColor'
import { apiService } from '@/services/api'
import { useFormStore } from '@/store/formStore'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'

const { width } = Dimensions.get('window')

export default function FormsScreen() {
  const router = useRouter()
  const { formId } = useLocalSearchParams<{ formId: string }>()
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fadeAnim] = useState(new Animated.Value(0))
  const [slideAnim] = useState(new Animated.Value(50))
  const [refreshing, setRefreshing] = useState(false)
  const [isEditingMode, setIsEditingMode] = useState(false) // True = editing form | False = viewing form

  const {
    currentForm,
    formData,
    isSubmitting,
    errors,
    validationErrors,
    existingSubmission,
    originalFormData,
    setCurrentForm,
    updateFieldValue,
    updateFieldFile,
    clearErrors,
    validateForm,
    resetForm,
    submitForm,
    fetchExistingSubmission,
  } = useFormStore()

  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const cardColor = useThemeColor({}, 'card')
  const borderColor = useThemeColor({}, 'border')
  const primaryColor = useThemeColor({}, 'tint')
  const errorColor = useThemeColor({}, 'error')
  const successColor = useThemeColor({}, 'success')
  const formColor = useThemeColor({}, 'tabIconDefault')

  useEffect(() => {
    const fetchForm = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const decodedFormId = decodeURIComponent(formId)
        const response = await apiService.getForm(decodedFormId)
        if (response.data) {
          setCurrentForm(response.data)
          setSelectedFormId(decodedFormId)

          // Fetch existing submission for this form
          await fetchExistingSubmission(decodedFormId)

          // Animate form entrance
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ]).start()
        } else {
          setError(response.error || 'Error al cargar el formulario')
        }
      } catch (err) {
        setError('Error de conexión al cargar el formulario')
      } finally {
        setIsLoading(false)
      }
    }

    fetchForm()
  }, [formId, setCurrentForm, fadeAnim, slideAnim, fetchExistingSubmission])

  // Reload form whenever screen is focused (fixes blank page on re-entry)
  useFocusEffect(
    useCallback(() => {
      const reloadForm = async () => {
        try {
          const decodedFormId = decodeURIComponent(formId)
          const response = await apiService.getForm(decodedFormId)
          if (response.data) {
            setCurrentForm(response.data)
            setSelectedFormId(decodedFormId)
            await fetchExistingSubmission(decodedFormId)
          }
        } catch (err) {
          // Error reloading form on focus - continue silently
        }
      }

      reloadForm()
    }, [formId, setCurrentForm, fetchExistingSubmission])
  )

  useEffect(() => {
    if (currentForm) {
      // Determine initial editing state based on whether there's an existing submission
      if (existingSubmission) {
        // If there's an existing submission, start in VIEW mode (not editing)
        setIsEditingMode(false)
      } else {
        // If no existing submission, start in EDIT mode (filling the form for the first time)
        setIsEditingMode(true)
      }
    }
  }, [currentForm, existingSubmission])

  const hasUnsavedChanges = useMemo(() => {
    if (!isEditingMode || !originalFormData) {
      return false
    }

    const hasChanges = formData.some((field, index) => {
      const originalField = originalFormData[index]
      if (!originalField) {
        return true
      }

      const valueChanged = field.value !== originalField.value
      const fileChanged = field.file !== originalField.file

      return valueChanged || fileChanged
    })

    return hasChanges
  }, [formData, originalFormData, isEditingMode])

  const handleRefresh = async () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        'Cambios no guardados',
        'Tienes cambios sin guardar en el formulario. ¿Deseas continuar? Se perderán los cambios.',
        [
          {
            text: 'Cancelar',
            style: 'cancel',
          },
          {
            text: 'Continuar',
            style: 'destructive',
            onPress: async () => {
              setRefreshing(true)
              try {
                const decodedFormId = decodeURIComponent(formId)
                const response = await apiService.getForm(decodedFormId)
                if (response.data) {
                  setCurrentForm(response.data)
                  setIsEditingMode(false)
                  await fetchExistingSubmission(decodedFormId)
                }
              } catch (err) {
                // Error refreshing form
              } finally {
                setRefreshing(false)
              }
            },
          },
        ]
      )
    } else {
      setRefreshing(true)
      try {
        const decodedFormId = decodeURIComponent(formId)
        const response = await apiService.getForm(decodedFormId)
        if (response.data) {
          setCurrentForm(response.data)
          setIsEditingMode(false)
          await fetchExistingSubmission(decodedFormId)
        }
      } catch (err) {
        // Error refreshing form
      } finally {
        setRefreshing(false)
      }
    }
  }

  const handleSubmit = async () => {
    clearErrors()
    if (!validateForm()) {
      return
    }

    const success = await submitForm()
    if (success) {
      Alert.alert(
        'Éxito',
        isEditingMode && existingSubmission
          ? 'Formulario actualizado correctamente'
          : 'Formulario enviado correctamente',
        [
          {
            text: 'OK',
            onPress: () => {
              setSelectedFormId(null)
              setCurrentForm(null)
              setIsEditingMode(false)
              router.back()
            },
          },
        ]
      )
    }
  }

  const handleReset = () => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que quieres limpiar el formulario?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: resetForm,
        },
      ]
    )
  }

  const getFieldValue = (fieldId: string) => {
    const fieldValue =
      formData.find((field) => field.fieldId === fieldId)?.value || ''
    return fieldValue
  }

  const getFieldFile = (fieldId: string) => {
    return formData.find((field) => field.fieldId === fieldId)?.file || null
  }

  const getFieldError = (fieldId: string) => {
    return validationErrors?.[fieldId] || errors?.[fieldId] || ''
  }

  const formProgress = useMemo(() => {
    if (!currentForm) return 0
    const totalFields = currentForm.fields.length
    const filledFields = currentForm.fields.filter((field) => {
      const value = getFieldValue(field.id)
      const file = getFieldFile(field.id)
      const hasExistingFile = !!existingSubmission?.files?.find(
        (f: any) => f.fieldId === field.id
      )
      const isFilled =
        field.fieldType === 'INPUT_FILE'
          ? !!(file || hasExistingFile)
          : !!(value && value.toString().trim())
      return isFilled
    }).length
    return totalFields > 0 ? (filledFields / totalFields) * 100 : 0
  }, [currentForm, formData, isEditingMode, existingSubmission])

  const isFormValid = useMemo(() => {
    if (!currentForm) return false
    return currentForm.fields.every((field) => {
      if (!field.isRequired) return true
      const value = getFieldValue(field.id)
      const file = getFieldFile(field.id)
      const hasExistingFile = !!existingSubmission?.files?.find(
        (f: any) => f.fieldId === field.id
      )
      const isFilled =
        field.fieldType === 'INPUT_FILE'
          ? !!(file || hasExistingFile)
          : !!(value && value.toString().trim())
      return isFilled
    })
  }, [currentForm, formData, isEditingMode, existingSubmission])

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primaryColor} />
          <ThemedText style={styles.loadingText}>
            Cargando formulario...
          </ThemedText>
        </View>
      </ThemedView>
    )
  }

  if (error) {
    return (
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle" size={48} color={errorColor} />
          <ThemedText
            style={[styles.loadingText, { color: errorColor, marginTop: 16 }]}
          >
            {error}
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: primaryColor, marginTop: 20 },
            ]}
            onPress={() => {
              setError(null)
              // Trigger refetch by updating a dependency
              setIsLoading(true)
            }}
          >
            <ThemedText style={styles.submitButtonText}>Reintentar</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    )
  }

  // If formId is provided and form is loaded, render the form directly
  if (formId && currentForm) {
    return (
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={primaryColor}
              colors={[primaryColor]}
            />
          }
        >
          <Animated.View
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.headerContent}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <ThemedText style={styles.title}>
                  {currentForm.title}
                </ThemedText>
                {isEditingMode && (
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: primaryColor, marginLeft: 12 },
                    ]}
                  >
                    <ThemedText style={[styles.statusText, { color: 'white' }]}>
                      {existingSubmission ? 'Editando' : 'Rellenando'}
                    </ThemedText>
                  </View>
                )}
              </View>
              {currentForm.description && (
                <ThemedText style={[styles.subtitle, { color: textColor }]}>
                  {currentForm.description}
                </ThemedText>
              )}
              {existingSubmission && !isEditingMode && (
                <ThemedText
                  style={[
                    styles.subtitle,
                    { color: primaryColor, marginTop: 8 },
                  ]}
                >
                  Tu envío del{' '}
                  {new Date(existingSubmission.submittedAt).toLocaleDateString(
                    'es-ES',
                    {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }
                  )}{' '}
                  a las{' '}
                  {new Date(existingSubmission.submittedAt).toLocaleTimeString(
                    'es-ES',
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                    }
                  )}
                </ThemedText>
              )}

              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                  <ThemedText style={styles.progressLabel}>
                    Progreso del formulario
                  </ThemedText>
                  <ThemedText
                    style={[styles.progressPercentage, { color: primaryColor }]}
                  >
                    {' '}
                    {Math.round(formProgress)}%
                  </ThemedText>
                </View>
                <View
                  style={[styles.progressBar, { backgroundColor: borderColor }]}
                >
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: primaryColor,
                        width: `${formProgress}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.formContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {Object.keys(errors).length > 0 && (
              <View
                style={[
                  styles.errorContainer,
                  {
                    backgroundColor: errorColor + '20',
                    borderColor: errorColor,
                  },
                ]}
              >
                <Ionicons
                  name="alert-circle"
                  size={20}
                  color={errorColor}
                  style={{ marginRight: 8 }}
                />
                <ThemedText style={[styles.errorText, { color: errorColor }]}>
                  {Object.keys(errors).length > 0
                    ? Object.values(errors).join(', ')
                    : ''}
                </ThemedText>
              </View>
            )}

            {currentForm.fields.map((field) => {
              const fieldError = getFieldError(field.id)

              return (
                <View key={field.id} style={styles.fieldContainer}>
                  <ThemedText style={styles.fieldLabel}>
                    {field.label}
                    {field.isRequired && (
                      <ThemedText
                        style={[styles.required, { color: errorColor }]}
                      >
                        {' '}
                        *
                      </ThemedText>
                    )}
                  </ThemedText>

                  {field.fieldType === 'INPUT_TEXT' &&
                    (isEditingMode ? (
                      <ThemedInput
                        value={getFieldValue(field.id)}
                        onChangeText={(value) =>
                          updateFieldValue(field.id, value)
                        }
                        placeholder={`Ingresa ${field.label.toLowerCase()}`}
                        multiline={
                          !!(
                            field.validation?.maxLength &&
                            field.validation.maxLength > 100
                          )
                        }
                      />
                    ) : (
                      <ThemedView
                        style={[
                          styles.textInput,
                          {
                            backgroundColor: cardColor,
                            borderColor: borderColor,
                            borderWidth: 1,
                            minHeight: !!(
                              field.validation?.maxLength &&
                              field.validation.maxLength > 100
                            )
                              ? 120
                              : 52,
                            padding: 16,
                            borderRadius: 10,
                          },
                        ]}
                      >
                        <ThemedText style={{ color: textColor }}>
                          {getFieldValue(field.id) || 'No proporcionado'}
                        </ThemedText>
                      </ThemedView>
                    ))}

                  {field.fieldType === 'SELECT' && (
                    <ThemedSelect
                      value={getFieldValue(field.id)}
                      onValueChange={(value) =>
                        updateFieldValue(field.id, value)
                      }
                      options={field.options || []}
                      placeholder={'Selecciona una opción'}
                      disabled={!isEditingMode}
                      error={fieldError}
                    />
                  )}

                  {field.fieldType === 'INPUT_DATE' &&
                    (isEditingMode ? (
                      <ThemedDateInput
                        value={getFieldValue(field.id)}
                        onChangeDate={(date) =>
                          updateFieldValue(field.id, date)
                        }
                        placeholder={'Selecciona una fecha'}
                        disabled={false}
                        error={fieldError}
                      />
                    ) : (
                      <ThemedView
                        style={[
                          styles.textInput,
                          {
                            backgroundColor: cardColor,
                            borderColor: borderColor,
                            borderWidth: 1,
                            padding: 16,
                            borderRadius: 10,
                          },
                        ]}
                      >
                        <ThemedText style={{ color: textColor }}>
                          {getFieldValue(field.id)
                            ? new Date(
                                getFieldValue(field.id)
                              ).toLocaleDateString('es-ES', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })
                            : 'No proporcionado'}
                        </ThemedText>
                      </ThemedView>
                    ))}

                  {field.fieldType === 'INPUT_FILE' && (
                    <ThemedFileInput
                      value={getFieldFile(field.id)}
                      onFileChange={(file) => updateFieldFile(field.id, file)}
                      placeholder={'Seleccionar foto'}
                      error={fieldError}
                      disabled={!isEditingMode}
                      fieldId={field.id}
                      isEditMode={isEditingMode}
                      existingFileId={
                        existingSubmission?.files?.find(
                          (f: any) => f.fieldId === field.id
                        )?.id
                      }
                      existingFileBase64={
                        existingSubmission?.files?.find(
                          (f: any) => f.fieldId === field.id
                        )?.base64Content
                      }
                    />
                  )}
                </View>
              )
            })}

            {/* Button logic based on state */}
            {!existingSubmission || !Config.features.enableFormEditMode ? (
              // First time submission - show submit button
              isEditingMode ? (
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      {
                        backgroundColor: cardColor,
                        borderColor: borderColor,
                        borderWidth: 1,
                      },
                    ]}
                    onPress={handleReset}
                    disabled={isSubmitting}
                  >
                    <ThemedText
                      style={[styles.cancelButtonText, { color: textColor }]}
                    >
                      Limpiar
                    </ThemedText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.submitButton,
                      {
                        backgroundColor: isFormValid
                          ? primaryColor
                          : borderColor,
                        opacity: isFormValid ? 1 : 0.6,
                      },
                    ]}
                    onPress={handleSubmit}
                    disabled={isSubmitting || !isFormValid}
                  >
                    {isSubmitting ? (
                      <View style={styles.submitButtonContent}>
                        <ActivityIndicator color="white" size="small" />
                        <ThemedText
                          style={[styles.submitButtonText, { marginLeft: 8 }]}
                        >
                          Enviando...
                        </ThemedText>
                      </View>
                    ) : (
                      <View style={styles.submitButtonContent}>
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="white"
                        />
                        <ThemedText
                          style={[styles.submitButtonText, { marginLeft: 8 }]}
                        >
                          Enviar Formulario
                        </ThemedText>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              ) : null
            ) : // Existing submission - show view or edit mode
            !isEditingMode ? (
              // View mode - show Edit button
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    { backgroundColor: primaryColor },
                  ]}
                  onPress={() => setIsEditingMode(true)}
                  disabled={isSubmitting}
                >
                  <View style={styles.submitButtonContent}>
                    <Ionicons name="create" size={20} color="white" />
                    <ThemedText
                      style={[styles.submitButtonText, { marginLeft: 8 }]}
                    >
                      Editar Formulario
                    </ThemedText>
                  </View>
                </TouchableOpacity>
              </View>
            ) : (
              // Edit mode - show Cancel, Clear, and Update buttons
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.cancelButton,
                    {
                      backgroundColor: cardColor,
                      borderColor: borderColor,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={() => setIsEditingMode(false)}
                  disabled={isSubmitting}
                >
                  <ThemedText
                    style={[styles.cancelButtonText, { color: textColor }]}
                  >
                    Cancelar
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.resetButton,
                    {
                      backgroundColor: cardColor,
                      borderColor: borderColor,
                      borderWidth: 1,
                    },
                  ]}
                  onPress={handleReset}
                  disabled={isSubmitting}
                >
                  <ThemedText
                    style={[styles.resetButtonText, { color: textColor }]}
                  >
                    Limpiar
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor:
                        isFormValid && hasUnsavedChanges
                          ? primaryColor
                          : borderColor,
                      opacity: isFormValid && hasUnsavedChanges ? 1 : 0.6,
                    },
                  ]}
                  onPress={handleSubmit}
                  disabled={isSubmitting || !isFormValid || !hasUnsavedChanges}
                >
                  {isSubmitting ? (
                    <View style={styles.submitButtonContent}>
                      <ActivityIndicator color="white" size="small" />
                      <ThemedText
                        style={[styles.submitButtonText, { marginLeft: 8 }]}
                      >
                        Actualizando...
                      </ThemedText>
                    </View>
                  ) : (
                    <View style={styles.submitButtonContent}>
                      <Ionicons name="refresh-circle" size={20} color="white" />
                      <ThemedText
                        style={[styles.submitButtonText, { marginLeft: 8 }]}
                      >
                        Actualizar Formulario
                      </ThemedText>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </ThemedView>
    )
  }

  // This should not be reached since formId is guaranteed to exist
  return null
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width > 768 ? 40 : 20,
  },
  loadingText: {
    marginTop: width > 768 ? 20 : 16,
    fontSize: width > 768 ? 18 : 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: width > 768 ? 40 : 20,
    paddingBottom: width > 768 ? 32 : 24,
    paddingTop: width > 768 ? 24 : 20,
    maxWidth: width > 1024 ? 800 : '100%',
    alignSelf: 'center',
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.08)',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: width > 768 ? 32 : 28,
    fontWeight: '700',
    marginBottom: width > 768 ? 8 : 6,
    lineHeight: width > 768 ? 40 : 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: width > 768 ? 18 : 16,
    opacity: 0.75,
    lineHeight: width > 768 ? 26 : 24,
    fontWeight: '400',
  },
  formsGrid: {
    padding: 20,
    paddingTop: 0,
    flexDirection: width > 768 ? 'row' : 'column',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  formCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: width > 768 ? '48%' : '100%',
    minHeight: 140,
  },
  formCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  formCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  formCardDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  formCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  formContainer: {
    padding: width > 768 ? 40 : 20,
    paddingTop: width > 768 ? 20 : 16,
    paddingBottom: width > 768 ? 40 : 30,
    maxWidth: width > 1024 ? 800 : '100%',
    // alignSelf: 'center',
  },
  fieldContainer: {
    marginBottom: width > 768 ? 28 : 24,
  },
  fieldLabel: {
    fontSize: width > 768 ? 18 : 16,
    fontWeight: '600',
    marginBottom: width > 768 ? 12 : 10,
    lineHeight: width > 768 ? 24 : 22,
  },
  required: {
    fontWeight: 'bold',
  },
  textInput: {
    borderRadius: width > 768 ? 12 : 10,
    padding: width > 768 ? 18 : 16,
    fontSize: width > 768 ? 18 : 16,
    minHeight: width > 768 ? 56 : 52,
    lineHeight: width > 768 ? 24 : 22,
    borderWidth: 1.5,
  },
  multilineInput: {
    minHeight: width > 768 ? 120 : 100,
    textAlignVertical: 'top',
    paddingTop: width > 768 ? 18 : 16,
  },
  errorText: {
    fontSize: width > 768 ? 15 : 14,
    marginTop: 6,
    fontWeight: '500',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: width > 768 ? 16 : 14,
    borderRadius: width > 768 ? 12 : 10,
    borderWidth: 1.5,
    marginBottom: width > 768 ? 24 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonContainer: {
    flexDirection: width > 600 ? 'row' : 'column',
    gap: width > 768 ? 16 : 12,
    paddingTop: width > 768 ? 20 : 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  cancelButton: {
    flex: width > 600 ? 1 : undefined,
    padding: width > 768 ? 18 : 16,
    borderRadius: width > 768 ? 12 : 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    minHeight: width > 768 ? 56 : 52,
  },
  cancelButtonText: {
    fontSize: width > 768 ? 17 : 16,
    fontWeight: '600',
  },
  resetButton: {
    flex: width > 600 ? 1 : undefined,
    padding: width > 768 ? 18 : 16,
    borderRadius: width > 768 ? 12 : 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    minHeight: width > 768 ? 56 : 52,
  },
  resetButtonText: {
    fontSize: width > 768 ? 17 : 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: width > 600 ? 2 : undefined,
    padding: width > 768 ? 18 : 16,
    borderRadius: width > 768 ? 12 : 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: width > 768 ? 56 : 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  submitButtonText: {
    color: 'white',
    fontSize: width > 768 ? 17 : 16,
    fontWeight: '600',
  },
  submitButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    marginTop: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
})
