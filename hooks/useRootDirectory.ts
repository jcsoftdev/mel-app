import { useDirectoryStore } from '@/store/directoryStore'
import { useEffect } from 'react'

const ROOT_FOLDER_ID = '1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_'

export function useRootDirectory() {
  const { data, loading, error, fetchDirectory } = useDirectoryStore()

  useEffect(() => {
    if (!data) {
      fetchDirectory(ROOT_FOLDER_ID)
    }
  }, [data, fetchDirectory])

  return {
    data,
    loading,
    error,
  }
}
