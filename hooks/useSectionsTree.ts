import { SectionTreeResponse } from '@/types/sections'
import { useSectionsStore } from '@/store/sectionsStore'
import { useEffect } from 'react'

export function useSectionsTree() {
  const { data, loading, error, fetchSectionsTree } = useSectionsStore()

  useEffect(() => {
    if (!data) {
      fetchSectionsTree()
    }
  }, [])

  return {
    data,
    loading,
    error,
    refetch: fetchSectionsTree,
  }
}