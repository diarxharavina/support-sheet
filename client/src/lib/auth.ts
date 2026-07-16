import { API_URL, ApiError, readApiResponse } from '@/lib/api';
import type { ApiMessageResponse, AuthResponse, User } from '@/types/api';

type LoginInput = {
   email: string;
   password: string;
};

type RegisterInput = LoginInput & {
   name: string;
};

async function submitAuthRequest(path: '/login' | '/register', body: LoginInput | RegisterInput) {
   const response = await fetch(`${API_URL}/api/auth${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
         'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
   });
   const data = await readApiResponse<AuthResponse>(response);

   if (!response.ok) {
      throw new ApiError(data.message || 'Authentication request failed.', response.status);
   }

   return data;
}

export async function loginUser(input: LoginInput) {
   return submitAuthRequest('/login', input);
}

export async function registerUser(input: RegisterInput) {
   return submitAuthRequest('/register', input);
}

export async function getCurrentUser(): Promise<User | null> {
   const response = await fetch(`${API_URL}/api/auth/me`, {
      credentials: 'include',
   });

   if (response.status === 401) {
      return null;
   }

   const data = await readApiResponse<AuthResponse>(response);

   if (!response.ok) {
      throw new ApiError(data.message || 'Could not check authentication.', response.status);
   }

   return data.user;
}

export async function logoutUser() {
   const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
   });
   const data = await readApiResponse<ApiMessageResponse>(response);

   if (!response.ok) {
      throw new ApiError(data.message || 'Logout failed.', response.status);
   }
}
