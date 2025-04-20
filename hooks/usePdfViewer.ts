import { usePdfStore } from '@/store/pdfStore'
import { useEffect, useState } from 'react'

interface UsePdfViewerProps {
  fileId: string
  url?: string
}

interface UsePdfViewerReturn {
  pdfUrl: string | null
  error: string | null
  loading: boolean
  webViewLoading: boolean
  setWebViewLoading: (loading: boolean) => void
  retry: () => void
}

export function usePdfViewer({
  fileId,
  url,
}: UsePdfViewerProps): UsePdfViewerReturn {
  const [webViewLoading, setWebViewLoading] = useState(true)
  const {
    pdfCache,
    loading: storeLoading,
    error: storeError,
    getPdfUrl,
  } = usePdfStore()

  const downloadPdf = async () => {
    try {
      await getPdfUrl(fileId, url)
    } catch (err) {
      // Error handling is managed by the store
      console.error('Error in usePdfViewer:', err)
    }
  }

  useEffect(() => {
    const cachedPath = pdfCache[fileId]
    if (!cachedPath && !storeLoading[fileId]) {
      downloadPdf()
    }
  }, [fileId, url])

  const retry = () => {
    downloadPdf()
  }

  return {
    pdfUrl: pdfCache[fileId] || null,
    error: storeError[fileId] || null,
    loading: storeLoading[fileId] || false,
    webViewLoading,
    setWebViewLoading,
    retry,
  }
}

export default usePdfViewer
