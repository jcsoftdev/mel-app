import { Route } from '@react-navigation/native'
import { useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'
import Pdf from 'react-native-pdf'

import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { usePdfViewer } from '@/hooks/usePdfViewer'
import { useThemeColor } from '@/hooks/useThemeColor'

export default function PdfViewerScreen() {
  const { fileId } = useLocalSearchParams<{
    fileId: string
  }>()

  console.log('📺 PdfViewerScreen rendered with fileId:', fileId)

  const { pdfUrl, loading, error, retry } = usePdfViewer({
    fileId: fileId as string,
  })

  console.log('📺 PdfViewerScreen state:', { pdfUrl, loading, error, fileId })

  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')

  const renderPdfContent = () => {
    if (loading) {
      console.log('📺 PdfViewerScreen showing loading state')
      return (
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ActivityIndicator size="large" color={tintColor} />
          <ThemedText style={[styles.loadingText, { color: textColor }]}>
            Loading PDF...
          </ThemedText>
        </ThemedView>
      )
    }

    if (error) {
      console.log('📺 PdfViewerScreen showing error state:', error)
      return (
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={[styles.errorText, { color: textColor }]}>
            Error loading PDF
          </ThemedText>
          <Pressable
            style={[styles.retryButton, { backgroundColor: tintColor }]}
            onPress={() => {
              console.log('📺 PdfViewerScreen retry button pressed')
              retry()
            }}
          >
            <ThemedText style={styles.retryText}>Retry</ThemedText>
          </Pressable>
        </ThemedView>
      )
    }

    if (!pdfUrl) {
      console.log(
        '📺 PdfViewerScreen showing no PDF state (pdfUrl is null/undefined)'
      )
      return (
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={{ color: textColor }}>No se seleccionó PDF</ThemedText>
        </ThemedView>
      )
    }

    console.log('📺 PdfViewerScreen rendering PDF with URL:', pdfUrl)
    return (
      <Pdf
        source={{ uri: pdfUrl }}
        style={[
          styles.webview,
          {
            marginBottom: 0,
          },
        ]}
        trustAllCerts={false}
        enablePaging={false}
        onLoadComplete={(pages, filePath) => {
          console.log('📺 PDF loaded successfully in screen:', {
            pages,
            filePath,
            pdfUrl,
          })
        }}
        onLoadProgress={(percent) => {
          console.log('📺 PDF loading progress in screen:', percent)
        }}
        onError={(error) => {
          console.error('📺 PDF loading error in screen:', error)
        }}
        onPageChanged={(page, numberOfPages) => {
          console.log('📺 PDF page changed in screen:', { page, numberOfPages })
        }}
        fitPolicy={0}
        spacing={10}
      />
    )
  }

  if (!fileId) {
    console.log(
      '📺 PdfViewerScreen: No fileId provided, showing no PDF selected'
    )
    return (
      <ThemedView style={[styles.container, { backgroundColor: background }]}>
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={{ color: textColor }}>No se seleccionó PDF</ThemedText>
        </ThemedView>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: background }]}>
      <ThemedView style={[styles.content, { backgroundColor: background }]}>
        {renderPdfContent()}
      </ThemedView>
    </ThemedView>
  )
}

PdfViewerScreen.options = ({
  route,
}: {
  route: Route<string, { title?: string }>
}) => {
  const { title } = route.params || {}
  return {
    title: title || 'Visor de PDF',
    headerShown: true,
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 0,
  },
  webview: {
    flex: 1,
    backgroundColor: 'white',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    marginBottom: 10,
  },
  retryButton: {
    padding: 10,
    borderRadius: 5,
  },
  retryText: {
    color: 'white',
    fontSize: 16,
  },
})
