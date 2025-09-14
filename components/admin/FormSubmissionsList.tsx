import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { FormResponseDto, FormSubmissionResponseDto } from '../../types/forms'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface FormSubmissionsListProps {
  form: FormResponseDto
  onUserSelect?: (submission: FormSubmissionResponseDto) => void
  onBack?: () => void
}

export function FormSubmissionsList({
  form,
  onUserSelect,
  onBack,
}: FormSubmissionsListProps) {
  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'icon')
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const primaryColor = useThemeColor({}, 'primaryMain')

  const renderSubmissionItem = ({
    item,
  }: {
    item: FormSubmissionResponseDto
  }) => (
    <ThemedView style={[styles.submissionItem, { borderColor }]}>
      <TouchableOpacity
        style={styles.submissionContent}
        onPress={() => onUserSelect?.(item)}
      >
        <View style={styles.submissionInfo}>
          <View style={styles.submissionHeader}>
            <ThemedText style={styles.userName}>
              {item.user?.name || 'Usuario desconocido'}
            </ThemedText>
            <ThemedText style={styles.submissionDate}>
              {new Date(item.submittedAt).toLocaleDateString()}
            </ThemedText>
          </View>
          <ThemedText style={styles.userEmail}>
            {item.user?.email || 'Sin email'}
          </ThemedText>
          <ThemedText style={styles.submissionTime}>
            {new Date(item.submittedAt).toLocaleTimeString()}
          </ThemedText>
        </View>
        <View style={styles.submissionActions}>
          <Ionicons name="chevron-forward" size={20} color={tintColor} />
        </View>
      </TouchableOpacity>
    </ThemedView>
  )

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <ThemedText style={styles.title}>{form.title}</ThemedText>
          <ThemedText style={styles.subtitle}>
            {form.submissions?.length || 0} respuesta(s)
          </ThemedText>
        </View>
      </View>

      {form.submissions && form.submissions.length > 0 ? (
        <FlatList
          data={form.submissions}
          renderItem={renderSubmissionItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons
            name="document-text-outline"
            size={64}
            color={textColor}
            style={styles.emptyIcon}
          />
          <ThemedText style={styles.emptyText}>No hay envíos</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Aún no se han recibido respuestas para este formulario
          </ThemedText>
        </View>
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  listContainer: {
    padding: 16,
  },
  submissionItem: {
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  submissionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submissionInfo: {
    flex: 1,
  },
  submissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  submissionDate: {
    fontSize: 14,
    opacity: 0.7,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 2,
  },
  submissionTime: {
    fontSize: 12,
    opacity: 0.6,
  },
  submissionActions: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyIcon: {
    opacity: 0.5,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
})
