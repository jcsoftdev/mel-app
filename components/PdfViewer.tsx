import environment from '@/components/environment'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { IconSymbol } from '@/components/ui/IconSymbol'
import * as FileSystem from 'expo-file-system'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import Modal from 'react-native-modal'
import { WebView } from 'react-native-webview'

export interface PdfViewerProps {
  fileId: string
  text: string
  url?: string
  isFullScreen?: boolean
  onClose?: () => void
}

const PdfViewer: React.FC<PdfViewerProps> = ({
  fileId,
  text,
  url,
  isFullScreen = false,
  onClose,
}) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [webViewLoading, setWebViewLoading] = useState(true)

  useEffect(() => {
    const downloadPdf = async () => {
      try {
        setLoading(true)
        setError(null)

        if (url) {
          setPdfUrl(url)
          setLoading(false)
          return
        }

        // If no direct URL provided, download from API
        const apiUrl = `${environment.apiUrl}/google-drive/download/${fileId}`
        const response = await fetch(apiUrl)

        if (!response.ok) {
          throw new Error('Failed to download PDF')
        }

        const blob = await response.blob()
        const reader = new FileReader()
        reader.onload = () => {
          const base64 = reader.result?.toString().split(',')[1]
          if (base64) {
            const pdfPath = `${FileSystem.documentDirectory}${fileId}.pdf`
            FileSystem.writeAsStringAsync(pdfPath, base64, {
              encoding: FileSystem.EncodingType.Base64,
            }).then(() => {
              setPdfUrl(pdfPath)
              setLoading(false)
            })
          }
        }
        reader.readAsDataURL(blob)
      } catch (err) {
        console.error('Error downloading PDF:', err)
        setError('Failed to load PDF')
        setLoading(false)
      }
    }

    downloadPdf()
  }, [fileId, url])

  const renderPdfContent = () => {
    if (loading) {
      return (
        <ThemedView style={styles.container}>
          <ActivityIndicator size="large" />
          <ThemedText>Loading PDF...</ThemedText>
        </ThemedView>
      )
    }

    if (error || !pdfUrl) {
      return (
        <ThemedView style={styles.container}>
          <ThemedText>{error || 'Failed to load PDF'}</ThemedText>
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              setLoading(true)
              setPdfUrl(null)
              setError(null)
            }}
          >
            <ThemedText style={styles.retryText}>Retry</ThemedText>
          </Pressable>
        </ThemedView>
      )
    }

    return (
      <>
        {webViewLoading && (
          <View style={styles.webViewLoader}>
            <ActivityIndicator size="large" color="#D32F2F" />
          </View>
        )}
        <WebView
          source={{ uri: pdfUrl }}
          style={styles.webview}
          onLoadStart={() => setWebViewLoading(true)}
          onLoadEnd={() => setWebViewLoading(false)}
          onLoad={() => setWebViewLoading(false)}
        />
      </>
    )
  }

  // For direct viewing mode (in tab)
  if (!isFullScreen) {
    return <View style={styles.fullScreenContainer}>{renderPdfContent()}</View>
  }

  // For modal viewing mode (in directory)
  return (
    <>
      <TouchableOpacity
        style={styles.fullScreenButton}
        onPress={() => onClose?.()}
      >
        <ThemedText style={styles.buttonText}>{text}</ThemedText>
      </TouchableOpacity>

      <Modal
        isVisible={isFullScreen}
        style={styles.modal}
        onBackdropPress={() => onClose?.()}
        onBackButtonPress={() => onClose?.()}
        animationIn="fadeIn"
        animationOut="fadeOut"
      >
        <StatusBar hidden={false} />
        <View style={styles.fullScreenContainer}>
          {renderPdfContent()}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => onClose?.()}
          >
            <IconSymbol color={'#000'} name="x.circle.fill" size={36} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  webViewLoader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  fullScreenButton: {
    width: '100%',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  buttonText: {
    color: '#2761ff',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  modal: {
    margin: 0,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 10,
    borderRadius: 16,
  },
  retryButton: {
    padding: 12,
    backgroundColor: '#D32F2F',
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
})

export default PdfViewer
