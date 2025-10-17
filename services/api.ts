import environment from '@/components/environment'
import {
  AddSectionAccessRequest,
  CreateRoleDto,
  CreateUserDto,
  DocumentPermissionResponseDto,
  PatchUserRolesDto,
  RoleDto,
  SectionPermissionResponseDto,
  UpdateRoleDto,
  UpdateUserDto,
  UserDto,
} from '@/types/roles'
import {
  CreateSectionRequest,
  DocumentDto,
  SectionDto,
  SectionTreeResponse,
  UpdateSectionRequest,
} from '@/types/sections'

interface ApiResponse<T = any> {
  data?: T
  error?: string
  statusCode: number
}

interface LoginRequest {
  email: string
  password: string
}

interface LoginResponse {
  access_token: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    roles: string[]
    createdAt: string
    updatedAt: string
  }
}

interface RegisterRequest {
  email: string
  password: string
  firstName?: string
  lastName?: string
}

class ApiService {
  private baseUrl: string
  private token: string | null = null

  constructor() {
    this.baseUrl = environment.apiUrl || 'http://localhost:5431'
  }

  setToken(token: string) {
    this.token = token
  }

  clearToken() {
    this.token = null
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`

    const headers: Record<string, string> = {}

    // Only set Content-Type if body is not FormData
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
    }

    Object.assign(headers, options.headers as Record<string, string>)

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    // Log detailed request information for debugging
    let curlCommand = `curl -X ${options.method || 'GET'} "${url}"`
    if (Object.keys(headers).length > 0) {
      Object.entries(headers).forEach(([key, value]) => {
        curlCommand += ` -H "${key}: ${value}"`
      })
    }

    console.log('=== API Request Debug ===')
    console.log('Method:', options.method || 'GET')
    console.log('URL:', url)
    console.log('Headers:', headers)

    if (options.body) {
      if (options.body instanceof FormData) {
        console.log('Body Type: FormData')
        // Log FormData contents
        const formDataEntries: Record<string, any> = {}
        Array.from(options.body.entries()).forEach(([key, value]: [string, any]) => {
          if (value && typeof value === 'object' && 'name' in value) {
            // It's a File
            formDataEntries[key] = `[File: ${value.name}]`
          } else if (value && typeof value === 'object' && 'size' in value) {
            // It's a Blob
            formDataEntries[key] = `[Blob: ${value.size} bytes]`
          } else {
            formDataEntries[key] = value
          }
        })
        console.log('FormData entries:', formDataEntries)
        curlCommand += ` -F "fields=@-"` // Simplified FormData representation
      } else {
        console.log('Body Type: JSON')
        console.log('Body:', options.body)
        curlCommand += ` -d '${options.body}'`
      }
    }
    console.log('Curl Command:', curlCommand)
    console.log('=== End Debug ===')

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          error: data.message || 'Ocurrió un error',
          statusCode: response.status,
        }
      }

      return {
        data,
        statusCode: response.status,
      }
    } catch (error) {
      console.error('API request failed:', error)
      return {
        error: 'Error de red. Por favor verifica tu conexión.',
        statusCode: 0,
      }
    }
  }

  private async downloadRequest(
    endpoint: string,
    filename: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<Blob>> {
    const url = `${this.baseUrl}${endpoint}`

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      if (!response.ok) {
        const errorText = await response.text()
        return {
          error: errorText || 'Ocurrió un error',
          statusCode: response.status,
        }
      }

      const blob = await response.blob()

      // Check if we're in a web environment
      const isWeb =
        typeof window !== 'undefined' && typeof document !== 'undefined'

      if (isWeb) {
        // Web environment: trigger download directly
        const downloadUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(downloadUrl)
      }
      // For React Native, just return the blob - the calling code will handle the download

      return {
        data: blob,
        statusCode: response.status,
      }
    } catch (error) {
      console.error('Download request failed:', error)
      return {
        error: 'Error de red. Por favor verifica tu conexión.',
        statusCode: 0,
      }
    }
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async register(
    userData: RegisterRequest
  ): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async getProfile(): Promise<ApiResponse<LoginResponse['user']>> {
    return this.request<LoginResponse['user']>('/auth/profile')
  }

  // File download
  async downloadFile(fileId: string) {
    return this.request(`/files/${fileId}`)
  }

  // Sections endpoints
  async getSections(parentId?: string) {
    const query = parentId ? `?parentId=${parentId}` : ''
    return this.request(`/sections${query}`)
  }

  async getSectionTree(rootId?: string) {
    const query = rootId ? `?rootId=${rootId}` : ''
    return this.request(`/sections/tree${query}`)
  }

  // Sections operations
  async getSectionsTree(): Promise<SectionTreeResponse[]> {
    const response = await this.request('/sections/tree')
    console.log({ response })
    return response.data as SectionTreeResponse[]
  }

  async getSection(id: string): Promise<SectionDto> {
    const response = await this.request(`/sections/${id}`)
    return response.data as SectionDto
  }

  async createSection(data: CreateSectionRequest): Promise<SectionDto> {
    const response = await this.request('/sections', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data as SectionDto
  }

  async updateSection(
    id: string,
    data: UpdateSectionRequest
  ): Promise<SectionDto> {
    const response = await this.request(`/sections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return response.data as SectionDto
  }

