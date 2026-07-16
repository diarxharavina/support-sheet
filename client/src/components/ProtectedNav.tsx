'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logoutUser } from '@/lib/auth';
import type { User } from '@/types/api';
import styles from '@/app/page.module.css';

type ProtectedNavProps = {
   user: User;
   currentPage: 'search' | 'new';
};

export function ProtectedNav({ user, currentPage }: ProtectedNavProps) {
   const router = useRouter();
   const [isLoggingOut, setIsLoggingOut] = useState(false);
   const [logoutError, setLogoutError] = useState('');

   async function handleLogout() {
      setIsLoggingOut(true);
      setLogoutError('');

      try {
         await logoutUser();
         router.replace('/login');
      } catch (error) {
         setLogoutError(error instanceof Error ? error.message : 'Logout failed.');
         setIsLoggingOut(false);
      }
   }

   return (
      <nav aria-label="Account navigation" className={styles.protectedNav}>
         <span className={styles.navUser}>Hi, {user.name}</span>
         {currentPage === 'search' ? (
            <Link className={styles.navLink} href="/new">New entry</Link>
         ) : (
            <Link className={styles.navLink} href="/">Search</Link>
         )}
         <button className={styles.navButton} disabled={isLoggingOut} onClick={handleLogout} type="button">
            {isLoggingOut ? 'Logging out...' : 'Logout'}
         </button>
         {logoutError && <span className={styles.navError}>{logoutError}</span>}
      </nav>
   );
}
