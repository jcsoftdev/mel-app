import { create } from 'zustand'
import { apiService } from '../services/api'
import {
  CreateRoleDto,
  CreateUserDto,
  DocumentPermissionResponseDto,
  PatchUserRolesDto,
  RoleDto,
  RoleWithPermissions,
  SectionPermissionResponseDto,
  UpdateRoleDto,
  UpdateUserDto,
  UserDto,
  UserWithRoles,
} from '../types/roles'

interface RolesState {
  // Roles state
  roles: RoleDto[]
  selectedRole: RoleWithPermissions | null
  rolesLoading: boolean
  rolesError: string | null

  // Users state
  users: UserDto[]
  selectedUser: UserWithRoles | null
  usersLoading: boolean
  usersError: string | null

  // Permissions state
  sectionPermissions: SectionPermissionResponseDto[]
  documentPermissions: DocumentPermissionResponseDto[]
  permissionsLoading: boolean
  permissionsError: string | null

  // Role actions
  fetchRoles: () => Promise<void>
  createRole: (data: CreateRoleDto) => Promise<RoleDto | null>
  updateRole: (id: string, data: UpdateRoleDto) => Promise<RoleDto | null>
  deleteRole: (id: string) => Promise<boolean>
  selectRole: (roleId: string) => Promise<void>
  clearSelectedRole: () => void

  // User actions
  fetchUsers: () => Promise<void>
  createUser: (data: CreateUserDto) => Promise<UserDto | null>
  updateUser: (id: string, data: UpdateUserDto) => Promise<UserDto | null>
  updateUserRoles: (
    id: string,
    data: PatchUserRolesDto
  ) => Promise<UserDto | null>
  deleteUser: (id: string) => Promise<boolean>
  selectUser: (userId: string) => Promise<void>
  clearSelectedUser: () => void

  // Permission actions
  fetchRolePermissions: (roleId: string) => Promise<void>
  addRoleSectionAccess: (
    roleId: string,
    sectionIds: string[]
  ) => Promise<boolean>
  removeRoleSectionAccess: (
    roleId: string,
    sectionId: string
  ) => Promise<boolean>
  addRoleDocumentAccess: (
    roleId: string,
    documentId: string,
    level?: string
  ) => Promise<boolean>
  removeRoleDocumentAccess: (
    roleId: string,
    documentId: string
  ) => Promise<boolean>

  // Utility actions
  clearErrors: () => void
  reset: () => void
}

