import { useThemeColor } from '@/hooks/useThemeColor'
import React, { useState } from 'react'
import { Modal, TouchableOpacity, View } from 'react-native'
import DatePicker from 'react-native-date-picker'
import { ThemedText } from './ThemedText'
import { ThemedView } from './ThemedView'

interface ThemedDateInputProps {
  value: string
  onChangeDate: (date: string) => void
  placeholder?: string
  disabled?: boolean
  error?: string
}

export const ThemedDateInput: React.FC<ThemedDateInputProps> = ({
  value,
  onChangeDate,
  placeholder = 'Selecciona una fecha',
  disabled = false,
  error,
}) => {
  const [showPicker, setShowPicker] = useState(false)
  const [date, setDate] = useState(value ? new Date(value) : new Date())

  const borderColor = useThemeColor({}, 'border')
  const textColor = useThemeColor({}, 'text')
  const backgroundColor = useThemeColor({}, 'background')
  const cardColor = useThemeColor({}, 'card')

  const handleDateChange = (selectedDate: Date) => {
    setDate(selectedDate)
    // Format the date as ISO string (YYYY-MM-DD)
    const isoDate = selectedDate.toISOString().split('T')[0]
    onChangeDate(isoDate)
  }

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return placeholder
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return placeholder
    }
  }

  return (
    <ThemedView>
      <TouchableOpacity
        onPress={() => !disabled && setShowPicker(true)}
        disabled={disabled}
        activeOpacity={disabled ? 1 : 0.7}
      >
        <ThemedView
          style={{
            borderWidth: 1,
            borderColor: error ? '#ff4444' : borderColor,
            borderRadius: 10,
            padding: 12,
            backgroundColor: disabled ? backgroundColor + '80' : cardColor,
            opacity: disabled ? 0.6 : 1,
          }}
        >
          <ThemedText style={{ color: textColor, fontSize: 16 }}>
            {formatDisplayDate(value)}
          </ThemedText>
        </ThemedView>
      </TouchableOpacity>

      {error && (
        <ThemedText style={{ color: '#ff4444', fontSize: 12, marginTop: 4 }}>
          {error}
        </ThemedText>
      )}

      <Modal
        visible={showPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <ThemedView
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}
        >
          <ThemedView
            style={{
              backgroundColor: backgroundColor,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 20,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingTop: 12,
                borderBottomWidth: 1,
                borderBottomColor: borderColor,
                paddingBottom: 12,
              }}
            >
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <ThemedText
                  style={{ color: '#007AFF', fontSize: 16, fontWeight: 'bold' }}
                >
                  Cancelar
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <ThemedText
                  style={{ color: '#007AFF', fontSize: 16, fontWeight: 'bold' }}
                >
                  Listo
                </ThemedText>
              </TouchableOpacity>
            </View>
            <DatePicker
              date={date}
              onDateChange={handleDateChange}
              mode="date"
              locale="es"
            />
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  )
}
