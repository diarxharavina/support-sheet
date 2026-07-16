import type { ApiMessageResponse } from '@/types/api';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
   status: number;

   constructor(message: string, status: number) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
   }
}

export async function readApiResponse<T extends ApiMessageResponse>(response: Response) {
   const responseText = await response.text();

   if (!responseText) {
      return {} as T;
   }

   try {
      return JSON.parse(responseText) as T;
   } catch {
      return {} as T;
   }
}
