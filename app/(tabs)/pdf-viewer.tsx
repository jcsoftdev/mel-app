import { Route, useFocusEffect } from '@react-navigation/native'
import { useLocalSearchParams } from 'expo-router'
import { useCallback, useRef } from 'react'
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'
import WebView from 'react-native-webview'

import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { usePdfViewer } from '@/hooks/usePdfViewer'
import { useThemeColor } from '@/hooks/useThemeColor'

export default function PdfViewerScreen() {
  const { fileId } = useLocalSearchParams<{
    fileId: string
  }>()
  const { pdfUrl, loading, error, retry } = usePdfViewer({
    fileId: fileId as string,
  })
  const webViewRef = useRef<WebView>(null)
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')

  useFocusEffect(
    useCallback(() => {
      if (webViewRef.current && pdfUrl) {
        console.log('Screen focused, reloading WebView')
        webViewRef.current.reload()
      }
    }, [pdfUrl])
  )

  const renderPdfContent = () => {
    if (loading) {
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
      return (
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={[styles.errorText, { color: textColor }]}>
            Error loading PDF
          </ThemedText>
          <Pressable
            style={[styles.retryButton, { backgroundColor: tintColor }]}
            onPress={retry}
          >
            <ThemedText style={styles.retryText}>Retry</ThemedText>
          </Pressable>
        </ThemedView>
      )
    }

    if (!pdfUrl) {
      return (
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={{ color: textColor }}>No PDF selected</ThemedText>
        </ThemedView>
      )
    }

    return (
      <>
        <WebView
          ref={webViewRef}
          source={{
            uri: pdfUrl,
            headers: {
              'Cache-Control': 'no-cache',
              'Content-Type': 'application/pdf',
            },
          }}
          style={[styles.webview, { backgroundColor: background }]}
          startInLoadingState={true}
          renderLoading={() => (
            <ThemedView
              style={[styles.loadingContainer, { backgroundColor: background }]}
            >
              <ActivityIndicator size="large" color={tintColor} />
            </ThemedView>
          )}
          originWhitelist={['*', 'file://*']}
          scalesPageToFit={true}
          cacheEnabled={false}
          domStorageEnabled={false}
          javaScriptEnabled={true}
          sharedCookiesEnabled={false}
          incognito={true}
          allowFileAccess={true}
          allowUniversalAccessFromFileURLs={true}
          mixedContentMode="never"
          onLoadStart={() => console.log('WebView load start')}
          onLoadEnd={() => console.log('WebView load end')}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent
            console.warn('WebView error: ', nativeEvent)
          }}
        />
        <ThemedText style={{ color: textColor }}>PDF loaded</ThemedText>
      </>
    )
  }

  if (!fileId) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: background }]}>
        <ThemedView
          style={[styles.centerContainer, { backgroundColor: background }]}
        >
          <ThemedText style={{ color: textColor }}>No PDF selected</ThemedText>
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
    title: title || 'PDF Viewer',
    headerShown: true,
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  webview: {
    flex: 1,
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
