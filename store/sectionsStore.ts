import { apiService } from '@/services/api'
import { SectionTreeResponse } from '@/types/sections'
import { create } from 'zustand'

interface SectionsState {
  data: SectionTreeResponse[] | null
  loading: boolean
  syncLoading: boolean
  error: string | null
  setData: (data: SectionTreeResponse[] | null) => void
  setLoading: (loading: boolean) => void
  setSyncLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  fetchSectionsTree: () => Promise<void>
  syncSections: () => Promise<boolean>
  findSectionById: (id: string) => SectionTreeResponse | null
  findSectionPath: (id: string) => string[]
  reset: () => void
}

export const useSectionsStore = create<SectionsState>((set, get) => ({
  data: null,
  loading: true,
  syncLoading: false,
  error: null,
  setData: (data) => set({ data }),
  setLoading: (loading) => set({ loading }),
  setSyncLoading: (loading) => set({ syncLoading: loading }),
  setError: (error) => set({ error }),

  fetchSectionsTree: async () => {
    try {
      set({ loading: true, error: null })
      const response = await apiService.getSectionsTree()
      console.log({ response })
      set({ data: response, loading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Ocurrió un error',
        loading: false,
      })
    }
  },

  syncSections: async () => {
    try {
      set({ syncLoading: true })
      const response = await apiService.syncSections()
      if (
        response.statusCode >= 200 &&
        response.statusCode < 300 &&
        !response.error
      ) {
        await get().fetchSectionsTree()
        set({ syncLoading: false })
        return true
      }
      console.error(
        'Error de sincronización:',
        response.error || `HTTP ${response.statusCode}`
      )
      set({ syncLoading: false })
      return false
    } catch (error) {
      console.error('Error sincronizando secciones:', error)
      set({ syncLoading: false })
      return false
    }
  },

  findSectionById: (id: string): SectionTreeResponse | null => {
    const { data } = get()
    if (!data) return null

    const findInSections = (
      sections: SectionTreeResponse[]
    ): SectionTreeResponse | null => {
      for (const section of sections) {
        if (section.id === id) {
          return section
        }
        if (section.children) {
          const found = findInSections(section.children)
          if (found) return found
        }
      }
      return null
    }

    return findInSections(data)
  },

  findSectionPath: (id: string): string[] => {
    const { data } = get()
    if (!data) return []

    const findPath = (
      sections: SectionTreeResponse[],
      targetId: string,
      currentPath: string[] = []
    ): string[] | null => {
      for (const section of sections) {
        const newPath = [...currentPath, section.id]
        if (section.id === targetId) {
          return newPath
        }
        if (section.children) {
          const found = findPath(section.children, targetId, newPath)
          if (found) return found
        }
      }
      return null
    }

    return findPath(data, id) || []
  },

  reset: () => {
    set({
      data: null,
      loading: true,
      error: null,
    })
  },
}))
