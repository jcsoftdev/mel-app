import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { usePdfViewer } from '@/hooks/usePdfViewer'
import React from 'react'
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import Modal from 'react-native-modal'
import Pdf from 'react-native-pdf'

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
  console.log('📱 PdfViewer rendered:', { fileId, text, url, isFullScreen })

  const { pdfUrl, error, loading, retry } = usePdfViewer({ fileId, url })

  console.log('📱 PdfViewer state:', { pdfUrl, error, loading })

  const renderPdfContent = () => {
    if (loading) {
      console.log('📱 PdfViewer showing loading state')
      return (
        <ThemedView style={styles.container}>
          <ActivityIndicator size="large" />
          <ThemedText>Cargando PDF...</ThemedText>
        </ThemedView>
      )
    }

    if (error || !pdfUrl) {
      console.log('📱 PdfViewer showing error state:', { error, pdfUrl })
      return (
        <ThemedView style={styles.container}>
          <ThemedText>{error || 'Error al cargar PDF'}</ThemedText>
          <Pressable
            style={styles.retryButton}
            onPress={() => {
              console.log('📱 PdfViewer retry button pressed')
              retry()
            }}
          >
            <ThemedText style={styles.retryText}>Reintentar</ThemedText>
          </Pressable>
        </ThemedView>
      )
    }

    console.log('📱 PdfViewer rendering PDF with URL:', pdfUrl)
    return (
      <Pdf
        source={{ uri: pdfUrl }}
        style={styles.webview}
        trustAllCerts={false}
        enablePaging={false}
        onLoadComplete={(pages, filePath) => {
          console.log('📱 PDF loaded successfully:', {
            pages,
            filePath,
            pdfUrl,
          })
        }}
        onLoadProgress={(percent) => {
          console.log('📱 PDF loading progress:', percent)
        }}
        onError={(error) => {
          console.error('📱 PDF loading error:', error)
        }}
        onPageChanged={(page, numberOfPages) => {
          console.log('📱 PDF page changed:', { page, numberOfPages })
        }}
      />
    )
  }

  if (!isFullScreen) {
    return <View style={styles.fullScreenContainer}>{renderPdfContent()}</View>
  }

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
  modal: { margin: 0 },
  fullScreenContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  webview: { flex: 1 },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 10,
    borderRadius: 16,
  },
  retryButton: { padding: 12, backgroundColor: '#D32F2F', borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '500' },
})

export default PdfViewer
