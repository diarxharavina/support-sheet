'use client';

import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { registerUser } from '@/lib/auth';
import styles from '../page.module.css';

export default function RegisterPage() {
   const router = useRouter();
   const [name, setName] = useState('');
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [confirmPassword, setConfirmPassword] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [errorMessage, setErrorMessage] = useState('');

   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setErrorMessage('');

      if (password.length < 8) {
         setErrorMessage('Password must contain at least 8 characters.');
         return;
      }

      if (password !== confirmPassword) {
         setErrorMessage('Passwords do not match.');
         return;
      }

      setIsLoading(true);

      try {
         await registerUser({ name, email, password });
         router.replace('/login');
      } catch (error) {
         setErrorMessage(error instanceof Error ? error.message : 'Registration failed.');
         setIsLoading(false);
      }
   }

   return (
      <div className={styles.page}>
         <main className={styles.authMain}>
            <section className={styles.entryPanel} aria-labelledby="register-title">
               <div className={styles.entryHeader}>
                  <p className={styles.entryEyebrow}>Create your account</p>
                  <h1 className={styles.entryTitle} id="register-title">Register</h1>
               </div>
               <form className={styles.entryForm} onSubmit={handleSubmit}>
                  <label className={styles.entryField}><span className={styles.entryLabel}>Name</span><input autoComplete="name" className={styles.entryInput} onChange={(event) => setName(event.target.value)} required type="text" value={name} /></label>
                  <label className={styles.entryField}><span className={styles.entryLabel}>Email</span><input autoComplete="email" className={styles.entryInput} onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
                  <label className={styles.entryField}><span className={styles.entryLabel}>Password</span><input autoComplete="new-password" className={styles.entryInput} minLength={8} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></label>
                  <label className={styles.entryField}><span className={styles.entryLabel}>Confirm password</span><input autoComplete="new-password" className={styles.entryInput} minLength={8} onChange={(event) => setConfirmPassword(event.target.value)} required type="password" value={confirmPassword} /></label>
                  {errorMessage && <p className={styles.entryMessageError}>{errorMessage}</p>}
                  <button className={styles.entryButton} disabled={isLoading} type="submit">{isLoading ? 'Creating account...' : 'Register'}</button>
                  <p className={styles.authSwitch}>Already registered? <Link href="/login">Log in</Link></p>
               </form>
            </section>
         </main>
      </div>
   );
}
