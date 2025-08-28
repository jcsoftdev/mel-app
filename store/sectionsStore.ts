import { apiService } from '@/services/api'
import { SectionTreeResponse } from '@/types/sections'
import { create } from 'zustand'

interface SectionsState {
  data: SectionTreeResponse[] | null
  loading: boolean
  error: string | null
  setData: (data: SectionTreeResponse[] | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  fetchSectionsTree: () => Promise<void>
  findSectionById: (id: string) => SectionTreeResponse | null
  findSectionPath: (id: string) => string[]
}

export const useSectionsStore = create<SectionsState>((set, get) => ({
  data: null,
  loading: true,
  error: null,
  setData: (data) => set({ data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  fetchSectionsTree: async () => {
    try {
      set({ loading: true, error: null })
      const response = await apiService.getSectionsTree()
      set({ data: response, loading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'An error occurred',
        loading: false,
      })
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
      path: string[] = []
    ): string[] => {
      for (const section of sections) {
        const currentPath = [...path, section.id]
        if (section.id === targetId) {
          return currentPath
        }
        if (section.children) {
          const found = findPath(section.children, targetId, currentPath)
          if (found.length > 0) return found
        }
      }
      return []
    }

    return findPath(data, id)
  },
}))
