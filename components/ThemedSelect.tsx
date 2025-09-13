import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
  Dimensions,
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import { ThemedText } from './ThemedText'
import { ThemedView } from './ThemedView'

interface ThemedSelectProps {
  options: string[]
  value?: string
  placeholder?: string
  onValueChange: (value: string) => void
  disabled?: boolean
  error?: string
}

const ThemedSelect: React.FC<ThemedSelectProps> = ({
  options,
  value,
  placeholder = 'Seleccionar opción',
  onValueChange,
  disabled = false,
  error,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false)

  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const borderColor = useThemeColor({}, 'border')
  const tintColor = useThemeColor({}, 'tint')
  const cardColor = useThemeColor({}, 'card')
  const errorColor = useThemeColor({}, 'error')
  const formColor = useThemeColor({}, 'form')

  const handleSelect = (option: string) => {
    onValueChange(option)
    setIsModalVisible(false)
  }

  const displayValue = value || placeholder
  const isPlaceholder = !value

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.selectButton,
          {
            backgroundColor: cardColor,
            borderColor: error ? errorColor : borderColor,
            borderWidth: error ? 2 : 1,
          },
          disabled && styles.disabled,
        ]}
        onPress={() => !disabled && setIsModalVisible(true)}
        disabled={disabled}
      >
        <ThemedText
          style={[
            styles.selectText,
            {
              color: isPlaceholder ? textColor + '80' : textColor,
            },
          ]}
        >
          {displayValue}
        </ThemedText>
        <Ionicons
          name="chevron-down"
          size={20}
          color={disabled ? textColor + '40' : textColor}
        />
      </TouchableOpacity>

      {error && (
        <ThemedText style={[styles.errorText, { color: errorColor }]}>
          {error}
        </ThemedText>
      )}

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <ThemedView
              style={[
                styles.modalContent,
                {
                  backgroundColor: cardColor,
                  borderColor: borderColor,
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <ThemedText style={styles.modalTitle}>
                  Seleccionar opción
                </ThemedText>
                <TouchableOpacity
                  onPress={() => setIsModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={textColor} />
                </TouchableOpacity>
              </View>

              <FlatList
                data={options}
                keyExtractor={(item, index) => `${item}-${index}`}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.optionItem,
                      {
                        backgroundColor:
                          item === value ? formColor + '20' : 'transparent',
                        borderBottomColor: borderColor,
                      },
                    ]}
                    onPress={() => handleSelect(item)}
                  >
                    <ThemedText
                      style={[
                        styles.optionText,
                        {
                          color: item === value ? formColor : textColor,
                          fontWeight: item === value ? '600' : 'normal',
                        },
                      ]}
                    >
                      {item}
                    </ThemedText>
                    {item === value && (
                      <Ionicons name="checkmark" size={20} color={formColor} />
                    )}
                  </TouchableOpacity>
                )}
                style={styles.optionsList}
                showsVerticalScrollIndicator={false}
              />
            </ThemedView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 48,
  },
  selectText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  disabled: {
    opacity: 0.5,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: Math.min(screenWidth * 0.9, 400),
    maxHeight: screenHeight * 0.6,
  },
  modalContent: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  optionsList: {
    maxHeight: screenHeight * 0.4,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
})

export default ThemedSelect
