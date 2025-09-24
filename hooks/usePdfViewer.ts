import { usePdfStore } from '@/store/pdfStore'
import { useEffect } from 'react'

interface UsePdfViewerProps {
  fileId: string
  url?: string
}

interface UsePdfViewerReturn {
  pdfUrl: string | null
  error: string | null
  loading: boolean
  retry: () => void
}

export function usePdfViewer({
  fileId,
  url,
}: UsePdfViewerProps): UsePdfViewerReturn {
  console.log('🔄 usePdfViewer initialized:', { fileId, url })

  const {
    pdfCache,
    loading: storeLoading,
    error: storeError,
    getPdfUrl,
  } = usePdfStore()

  const downloadPdf = async () => {
    try {
      console.log('🔄 usePdfViewer triggering download:', { fileId, url })
      await getPdfUrl(fileId, url)
      console.log('🔄 usePdfViewer download completed successfully')
    } catch (err) {
      // Error handling is managed by the store
      console.error('🔄 Error in usePdfViewer:', err)
    }
  }

  useEffect(() => {
    const cachedPath = pdfCache[fileId]
    const isLoading = storeLoading[fileId]
    const hasError = storeError[fileId]

    console.log('🔄 usePdfViewer effect triggered:', {
      fileId,
      url,
      cachedPath,
      isLoading,
      hasError,
    })

    if (!cachedPath && !isLoading) {
      console.log('🔄 usePdfViewer starting download (no cache, not loading)')
      downloadPdf()
    } else if (cachedPath) {
      console.log('🔄 usePdfViewer using cached PDF:', cachedPath)
    } else if (isLoading) {
      console.log('🔄 usePdfViewer waiting (already loading)')
    }
  }, [fileId, url])

  const retry = () => {
    console.log('🔄 usePdfViewer retry triggered:', { fileId, url })
    downloadPdf()
  }

  const result = {
    pdfUrl: pdfCache[fileId] || null,
    error: storeError[fileId] || null,
    loading: storeLoading[fileId] || false,
    retry,
  }

  console.log('🔄 usePdfViewer returning state:', result)

  return result
}

export default usePdfViewer
