import environment from '@/components/environment'
import { SectionDto, SectionTreeResponse, CreateSectionRequest, UpdateSectionRequest, DocumentDto } from '@/types/sections'

interface ApiResponse<T = any> {
  data?: T
  error?: string
  status: number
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
    role: string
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
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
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

      const data = await response.json()

      if (!response.ok) {
        return {
          error: data.message || 'An error occurred',
          status: response.status,
        }
      }

      return {
        data,
        status: response.status,
      }
    } catch (error) {
      console.error('API request failed:', error)
      return {
        error: 'Network error. Please check your connection.',
        status: 0,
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

  async register(userData: RegisterRequest): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async getProfile(): Promise<ApiResponse<LoginResponse['user']>> {
    return this.request<LoginResponse['user']>('/auth/profile')
  }

  // Google Drive endpoints
  async getDirectoryTree(folderId: string) {
    return this.request(`/google-drive/list?folderId=${folderId}`)
  }

  async getAllFolders() {
    return this.request('/google-drive/folders')
  }

  async getAllFiles(folderId: string) {
    return this.request(`/google-drive/all-files?folderId=${folderId}`)
  }

  // File download
  async downloadFile(fileId: string) {
    return this.request(`/files/${fileId}`)
  }

  // Users endpoints
  async getUsers() {
    return this.request('/users')
  }

  async getUser(id: string) {
    return this.request(`/users/${id}`)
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

  async updateSection(id: string, data: UpdateSectionRequest): Promise<SectionDto> {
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
}

export const apiService = new ApiService()
export type { LoginRequest, LoginResponse, RegisterRequest, ApiResponse }