export const useRolesStore = create<RolesState>((set, get) => ({
  // Initial state
  roles: [],
  selectedRole: null,
  rolesLoading: false,
  rolesError: null,

  users: [],
  selectedUser: null,
  usersLoading: false,
  usersError: null,

  sectionPermissions: [],
  documentPermissions: [],
  permissionsLoading: false,
  permissionsError: null,

  // Role actions
  fetchRoles: async () => {
    set({ rolesLoading: true, rolesError: null })
    try {
      const roles = await apiService.getRoles()
      set({ roles, rolesLoading: false })
    } catch (error) {
      set({
        rolesError:
          error instanceof Error ? error.message : 'Error al obtener roles',
        rolesLoading: false,
      })
    }
  },

  createRole: async (data: CreateRoleDto) => {
    set({ rolesLoading: true, rolesError: null })
    try {
      const newRole = await apiService.createRole(data)
      const { roles } = get()
      set({
        roles: [...roles, newRole],
        rolesLoading: false,
      })
      return newRole
    } catch (error) {
      set({
        rolesError:
          error instanceof Error ? error.message : 'Error al crear rol',
        rolesLoading: false,
      })
      return null
    }
  },

  updateRole: async (id: string, data: UpdateRoleDto) => {
    set({ rolesLoading: true, rolesError: null })
    try {
      const updatedRole = await apiService.updateRole(id, data)
      const { roles } = get()
      set({
        roles: roles.map((role) => (role.id === id ? updatedRole : role)),
        rolesLoading: false,
      })
      return updatedRole
    } catch (error) {
      set({
        rolesError:
          error instanceof Error ? error.message : 'Error al actualizar rol',
        rolesLoading: false,
      })
      return null
    }
  },

  deleteRole: async (id: string) => {
    set({ rolesLoading: true, rolesError: null })
    try {
      await apiService.deleteRole(id)
      const { roles } = get()
      set({
        roles: roles.filter((role) => role.id !== id),
        rolesLoading: false,
      })
      return true
    } catch (error) {
      set({
        rolesError:
          error instanceof Error ? error.message : 'Error al eliminar rol',
        rolesLoading: false,
      })
      return false
    }
  },

  selectRole: async (roleId: string) => {
    set({ rolesLoading: true, rolesError: null })
    try {
      const role = await apiService.getRole(roleId)
      const sectionPermissions = await apiService.getRoleSectionPermissions(
        roleId
      )
      const documentPermissions = await apiService.getRoleDocumentPermissions(
        roleId
      )

      const roleWithPermissions: RoleWithPermissions = {
        ...role,
        sectionPermissions,
        documentPermissions,
      }

      set({
        selectedRole: roleWithPermissions,
        sectionPermissions,
        documentPermissions,
        rolesLoading: false,
      })
    } catch (error) {
      set({
        rolesError:
          error instanceof Error ? error.message : 'Error al seleccionar rol',
        rolesLoading: false,
      })
    }
  },

  clearSelectedRole: () => {
    set({
      selectedRole: null,
      sectionPermissions: [],
      documentPermissions: [],
    })
  },

  // User actions
  fetchUsers: async () => {
    set({ usersLoading: true, usersError: null })
    try {
      const users = await apiService.getUsers()
      set({ users, usersLoading: false })
    } catch (error) {
      set({
        usersError:
          error instanceof Error ? error.message : 'Error al obtener usuarios',
        usersLoading: false,
      })
    }
  },

  createUser: async (data: CreateUserDto) => {
    set({ usersLoading: true, usersError: null })
    try {
      const newUser = await apiService.createUser(data)
      if (newUser && newUser.id) {
        const { users } = get()
        set({
          users: [...users, newUser],
          usersLoading: false,
        })
        return newUser
      } else {
        set({
          usersError: 'Datos de usuario inválidos recibidos del servidor',
          usersLoading: false,
        })
        return null
      }
    } catch (error) {
      set({
        usersError:
          error instanceof Error ? error.message : 'Error al crear usuario',
        usersLoading: false,
      })
      return null
    }
  },

  updateUser: async (id: string, data: UpdateUserDto) => {
    set({ usersLoading: true, usersError: null })
    try {
      const updatedUser = await apiService.updateUser(id, data)
      const { users } = get()
      set({
        users: users.map((user) => (user.id === id ? updatedUser : user)),
        usersLoading: false,
      })
      return updatedUser
    } catch (error) {
      set({
        usersError:
          error instanceof Error ? error.message : 'Error al actualizar usuario',
        usersLoading: false,
      })
      return null
    }
  },

  updateUserRoles: async (id: string, data: PatchUserRolesDto) => {
    set({ usersLoading: true, usersError: null })
    try {
      const updatedUser = await apiService.updateUserRoles(id, data)
      const { users } = get()
      set({
        users: users.map((user) => (user.id === id ? updatedUser : user)),
        usersLoading: false,
      })
      return updatedUser
    } catch (error) {
      set({
        usersError:
          error instanceof Error
            ? error.message
            : 'Error al actualizar roles de usuario',
        usersLoading: false,
      })
      return null
    }
  },

  deleteUser: async (id: string) => {
    set({ usersLoading: true, usersError: null })
    try {
      await apiService.deleteUser(id)
      const { users } = get()
      set({
        users: users.filter((user) => user.id !== id),
        usersLoading: false,
      })
      return true
    } catch (error) {
      set({
        usersError:
          error instanceof Error ? error.message : 'Error al eliminar usuario',
        usersLoading: false,
      })
      return false
    }
  },

  selectUser: async (userId: string) => {
    set({ usersLoading: true, usersError: null })
    try {
      const user = await apiService.getUser(userId)
      const { roles } = get()

      // Extract user roles from the user's roles junction table
      const userRoles =
        user.roles?.map((ur: any) => ur.role).filter(Boolean) || []

      const userWithRoles: UserWithRoles = {
        ...user,
        roles: userRoles as RoleDto[],
      }

      set({
        selectedUser: userWithRoles,
        usersLoading: false,
      })
    } catch (error) {
      set({
        usersError:
          error instanceof Error ? error.message : 'Error al seleccionar usuario',
        usersLoading: false,
      })
    }
  },

  clearSelectedUser: () => {
    set({ selectedUser: null })
  },

  // Permission actions
  fetchRolePermissions: async (roleId: string) => {
    set({ permissionsLoading: true, permissionsError: null })
    try {
      const [sectionPermissions, documentPermissions] = await Promise.all([
        apiService.getRoleSectionPermissions(roleId),
        apiService.getRoleDocumentPermissions(roleId),
      ])

      set({
        sectionPermissions,
        documentPermissions,
        permissionsLoading: false,
      })
    } catch (error) {
      set({
        permissionsError:
          error instanceof Error
            ? error.message
            : 'Error al obtener permisos',
        permissionsLoading: false,
      })
    }
  },

  addRoleSectionAccess: async (roleId: string, sectionIds: string[]) => {
    set({ permissionsLoading: true, permissionsError: null })
    try {
      const newPermissions = await apiService.addRoleSectionAccess(roleId, {
        sectionIds,
      })
      const { sectionPermissions } = get()
      set({
        sectionPermissions: [...sectionPermissions, ...newPermissions],
        permissionsLoading: false,
      })
      return true
    } catch (error) {
      set({
        permissionsError:
          error instanceof Error
            ? error.message
            : 'Error al agregar acceso a sección',
        permissionsLoading: false,
      })
      return false
    }
  },

  removeRoleSectionAccess: async (roleId: string, sectionId: string) => {
    set({ permissionsLoading: true, permissionsError: null })
    try {
      await apiService.removeRoleSectionAccess(roleId, sectionId)
      const { sectionPermissions } = get()
      set({
        sectionPermissions: sectionPermissions.filter(
          (p) => p.sectionId !== sectionId
        ),
        permissionsLoading: false,
      })
      return true
    } catch (error) {
      set({
        permissionsError:
          error instanceof Error
            ? error.message
            : 'Error al remover acceso a sección',
        permissionsLoading: false,
      })
      return false
    }
  },

  addRoleDocumentAccess: async (
    roleId: string,
    documentId: string,
    level?: string
  ) => {
    set({ permissionsLoading: true, permissionsError: null })
    try {
      const newPermission = await apiService.addRoleDocumentAccess(
        roleId,
        documentId,
        level
      )
      const { documentPermissions } = get()
      set({
        documentPermissions: [...documentPermissions, newPermission],
        permissionsLoading: false,
      })
      return true
    } catch (error) {
      set({
        permissionsError:
          error instanceof Error
            ? error.message
            : 'Error al agregar acceso a documento',
        permissionsLoading: false,
      })
      return false
    }
  },

  removeRoleDocumentAccess: async (roleId: string, documentId: string) => {
    set({ permissionsLoading: true, permissionsError: null })
    try {
      await apiService.removeRoleDocumentAccess(roleId, documentId)
      const { documentPermissions } = get()
      set({
        documentPermissions: documentPermissions.filter(
          (p) => p.documentId !== documentId
        ),
        permissionsLoading: false,
      })
      return true
    } catch (error) {
      set({
        permissionsError:
          error instanceof Error
            ? error.message
            : 'Error al remover acceso a documento',
        permissionsLoading: false,
      })
      return false
    }
  },

  // Utility actions
  clearErrors: () => {
    set({
      rolesError: null,
      usersError: null,
      permissionsError: null,
    })
  },

  reset: () => {
    set({
      roles: [],
      selectedRole: null,
      rolesLoading: false,
      rolesError: null,
      users: [],
      selectedUser: null,
      usersLoading: false,
      usersError: null,
      sectionPermissions: [],
      documentPermissions: [],
      permissionsLoading: false,
      permissionsError: null,
    })
  },
}))
