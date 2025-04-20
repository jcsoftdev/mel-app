export interface GoogleDriveDirectoryDto {
  id: string
  name: string
  mimeType: string
  parentId?: string
  children?: GoogleDriveDirectoryDto[]
}
