import { apiService } from '@/services/api'
import { FormListResponseDto, FormResponseDto } from '@/types/forms'
import { create } from 'zustand'

export interface FormAdminState {
  forms: FormListResponseDto[]
  formsLoading: boolean
  formsError: string | null
  selectedForm: FormResponseDto | null
  formSubmissions: any[]
  formSubmissionsLoading: boolean

  fetchForms: () => Promise<void>
  createForm: (data: any) => Promise<void>
  updateForm: (id: string, data: any) => Promise<void>
  deleteForm: (id: string) => Promise<void>
  toggleFormActive: (id: string) => Promise<void>
  setSelectedForm: (form: FormResponseDto | null) => void
  fetchFormSubmissions: (formId: string) => Promise<void>
  downloadFormSubmissionsCsv: (formId: string) => Promise<void>
  clearError: () => void
}

export const useFormAdminStore = create<FormAdminState>((set, get) => ({
  forms: [],
  formsLoading: false,
  formsError: null,
  selectedForm: null,
  formSubmissions: [],
  formSubmissionsLoading: false,

  fetchForms: async () => {
    set({ formsLoading: true, formsError: null })
    try {
      const response = await apiService.getForms()
      if (response.data) {
        set({ forms: response.data, formsLoading: false })
      } else {
        set({
          formsError: response.error || 'Failed to fetch forms',
          formsLoading: false,
        })
      }
    } catch (error) {
      set({ formsError: 'Failed to fetch forms', formsLoading: false })
    }
  },

  createForm: async (data) => {
    try {
      const response = await apiService.createForm(data)
      if (response.data) {
        const { forms } = get()
        set({ forms: [...forms, response.data] })
      } else {
        set({ formsError: response.error || 'Failed to create form' })
      }
    } catch (error) {
      set({ formsError: 'Failed to create form' })
    }
  },

  updateForm: async (id, data) => {
    try {
      const response = await apiService.updateForm(id, data)
      if (response.statusCode === 400) {
        set({ formsError: 'Failed to update form' })
      } else if (response.data) {
        const { forms } = get()
        set({
          forms: forms.map((form) => (form.id === id ? response.data : form)),
        })
      } else {
        set({ formsError: response.error || 'Failed to update form' })
      }
    } catch (error) {
      set({ formsError: 'Failed to update form' })
    }
  },

  deleteForm: async (id) => {
    try {
      const response = await apiService.deleteForm(id)
      if (response.statusCode === 200) {
        const { forms } = get()
        set({ forms: forms.filter((form) => form.id !== id) })
      } else {
        set({ formsError: response.error || 'Failed to delete form' })
      }
    } catch (error) {
      set({ formsError: 'Failed to delete form' })
    }
  },

  toggleFormActive: async (id) => {
    try {
      const response = await apiService.toggleFormActive(id)
      if (response.statusCode === 200) {
        const { forms } = get()
        set({
          forms: forms.map((form) =>
            form.id === id ? { ...form, isActive: !form.isActive } : form
          ),
        })
      } else {
        set({ formsError: response.error || 'Failed to toggle form status' })
      }
    } catch (error) {
      set({ formsError: 'Failed to toggle form status' })
    }
  },

  setSelectedForm: (form) => set({ selectedForm: form }),

  fetchFormSubmissions: async (formId) => {
    set({ formSubmissionsLoading: true, formsError: null })
    try {
      const response = await apiService.getFormSubmissions(formId)
      if (response.data) {
        set({ formSubmissions: response.data, formSubmissionsLoading: false })
      } else {
        set({
          formsError: response.error || 'Failed to fetch form submissions',
          formSubmissionsLoading: false,
        })
      }
    } catch (error) {
      set({
        formsError: 'Failed to fetch form submissions',
        formSubmissionsLoading: false,
      })
    }
  },

  downloadFormSubmissionsCsv: async (formId) => {
    try {
      const response = await apiService.downloadFormSubmissionsCsv(formId)
      if (response.data) {
        // Handle CSV download - this would typically trigger a file download
        console.log('CSV data:', response.data)
        // You might want to use a library like expo-file-system or react-native-fs to save the file
      } else {
        set({ formsError: response.error || 'Failed to download CSV' })
      }
    } catch (error) {
      set({ formsError: 'Failed to download CSV' })
    }
  },

  clearError: () => set({ formsError: null }),
}))
