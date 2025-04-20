import environment from '@/components/environment'
import * as FileSystem from 'expo-file-system'
import { create } from 'zustand'

interface PdfState {
  pdfCache: Record<string, string> // fileId -> local file path
  loading: Record<string, boolean>
  error: Record<string, string | null>
  downloadPdf: (fileId: string, url?: string) => Promise<string>
  getPdfUrl: (fileId: string, url?: string) => Promise<string>
  clearCache: () => Promise<void>
}

export const usePdfStore = create<PdfState>((set, get) => ({
  pdfCache: {},
  loading: {},
  error: {},

  downloadPdf: async (fileId: string, url?: string) => {
    try {
      // Set loading state for this fileId
      set((state) => ({
        loading: { ...state.loading, [fileId]: true },
        error: { ...state.error, [fileId]: null },
      }))

      // If direct URL provided, use it without caching
      if (url) {
        console.log('Using direct URL:', url)
        set((state) => ({
          pdfCache: { ...state.pdfCache, [fileId]: url },
          loading: { ...state.loading, [fileId]: false },
        }))
        return url
      }

      // Check if PDF exists in cache
      const cachedPath = get().pdfCache[fileId]
      if (cachedPath) {
        const fileInfo = await FileSystem.getInfoAsync(cachedPath)
        if (fileInfo.exists) {
          console.log('Using cached file:', cachedPath)
          set((state) => ({
            loading: { ...state.loading, [fileId]: false },
          }))
          return cachedPath
        }
      }

      // Download the file from API
      const apiUrl = `${environment.apiUrl}/files/${fileId}`
      console.log('Downloading PDF from:', apiUrl)

      const response = await fetch(apiUrl)
      console.log('Response status:', response.status)

      if (!response.ok) {
        throw new Error('Failed to download PDF')
      }

      const blob = await response.blob()
      const base64Content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const base64 = reader.result.split(',')[1]
            if (base64) {
              resolve(base64)
            } else {
              reject(new Error('Failed to convert PDF to base64'))
            }
          } else {
            reject(new Error('Invalid reader result type'))
          }
        }
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })

      // Save to file system
      const pdfPath = `${FileSystem.documentDirectory}${fileId}.pdf`
      await FileSystem.writeAsStringAsync(pdfPath, base64Content, {
        encoding: FileSystem.EncodingType.Base64,
      })

      // Update cache with the file path
      set((state) => ({
        pdfCache: { ...state.pdfCache, [fileId]: pdfPath },
        loading: { ...state.loading, [fileId]: false },
        error: { ...state.error, [fileId]: null },
      }))

      return pdfPath
    } catch (error: any) {
      console.error('Error in downloadPdf:', error)
      const errorMessage = error?.message || 'Failed to download PDF'
      set((state) => ({
        loading: { ...state.loading, [fileId]: false },
        error: { ...state.error, [fileId]: errorMessage },
      }))
      throw error
    }
  },

  getPdfUrl: async (fileId: string, url?: string) => {
    const state = get()

    try {
      // If already in cache, verify the file exists
      if (state.pdfCache[fileId]) {
        const fileInfo = await FileSystem.getInfoAsync(state.pdfCache[fileId])
        if (fileInfo.exists) {
          return state.pdfCache[fileId]
        }
      }

      // Download and cache
      return state.downloadPdf(fileId, url)
    } catch (error) {
      console.error('Error in getPdfUrl:', error)
      throw error
    }
  },

  clearCache: async () => {
    try {
      const state = get()
      // Delete all cached files
      await Promise.all(
        Object.values(state.pdfCache).map((path) =>
          FileSystem.deleteAsync(path, { idempotent: true })
        )
      )
      set({ pdfCache: {}, loading: {}, error: {} })
    } catch (error: any) {
      console.error('Failed to clear PDF cache:', error?.message)
    }
  },
}))
