// usePdfStore.ts
import environment from '@/components/environment'
import { storageService } from '@/services/storage'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { File, Paths } from 'expo-file-system'
import { create } from 'zustand'

interface PdfState {
  pdfCache: Record<string, string>
  loading: Record<string, boolean>
  error: Record<string, string | null>
  downloadPdf: (fileId: string, url?: string) => Promise<string>
  getPdfUrl: (fileId: string, url?: string) => Promise<string>
  clearCache: () => Promise<void>
}

const metaKey = (id: string) => `pdf:${id}:meta`
const pathFor = (id: string) => new File(Paths.cache, `${id}.pdf`).uri

export const usePdfStore = create<PdfState>((set, get) => ({
  pdfCache: {},
  loading: {},
  error: {},

  downloadPdf: async (fileId, url) => {
    console.log('📄 PDF Download started:', { fileId, url })
    try {
      set((s) => ({
        loading: { ...s.loading, [fileId]: true },
        error: { ...s.error, [fileId]: null },
      }))

      // If direct external URL (e.g., signed URL) — still cache locally so Android can render
      const srcUrl = url ?? `${environment.apiUrl}/files/${fileId}`
      const localPath = pathFor(fileId)
      console.log('📄 PDF URLs:', { srcUrl, localPath })

      // Optional: quick freshness check (ETag/Last-Modified via HEAD)
      try {
        console.log('📄 Checking cache freshness...')
        const head = await fetch(srcUrl, { method: 'HEAD' })
        const etag = head.headers.get('etag') ?? undefined
        const lastModified = head.headers.get('last-modified') ?? undefined
        const metaRaw = await AsyncStorage.getItem(metaKey(fileId))
        const meta = metaRaw
          ? (JSON.parse(metaRaw) as { etag?: string; lastModified?: string })
          : null
        const file = new File(localPath)
        const exists = file.exists
        console.log('📄 Cache check:', { exists, etag, lastModified, meta })

        if (
          exists &&
          ((etag && etag === meta?.etag) ||
            (lastModified && lastModified === meta?.lastModified))
        ) {
          console.log('📄 Using cached file:', localPath)
          // not changed → reuse
          set((s) => ({
            pdfCache: { ...s.pdfCache, [fileId]: localPath },
            loading: { ...s.loading, [fileId]: false },
          }))
          return localPath
        }
        console.log('📄 Cache miss or stale, proceeding with download')
      } catch (error) {
        console.log('📄 HEAD request failed, proceeding with download:', error)
      }

      // Download with auth token
      console.log('📄 Starting download process...')
      const file = new File(localPath)

      // Delete existing file if it exists to avoid "Destination already exists" error
      if (file.exists) {
        console.log('📄 Deleting existing file before download')
        await file.delete()
      }

      // Get auth token for authorization
      const token = await storageService.getToken()
      const headers: { [key: string]: string } = token
        ? { Authorization: `Bearer ${token}` }
        : {}
      console.log('📄 Download headers:', {
        hasToken: !!token,
        headers: Object.keys(headers),
      })

      console.log('📄 Downloading file...', { srcUrl, localPath })
      await File.downloadFileAsync(srcUrl, file, { headers })
      console.log('📄 Download completed successfully')

      // Save meta (best-effort)
      try {
        console.log('📄 Saving metadata...')
        const resp = await fetch(srcUrl, { method: 'HEAD' })
        await AsyncStorage.setItem(
          metaKey(fileId),
          JSON.stringify({
            etag: resp.headers.get('etag') ?? undefined,
            lastModified: resp.headers.get('last-modified') ?? undefined,
            savedAt: Date.now(),
          })
        )
        console.log('📄 Metadata saved successfully')
      } catch (metaError) {
        console.log('📄 Failed to save metadata (non-critical):', metaError)
      }

      // Verify file exists after download
      const downloadedFile = new File(localPath)
      console.log('📄 Verifying downloaded file:', {
        exists: downloadedFile.exists,
        localPath,
        fileSize: downloadedFile.exists ? 'exists' : 'missing',
      })

      set((s) => ({
        pdfCache: { ...s.pdfCache, [fileId]: localPath },
        loading: { ...s.loading, [fileId]: false },
        error: { ...s.error, [fileId]: null },
      }))
      console.log('📄 PDF download process completed successfully:', localPath)
      return localPath
    } catch (e: any) {
      console.error('📄 PDF download failed:', e)
      set((s) => ({
        loading: { ...s.loading, [fileId]: false },
        error: { ...s.error, [fileId]: e?.message || 'Failed to download PDF' },
      }))
      throw e
    }
  },

  getPdfUrl: async (fileId, url) => {
    const s = get()
    const cached = s.pdfCache[fileId]
    if (cached) {
      const file = new File(cached)
      if (file.exists) return cached
    }
    return s.downloadPdf(fileId, url)
  },

  clearCache: async () => {
    const s = get()
    await Promise.all(
      Object.values(s.pdfCache).map((p) => {
        const file = new File(p)
        if (file.exists) {
          file.delete()
        }
      })
    )
    set({ pdfCache: {}, loading: {}, error: {} })
  },
}))