  async deleteSection(id: string): Promise<void> {
    await this.request(`/sections/${id}`, {
      method: 'DELETE',
    })
  }

  // Documents endpoints
  async getDocuments(sectionId?: string): Promise<DocumentDto[]> {
    const query = sectionId ? `?sectionId=${sectionId}` : ''
    const response = await this.request(`/documents${query}`)
    return response.data as DocumentDto[]
  }

  async getDocument(id: string): Promise<DocumentDto> {
    const response = await this.request(`/documents/${id}`)
    return response.data as DocumentDto
  }

  async createDocument(data: any): Promise<DocumentDto> {
    const response = await this.request('/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data as DocumentDto
  }

  async updateDocument(id: string, data: any): Promise<DocumentDto> {
    const response = await this.request(`/documents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return response.data as DocumentDto
  }

  async deleteDocument(id: string): Promise<void> {
    await this.request(`/documents/${id}`, {
      method: 'DELETE',
    })
  }

  // Role management operations
  async getRoles(): Promise<RoleDto[]> {
    const response = await this.request('/roles')
    return response.data as RoleDto[]
  }

  async getRole(id: string): Promise<RoleDto> {
    const response = await this.request(`/roles/${id}`)
    return response.data as RoleDto
  }

  async createRole(data: CreateRoleDto): Promise<RoleDto> {
    const response = await this.request('/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data as RoleDto
  }

  async updateRole(id: string, data: UpdateRoleDto): Promise<RoleDto> {
    const response = await this.request(`/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return response.data as RoleDto
  }

  async deleteRole(id: string): Promise<void> {
    await this.request(`/roles/${id}`, {
      method: 'DELETE',
    })
  }

  // User management operations
  async getUsers(): Promise<UserDto[]> {
    const response = await this.request('/users')
    return response.data as UserDto[]
  }

  async getUser(id: string): Promise<UserDto> {
    const response = await this.request(`/users/${id}`)
    return response.data as UserDto
  }

  async createUser(data: CreateUserDto): Promise<UserDto> {
    const response = await this.request('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data as UserDto
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<UserDto> {
    const response = await this.request(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return response.data as UserDto
  }

  async updateUserRoles(id: string, data: PatchUserRolesDto): Promise<UserDto> {
    const response = await this.request(`/users/${id}/roles`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
    return response.data as UserDto
  }

  async deleteUser(id: string): Promise<void> {
    await this.request(`/users/${id}`, {
      method: 'DELETE',
    })
  }

  async syncSections(): Promise<ApiResponse<any>> {
    return this.request('/users/sync', {
      method: 'POST',
    })
  }

  async submitForm(formData: FormData): Promise<ApiResponse<any>> {
    console.log(formData)
    return this.request('/form-submissions', {
      method: 'POST',
      body: formData,
    })
  }

  async getMySubmission(formId: string): Promise<ApiResponse<any>> {
    return this.request(`/form-submissions/form/${formId}/my`)
  }

  async updateSubmission(
    submissionId: string,
    formData: FormData
  ): Promise<ApiResponse<any>> {
    return this.request(`/form-submissions/${submissionId}`, {
      method: 'PUT',
      body: formData,
    })
  }

  // Forms endpoints
  async getForms(): Promise<ApiResponse<any>> {
    return this.request('/forms')
  }

  async getForm(id: string): Promise<ApiResponse<any>> {
    return this.request(`/forms/${id}`)
  }

  async createForm(data: any): Promise<ApiResponse<any>> {
    return this.request('/forms', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateForm(id: string, data: any): Promise<ApiResponse<any>> {
    return this.request(`/forms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  async deleteForm(id: string): Promise<ApiResponse<any>> {
    return this.request(`/forms/${id}`, {
      method: 'DELETE',
    })
  }

  async toggleFormActive(id: string): Promise<ApiResponse<any>> {
    return this.request(`/forms/${id}/toggle-active`, {
      method: 'PATCH',
    })
  }

  async getFormSubmissions(formId: string): Promise<ApiResponse<any[]>> {
    return this.request(`/forms/${formId}/submissions`)
  }

  async downloadFormSubmissionsCsv(formId: string): Promise<ApiResponse<Blob>> {
    const filename = `form_submissions_${formId}_${
      new Date().toISOString().split('T')[0]
    }.csv`
    return this.downloadRequest(`/forms/${formId}/submissions/csv`, filename, {
      method: 'GET',
    })
  }

  // Permission management operations
  async getRoleSectionPermissions(
    roleId: string
  ): Promise<SectionPermissionResponseDto[]> {
    const response = await this.request(`/roles/${roleId}/sections`)
    return response.data as SectionPermissionResponseDto[]
  }

  async addRoleSectionAccess(
    roleId: string,
    data: AddSectionAccessRequest
  ): Promise<SectionPermissionResponseDto[]> {
    const response = await this.request(`/roles/${roleId}/sections`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return response.data as SectionPermissionResponseDto[]
  }

  async addRoleSingleSectionAccess(
    roleId: string,
    sectionId: string
  ): Promise<SectionPermissionResponseDto> {
    const response = await this.request(
      `/roles/${roleId}/sections/${sectionId}`,
      {
        method: 'POST',
      }
    )
    return response.data as SectionPermissionResponseDto
  }

  async removeRoleSectionAccess(
    roleId: string,
    sectionId: string
  ): Promise<void> {
    await this.request(`/roles/${roleId}/sections/${sectionId}`, {
      method: 'DELETE',
    })
  }

  async getRoleDocumentPermissions(
    roleId: string
  ): Promise<DocumentPermissionResponseDto[]> {
    const response = await this.request(`/roles/${roleId}/documents`)
    return response.data as DocumentPermissionResponseDto[]
  }

  async addRoleDocumentAccess(
    roleId: string,
    documentId: string,
    level?: string
  ): Promise<DocumentPermissionResponseDto> {
    const url = level
      ? `/roles/${roleId}/documents/${documentId}?level=${level}`
      : `/roles/${roleId}/documents/${documentId}`
    const response = await this.request(url, {
      method: 'POST',
    })
    return response.data as DocumentPermissionResponseDto
  }

  async removeRoleDocumentAccess(
    roleId: string,
    documentId: string
  ): Promise<void> {
    await this.request(`/roles/${roleId}/documents/${documentId}`, {
      method: 'DELETE',
    })
  }
}

export const apiService = new ApiService()
export type { ApiResponse, LoginRequest, LoginResponse, RegisterRequest }
