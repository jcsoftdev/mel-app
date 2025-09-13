// usePdfStore.ts
import environment from '@/components/environment'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as FileSystem from 'expo-file-system'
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
const pathFor = (id: string) => `${FileSystem.documentDirectory}${id}.pdf`

export const usePdfStore = create<PdfState>((set, get) => ({
  pdfCache: {},
  loading: {},
  error: {},

  downloadPdf: async (fileId, url) => {
    try {
      set((s) => ({
        loading: { ...s.loading, [fileId]: true },
        error: { ...s.error, [fileId]: null },
      }))

      // If direct external URL (e.g., signed URL) — still cache locally so Android can render
      const srcUrl = url ?? `${environment.apiUrl}/files/${fileId}`
      const localPath = pathFor(fileId)

      // Optional: quick freshness check (ETag/Last-Modified via HEAD)
      try {
        const head = await fetch(srcUrl, { method: 'HEAD' })
        const etag = head.headers.get('etag') ?? undefined
        const lastModified = head.headers.get('last-modified') ?? undefined
        const metaRaw = await AsyncStorage.getItem(metaKey(fileId))
        const meta = metaRaw
          ? (JSON.parse(metaRaw) as { etag?: string; lastModified?: string })
          : null
        const exists = (await FileSystem.getInfoAsync(localPath)).exists

        if (
          exists &&
          ((etag && etag === meta?.etag) ||
            (lastModified && lastModified === meta?.lastModified))
        ) {
          // not changed → reuse
          set((s) => ({
            pdfCache: { ...s.pdfCache, [fileId]: localPath },
            loading: { ...s.loading, [fileId]: false },
          }))
          return localPath
        }
      } catch {
        /* HEAD fallo = seguimos */
      }

      // Download (pass headers here if your API needs auth)
      await FileSystem.downloadAsync(
        srcUrl,
        localPath /*, { headers: { Authorization: `Bearer ${token}` } }*/
      )

      // Save meta (best-effort)
      try {
        const resp = await fetch(srcUrl, { method: 'HEAD' })
        await AsyncStorage.setItem(
          metaKey(fileId),
          JSON.stringify({
            etag: resp.headers.get('etag') ?? undefined,
            lastModified: resp.headers.get('last-modified') ?? undefined,
            savedAt: Date.now(),
          })
        )
      } catch {}

      set((s) => ({
        pdfCache: { ...s.pdfCache, [fileId]: localPath },
        loading: { ...s.loading, [fileId]: false },
        error: { ...s.error, [fileId]: null },
      }))
      return localPath
    } catch (e: any) {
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
      const info = await FileSystem.getInfoAsync(cached)
      if (info.exists) return cached
    }
    return s.downloadPdf(fileId, url)
  },

  clearCache: async () => {
    const s = get()
    await Promise.all(
      Object.values(s.pdfCache).map((p) =>
        FileSystem.deleteAsync(p, { idempotent: true })
      )
    )
    set({ pdfCache: {}, loading: {}, error: {} })
  },
}))
