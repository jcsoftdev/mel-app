export interface FormFieldValidation {
  minLength?: number
  maxLength?: number
  pattern?: string
}

export interface CreateFormFieldDto {
  label: string
  fieldType: 'SELECT' | 'INPUT_TEXT' | 'INPUT_FILE' | 'INPUT_DATE'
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
  fieldType: 'SELECT' | 'INPUT_TEXT' | 'INPUT_FILE' | 'INPUT_DATE'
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
  files: FileMetadataResponseDto[]
  submissions?: FormSubmissionResponseDto[]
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
  submissionId: string
  fieldId: string
  originalName: string
  fileName: string
  mimeType: string
  size: number
  driveId: string
  driveUrl: string
  uploadedAt: string
  base64?: string
}

export interface FormSubmissionResponseDto {
  id: string
  formId: string
  userId: string
  submittedAt: string
  ipAddress?: string
  userAgent?: string
  user?: {
    id: string
    name: string
    email: string
    password?: string
    createdAt: string
  }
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
