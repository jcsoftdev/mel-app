import { apiService } from '@/services/api'
import { FormFieldResponseDto, FormResponseDto } from '@/types/forms'
import { create } from 'zustand'

export interface FormFieldValue {
  fieldId: string
  value: string
  file?: File | null
}

export interface FormSubmissionData {
  formId: string
  fields: FormFieldValue[]
  files: File[]
}

export interface FormState {
  currentForm: FormResponseDto | null
  formData: FormFieldValue[]
  isSubmitting: boolean
  errors: Record<string, string>
  validationErrors: Record<string, string>
  existingSubmission: any | null
  originalFormData: FormFieldValue[] | null

  // Actions
  setCurrentForm: (form: FormResponseDto | null) => void
  updateFieldValue: (fieldId: string, value: string) => void
  updateFieldFile: (fieldId: string, file: File | null) => void
  setErrors: (errors: Record<string, string>) => void
  setValidationErrors: (errors: Record<string, string>) => void
  clearErrors: () => void
  validateForm: () => boolean
  resetForm: () => void
  submitForm: () => Promise<boolean>
  fetchExistingSubmission: (formId: string) => Promise<void>
  populateFormWithSubmission: (submission: any) => void
}

export const useFormStore = create<FormState>((set, get) => ({
  currentForm: null,
  formData: [],
  isSubmitting: false,
  errors: {},
  validationErrors: {},
  existingSubmission: null,
  originalFormData: null,

  setCurrentForm: (form) => {
    const initialFormData = form
      ? form.fields.map((field: FormFieldResponseDto) => ({
          fieldId: field.id,
          value: '',
          file: null,
        }))
      : []

    set({
      currentForm: form,
      formData: initialFormData,
      originalFormData: JSON.parse(JSON.stringify(initialFormData)), // Deep copy for comparison
      errors: {},
      validationErrors: {},
    })
  },

  updateFieldValue: (fieldId, value) => {
    const { formData } = get()
    const updatedData = formData.map((field) =>
      field.fieldId === fieldId ? { ...field, value } : field
    )
    set({ formData: updatedData })

    // Clear validation error for this field
    const { validationErrors } = get()
    if (validationErrors[fieldId]) {
      const newErrors = { ...validationErrors }
      delete newErrors[fieldId]
      set({ validationErrors: newErrors })
    }
  },

  updateFieldFile: (fieldId, file) => {
    const { formData } = get()
    const updatedData = formData.map((field) =>
      field.fieldId === fieldId ? { ...field, file } : field
    )
    set({ formData: updatedData })

    // Clear validation error for this field
    const { validationErrors } = get()
    if (validationErrors[fieldId]) {
      const newErrors = { ...validationErrors }
      delete newErrors[fieldId]
      set({ validationErrors: newErrors })
    }
  },

  setErrors: (errors) => set({ errors }),
  setValidationErrors: (errors) => set({ validationErrors: errors }),
  clearErrors: () => set({ errors: {}, validationErrors: {} }),

  validateForm: () => {
    const { currentForm, formData, existingSubmission } = get()
    if (!currentForm) return false

    const errors: Record<string, string> = {}

    currentForm.fields.forEach((field: FormFieldResponseDto) => {
      const fieldData = formData.find((f) => f.fieldId === field.id)

      if (field.isRequired) {
        const hasExistingFile = !!existingSubmission?.files?.find(
          (sf: any) => sf.fieldId === field.id
        )
        if (field.fieldType === 'INPUT_FILE') {
          if (!fieldData?.file && !hasExistingFile) {
            errors[field.id] = `${field.label} es requerido`
          }
        } else {
          if (!fieldData?.value?.trim()) {
            errors[field.id] = `${field.label} es requerido`
          }
        }
      }

      // Additional validation based on field validation rules
      if (fieldData?.value && field.validation) {
        const validation = field.validation
        const value = fieldData.value.trim()

        if (validation.minLength && value.length < validation.minLength) {
          errors[
            field.id
          ] = `${field.label} debe tener al menos ${validation.minLength} caracteres`
        }

        if (validation.maxLength && value.length > validation.maxLength) {
          errors[
            field.id
          ] = `${field.label} no puede tener más de ${validation.maxLength} caracteres`
        }

        if (validation.pattern) {
          const regex = new RegExp(validation.pattern)
          if (!regex.test(value)) {
            errors[field.id] = `${field.label} tiene un formato inválido`
          }
        }
      }

      // Additional validation for INPUT_TEXT fields based on label patterns
      if (fieldData?.value && field.fieldType === 'INPUT_TEXT') {
        const value = fieldData.value.trim()
        const labelLower = field.label.toLowerCase()

        // Email validation if label suggests email
        if (labelLower.includes('email') || labelLower.includes('correo')) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          if (!emailRegex.test(value)) {
            errors[field.id] = `${field.label} debe ser un email válido`
          }
        }

        // Phone validation if label suggests phone
        if (
          labelLower.includes('teléfono') ||
          labelLower.includes('telefono') ||
          labelLower.includes('phone')
        ) {
          const phoneRegex = /^[+]?[0-9\s\-\(\)]{10,}$/
          if (!phoneRegex.test(value)) {
            errors[
              field.id
            ] = `${field.label} debe ser un número de teléfono válido`
          }
        }
      }
    })

    set({ validationErrors: errors })
    return Object.keys(errors).length === 0
  },

  resetForm: () => {
    const { currentForm } = get()
    set({
      formData: currentForm
        ? currentForm.fields.map((field: FormFieldResponseDto) => ({
            fieldId: field.id,
            value: '',
            file: null,
          }))
        : [],
      errors: {},
      validationErrors: {},
      isSubmitting: false,
    })
  },

  submitForm: async () => {
    const { currentForm, formData, validateForm, existingSubmission } = get()
    if (!currentForm || !validateForm()) {
      return false
    }

    set({ isSubmitting: true, errors: {} })

    try {
      // Add field values - ensure all fields have valid fieldIds
      const fields = formData
        .map((field) => ({
          fieldId: field.fieldId || '',
          value: field.value || '',
        }))
        .filter((f) => f.fieldId) // Remove any entries with empty fieldId

      // Validate that all fieldIds are defined
      const invalidFields = fields.filter((f) => !f.fieldId)
      if (invalidFields.length > 0) {
        set({
          errors: { general: 'Error: Algunos campos no tienen ID válido' },
          isSubmitting: false,
        })
        return false
      }

      let response
      if (existingSubmission) {
        // Update existing submission - only send fields, not formId
        const formDataToUpdate = new FormData()
        formDataToUpdate.append('fields', JSON.stringify(fields))

        // Add files
        formData.forEach((field) => {
          if (field.file) {
            formDataToUpdate.append('files', field.file)
          }
        })

        response = await apiService.updateSubmission(
          existingSubmission.id,
          formDataToUpdate
        )
      } else {
        // Create new submission - send formId and fields
        const formDataToSubmit = new FormData()
        formDataToSubmit.append('formId', currentForm.id)
        formDataToSubmit.append('fields', JSON.stringify(fields))

        // Add files
        formData.forEach((field) => {
          if (field.file) {
            formDataToSubmit.append('files', field.file)
          }
        })

        response = await apiService.submitForm(formDataToSubmit)
      }

      if (response.statusCode !== 200 && response.statusCode !== 201) {
        set({
          errors: {
            general:
              response.error ||
              (existingSubmission
                ? 'Error al actualizar el formulario'
                : 'Error al enviar el formulario'),
          },
          isSubmitting: false,
        })
        return false
      }

      // Success - reset form
      get().resetForm()
      return true
    } catch (error) {
      set({
        errors: { general: 'Error de conexión. Inténtalo de nuevo.' },
        isSubmitting: false,
      })
      return false
    }
  },

  fetchExistingSubmission: async (formId) => {
    try {
      const response = await apiService.getMySubmission(formId)
      if (response.data) {
        set({ existingSubmission: response.data })
        get().populateFormWithSubmission(response.data)
      } else {
        set({ existingSubmission: null })
      }
    } catch (error) {
      set({ existingSubmission: null })
    }
  },

  populateFormWithSubmission: (submission) => {
    const { currentForm } = get()
    if (!currentForm || !submission?.fields) return

    const updatedFormData = currentForm.fields.map((field) => {
      const submissionField = submission.fields.find(
        (sf: any) => sf.fieldId === field.id
      )
      return {
        fieldId: field.id,
        value: submissionField?.value || '',
        file: null,
      }
    })

    set({
      formData: updatedFormData,
      originalFormData: JSON.parse(JSON.stringify(updatedFormData)), // Deep copy for comparison
    })
  },
}))
