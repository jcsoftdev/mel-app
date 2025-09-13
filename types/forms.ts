export interface FormFieldValidation {
  minLength?: number
  maxLength?: number
  pattern?: string
}

export interface CreateFormFieldDto {
  label: string
  fieldType: 'SELECT' | 'INPUT_TEXT' | 'INPUT_FILE'
  isRequired: boolean
  options?: string[]
  validation?: FormFieldValidation
}

export interface CreateFormDto {
  title: string
  description?: string
  isActive: boolean
  fields: CreateFormFieldDto[]
  driveId?: string
}

export interface FormFieldResponseDto {
  id: string
  label: string
  fieldType: 'SELECT' | 'INPUT_TEXT' | 'INPUT_FILE'
  isRequired: boolean
  options?: string[]
  validation?: FormFieldValidation
  order: number
}

export interface FormResponseDto {
  id: string
  title: string
  description?: string
  isActive: boolean
  driveId?: string
  createdAt: string
  updatedAt: string
  fields: FormFieldResponseDto[]
}

export interface FormListResponseDto {
  id: string
  title: string
  description?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    submissions: number
  }
}

export interface UpdateFormDto {
  title?: string
  description?: string
  isActive?: boolean
  fields?: CreateFormFieldDto[]
}

export interface FormSubmissionFieldResponseDto {
  id: string
  fieldId: string
  value: string
  field: FormFieldResponseDto
}

export interface FileMetadataResponseDto {
  id: string
  fieldId: string
  fileName: string
  fileSize: number
  mimeType: string
  driveFileId: string
  uploadedAt: string
  base64Content?: string
}

export interface FormSubmissionResponseDto {
  id: string
  formId: string
  submittedAt: string
  fields: FormSubmissionFieldResponseDto[]
  files: FileMetadataResponseDto[]
}

export interface SubmitFormDto {
  formId: string
  fields: {
    fieldId: string
    value: string
  }[]
  files?: File[]
}
