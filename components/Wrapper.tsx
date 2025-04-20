import { ThemedView } from '@/components/ThemedView'

interface LayoutProps {
  children: React.ReactNode
}

const Wrapper = ({ children }: Readonly<LayoutProps>) => {
  return (
    <ThemedView style={{ flex: 1, paddingInline: 16, width: '100%' }}>
      {children}
    </ThemedView>
  )
}

export default Wrapper
