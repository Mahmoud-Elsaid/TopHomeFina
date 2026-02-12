import type {
  UserListDto,
  UserDetailsDto,
  CreateUserDto,
  UpdateUserDto,
  RolesResponse,
  RoleInfo,
  UserPermissionsResponse,
  PaginationResponse,
  UserSpec,
  LoginDto,
  LoginResponse,
  StoredUser,
  ApiError,
} from '@/dashboard/types/admin';

const API_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net';

class AdminApi {
  // ==================== Request Handler ====================
  private async request<T>(url: string, options?: RequestInit): Promise<T> {
    const token = localStorage.getItem('accessToken');

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    };

    console.log(`[API] ${options?.method || 'GET'} ${url}`);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      let data: unknown;
      const contentType = response.headers.get('content-type');

      if (contentType?.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text;
      }

      console.log(`[API] Response Status: ${response.status}`, data);

      if (!response.ok) {
        const errorMessage =
          typeof data === 'object' && data !== null && 'message' in data
            ? (data as ApiError).message
            : `HTTP Error: ${response.status}`;
        throw new Error(errorMessage || 'Request failed');
      }

      return data as T;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error(`[API] Error:`, message);
      throw error;
    }
  }

  // ==================== Authentication ====================
  async login(credentials: LoginDto): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>(`${API_BASE_URL}/api/account/login`, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Store token and user info
    localStorage.setItem('accessToken', response.data.token);
    localStorage.setItem(
      'user',
      JSON.stringify({
        userName: response.data.userName,
        email: response.data.email,
        token: response.data.token,
      })
    );

    return response;
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  getUser(): StoredUser | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // ==================== Users ====================
  async getAllUsers(spec: UserSpec): Promise<PaginationResponse<UserListDto>> {
    const params = new URLSearchParams({
      PageIndex: spec.pageIndex.toString(),
      PageSize: spec.pageSize.toString(),
    });
    if (spec.searchTerm) {
      params.append('searchTerm', spec.searchTerm);
    }
    return this.request<PaginationResponse<UserListDto>>(
      `${API_BASE_URL}/api/users/get-all?${params}`
    );
  }

  async getUserById(id: string): Promise<UserDetailsDto> {
    return this.request<UserDetailsDto>(`${API_BASE_URL}/api/users/${id}`);
  }

  async searchUsers(searchTerm: string): Promise<UserListDto[]> {
    if (searchTerm.length < 2) return [];
    return this.request<UserListDto[]>(`${API_BASE_URL}/api/users/search/${searchTerm}`);
  }

  async createUser(dto: CreateUserDto): Promise<{ message: string; userId: string }> {
    return this.request<{ message: string; userId: string }>(`${API_BASE_URL}/api/users/add-new`, {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<{ message: string }> {
    return this.request<{ message: string }>(`${API_BASE_URL}/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`${API_BASE_URL}/api/users/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== Roles ====================
  async getUserRoles(id: string): Promise<RolesResponse> {
    return this.request<RolesResponse>(`${API_BASE_URL}/api/users/${id}/roles`);
  }

  async addUserRole(userId: string, roleName: string): Promise<{ message: string; userId: string; roleName: string }> {
    return this.request<{ message: string; userId: string; roleName: string }>(
      `${API_BASE_URL}/api/AdminManagement/assign-role`,
      {
        method: 'POST',
        body: JSON.stringify({ userId, roleName }),
      }
    );
  }

  async removeUserRole(userId: string, roleName: string): Promise<{ message: string; userId: string; roleName: string }> {
    return this.request<{ message: string; userId: string; roleName: string }>(
      `${API_BASE_URL}/api/AdminManagement/remove-role`,
      {
        method: 'POST',
        body: JSON.stringify({ userId, roleName }),
      }
    );
  }

  async getUsersByRole(roleName: string): Promise<UserListDto[]> {
    return this.request<UserListDto[]>(`${API_BASE_URL}/api/users/by-role/${roleName}`);
  }

  async getAllRoles(): Promise<RoleInfo[]> {
    return this.request<RoleInfo[]>(`${API_BASE_URL}/api/users/roles/all`);
  }

  async getAllPermissions(): Promise<{ permissions: string[] }> {
    return this.request<{ permissions: string[] }>(`${API_BASE_URL}/api/users/permissions/all`);
  }

  // ==================== Permissions ====================
  // Get current user's own permissions (no special permission required)
  async getMyPermissions(): Promise<UserPermissionsResponse> {
    return this.request<UserPermissionsResponse>(
      `${API_BASE_URL}/api/AdminManagement/my-permissions`
    );
  }

  // Get any user's permissions (requires admin-permissions:read)
  async getUserPermissions(id: string): Promise<UserPermissionsResponse> {
    const response = await this.request<UserPermissionsResponse>(
      `${API_BASE_URL}/api/AdminManagement/${id}/permissions`
    );
    // Backend returns flat structure, frontend expects distinct Permissions array (which is what backend returns now)
    return response;
  }

  async updatePermissions(data: {
    userId: string;
    permissions: string[];
  }): Promise<{ message: string }> {
    return this.request<{ message: string }>(
      `${API_BASE_URL}/api/AdminManagement/update-permissions`,
      {
        method: 'POST',
        body: JSON.stringify({ userId: data.userId, permissions: data.permissions }),
      }
    );
  }
}

export const adminApi = new AdminApi();
