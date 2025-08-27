import { GoogleDriveDirectoryDto } from '@/components/DirectoryList'
import environment from '@/components/environment'
import axios from 'axios'
import { create } from 'zustand'

interface DirectoryState {
  data: GoogleDriveDirectoryDto | null
  loading: boolean
  error: string | null
  setData: (data: GoogleDriveDirectoryDto | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  fetchDirectory: (folderId: string) => Promise<void>
}

export const useDirectoryStore = create<DirectoryState>((set) => ({
  data: null,
  loading: true,
  error: null,
  setData: (data) => set({ data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  fetchDirectory: async (folderId: string) => {
    try {
      set({ loading: true, error: null })
      console.log({
        url: `${environment.apiUrl}/google-drive/list?folderId=${folderId}`,
      })
      const url = `${environment.apiUrl}/google-drive/list?folderId=${folderId}`
      const response = await axios.get(url)
      set({ data: response.data, loading: false })
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'An error occurred',
        loading: false,
      })
    }
  },
}))
