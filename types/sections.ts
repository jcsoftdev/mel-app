export interface SectionDto {
  id: string
  name: string
  parentId?: string
  children?: SectionDto[]
  documents?: DocumentDto[]
  createdAt: string
  roleAccess?: any[]
}

export interface DocumentDto {
  id: string
  title: string
  sectionId: string
  createdAt: string
  mimeType?: string
  driveId: string
}

// The /sections/tree endpoint returns an array of SectionTreeResponseDto
export interface SectionTreeResponse {
  id: string
  name: string
  parentId?: string
  children?: SectionTreeResponse[]
  documents?: DocumentDto[]
  createdAt: string
  driveId: string
  formsCount: number
  forms: {
    id: string
    driveId: string
  }[]
}

export interface CreateSectionRequest {
  name: string
  description?: string
  parentId?: string
}

export interface UpdateSectionRequest {
  name?: string
  description?: string
  parentId?: string
}
