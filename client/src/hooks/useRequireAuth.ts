'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/auth';
import type { User } from '@/types/api';

export function useRequireAuth() {
   const router = useRouter();
   const [user, setUser] = useState<User | null>(null);
   const [isCheckingAuth, setIsCheckingAuth] = useState(true);
   const [authError, setAuthError] = useState('');

   useEffect(() => {
      let isActive = true;

      async function checkAuthentication() {
         try {
            const currentUser = await getCurrentUser();

            if (!isActive) return;

            if (!currentUser) {
               router.replace('/login');
               return;
            }

            setUser(currentUser);
         } catch (error) {
            if (!isActive) return;
            setAuthError(error instanceof Error ? error.message : 'Could not check authentication.');
         } finally {
            if (isActive) setIsCheckingAuth(false);
         }
      }

      void checkAuthentication();

      return () => {
         isActive = false;
      };
   }, [router]);

   return { user, isCheckingAuth, authError };
}
