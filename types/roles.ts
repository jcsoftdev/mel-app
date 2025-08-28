// Role types based on API documentation
export interface RoleDto {
  id: string
  name: string
  createdAt: string
  userRoles?: UserRoleDto[]
  sectionAccess?: SectionAccessDto[]
  documentAccess?: DocumentAccessDto[]
}

export interface CreateRoleDto {
  name: string
}

export interface UpdateRoleDto {
  name?: string
}

// User types based on API documentation
export interface UserDto {
  id: string
  name: string
  email: string
  createdAt: string
  roles?: UserRoleDto[]
}

export interface CreateUserDto {
  name: string
  email: string
  password: string
  roleIds?: string[]
}

export interface UpdateUserDto {
  name?: string
  email?: string
  password?: string
}

export interface PatchUserRolesDto {
  roleIds: string[]
}

// Junction table types
export interface UserRoleDto {
  id: string
  userId: string
  roleId: string
  user?: UserDto
  role?: RoleDto
}

// Permission types
export interface SectionPermissionResponseDto {
  id: string
  roleId: string
  sectionId: string
  role: {
    id: string
    name: string
    createdAt: string
  }
  section: {
    id: string
    name: string
    parentId?: string
    createdAt: string
  }
}

export interface DocumentPermissionResponseDto {
  id: string
  roleId: string
  documentId: string
  role: {
    id: string
    name: string
    createdAt: string
  }
  document: {
    id: string
    name: string
    sectionId?: string
    createdAt: string
  }
}

export interface SectionAccessDto {
  id: string
  roleId: string
  sectionId: string
}

export interface DocumentAccessDto {
  id: string
  roleId: string
  documentId: string
}

// Request types for permissions
export interface AddSectionAccessRequest {
  sectionIds: string[]
}

export interface AddDocumentAccessRequest {
  documentId: string
  level?: string // Access level (default: read)
}

// Response types for admin operations
export interface AdminStatsDto {
  totalUsers: number
  totalRoles: number
  totalSections: number
  totalDocuments: number
}

// Utility types for UI
export interface RoleWithPermissions extends RoleDto {
  sectionPermissions: SectionPermissionResponseDto[]
  documentPermissions: DocumentPermissionResponseDto[]
}

export interface UserWithRoles {
  id: string
  name: string
  email: string
  createdAt: string
  roles: RoleDto[]
}
