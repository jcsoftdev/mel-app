import { Ionicons } from '@expo/vector-icons'
import { Route, useFocusEffect } from '@react-navigation/native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import WebView from 'react-native-webview'

import { usePdfViewer } from '@/hooks/usePdfViewer'

export default function PdfViewerScreen() {
  const router = useRouter()
  const { fileId } = useLocalSearchParams<{
    fileId: string
  }>()
  const { pdfUrl, loading, error, retry } = usePdfViewer({
    fileId: fileId as string,
  })
  const [isFullScreen, setIsFullScreen] = useState(false)
  const webViewRef = useRef<WebView>(null)

  useFocusEffect(
    useCallback(() => {
      if (webViewRef.current && pdfUrl) {
        console.log('Screen focused, reloading WebView')
        webViewRef.current.reload()
      }
    }, [pdfUrl])
  )

  useEffect(() => {
    if (fileId) {
      if (isFullScreen) {
        StatusBar.setHidden(true)
        router.setParams({ isFullScreen: 'true' })
      } else {
        StatusBar.setHidden(false)
        router.setParams({ isFullScreen: 'false' })
      }
    }
    return () => {
      StatusBar.setHidden(false)
      router.setParams({ isFullScreen: 'false' })
    }
  }, [fileId, isFullScreen, router])

  const toggleFullScreen = useCallback(() => {
    setIsFullScreen((prev) => !prev)
  }, [])

  const renderPdfContent = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Loading PDF...</Text>
        </View>
      )
    }

    if (error) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>Error loading PDF</Text>
          <Pressable style={styles.retryButton} onPress={retry}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )
    }

    if (!pdfUrl) {
      return (
        <View style={styles.centerContainer}>
          <Text>No PDF selected</Text>
        </View>
      )
    }

    return (
      <WebView
        ref={webViewRef}
        source={{
          uri: pdfUrl,
          headers: {
            'Cache-Control': 'no-cache',
            'Content-Type': 'application/pdf',
          },
        }}
        style={styles.webview}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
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
    )
  }

  if (!fileId) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text>No PDF selected</Text>
        </View>
      </View>
    )
  }

  return (
    <View
      style={[styles.container, isFullScreen && styles.fullScreenContainer]}
    >
      {isFullScreen && (
        <Pressable
          style={styles.fullScreenExitButton}
          onPress={toggleFullScreen}
        >
          <Ionicons name="contract" size={40} color="white" />
        </Pressable>
      )}
      {!isFullScreen && (
        <Pressable style={styles.fullScreenButton} onPress={toggleFullScreen}>
          <Ionicons name="expand" size={40} color="white" />
        </Pressable>
      )}
      <View style={styles.content}>{renderPdfContent()}</View>
    </View>
  )
}

PdfViewerScreen.options = ({
  route,
}: {
  route: Route<string, { title?: string; isFullScreen?: string }>
}) => {
  const { title, isFullScreen } = route.params || {}
  const isFullScreenMode = isFullScreen === 'true'
  return {
    title: title || 'PDF Viewer',
    headerShown: !isFullScreenMode,
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  fullScreenButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 4,
  },
  fullScreenExitButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 4,
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
  },
  webview: {
    flex: 1,
    backgroundColor: 'white',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 5,
  },
  retryText: {
    color: 'white',
    fontSize: 16,
  },
})
