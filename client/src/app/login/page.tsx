'use client';

import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { loginUser } from '@/lib/auth';
import styles from '../page.module.css';

export default function LoginPage() {
   const router = useRouter();
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [errorMessage, setErrorMessage] = useState('');

   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setIsLoading(true);
      setErrorMessage('');

      try {
         await loginUser({ email, password });
         router.replace('/');
      } catch (error) {
         setErrorMessage(error instanceof Error ? error.message : 'Login failed.');
         setIsLoading(false);
      }
   }

   return (
      <div className={styles.page}>
         <main className={styles.authMain}>
            <section className={styles.entryPanel} aria-labelledby="login-title">
               <div className={styles.entryHeader}>
                  <p className={styles.entryEyebrow}>Welcome back</p>
                  <h1 className={styles.entryTitle} id="login-title">Log in</h1>
               </div>
               <form className={styles.entryForm} onSubmit={handleSubmit}>
                  <label className={styles.entryField}>
                     <span className={styles.entryLabel}>Email</span>
                     <input autoComplete="email" className={styles.entryInput} onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
                  </label>
                  <label className={styles.entryField}>
                     <span className={styles.entryLabel}>Password</span>
                     <input autoComplete="current-password" className={styles.entryInput} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
                  </label>
                  {errorMessage && <p className={styles.entryMessageError}>{errorMessage}</p>}
                  <button className={styles.entryButton} disabled={isLoading} type="submit">
                     {isLoading ? 'Logging in...' : 'Log in'}
                  </button>
                  <p className={styles.authSwitch}>Need an account? <Link href="/register">Register</Link></p>
               </form>
            </section>
         </main>
      </div>
   );
}
