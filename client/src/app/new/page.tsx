'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedNav } from '@/components/ProtectedNav';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { API_URL, readApiResponse } from '@/lib/api';
import styles from '../page.module.css';

type EntryFormState = {
   keyword: string;
   text: string;
   aliases: string;
};

type CreateEntryRequest = {
   keyword: string;
   text: string;
   aliases: string[];
};

type CreateEntryApiResponse = {
   message?: string;
   entryId?: {
      id: number;
      keyword: string;
      text: string;
      aliases: string[];
   };
};

const initialFormState: EntryFormState = {
   keyword: '',
   text: '',
   aliases: '',
};

function LiquidGlassFilter() {
   return (
      <svg aria-hidden="true" className={styles.filterDefs} focusable="false" viewBox="0 0 0 0">
         <filter id="frosted" primitiveUnits="objectBoundingBox">
            <feTurbulence
               type="fractalNoise"
               baseFrequency="0.008 0.03"
               numOctaves="2"
               seed="17"
               result="noise"
            />
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="blur" />
            <feDisplacementMap
               in="blur"
               in2="noise"
               scale="18"
               xChannelSelector="R"
               yChannelSelector="G"
            />
         </filter>
      </svg>
   );
}

function getUniqueAliases(aliases: string) {
   return Array.from(
      new Set(
         aliases
            .split(',')
            .map((alias) => alias.trim())
            .filter(Boolean),
      ),
   );
}

export default function NewEntryPage() {
   const router = useRouter();
   const { user, isCheckingAuth, authError } = useRequireAuth();
   const [formState, setFormState] = useState<EntryFormState>(initialFormState);
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [successMessage, setSuccessMessage] = useState('');
   const [errorMessage, setErrorMessage] = useState('');

   function handleFieldChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
      const fieldName = event.target.name as keyof EntryFormState;

      setFormState((currentFormState) => ({
         ...currentFormState,
         [fieldName]: event.target.value,
      }));
   }

   async function handleCreateEntry(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();

      const keyword = formState.keyword.trim();
      const text = formState.text.trim();
      const aliases = getUniqueAliases(formState.aliases);

      setSuccessMessage('');
      setErrorMessage('');

      if (!keyword) {
         setErrorMessage('Keyword is required.');
         return;
      }

      if (!text) {
         setErrorMessage('Text is required.');
         return;
      }

      const requestBody: CreateEntryRequest = {
         keyword,
         text,
         aliases,
      };

      setIsSubmitting(true);

      try {
         const response = await fetch(`${API_URL}/api/entries`, {
            method: 'POST',
            credentials: 'include',
            headers: {
               'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
         });

         const data = await readApiResponse<CreateEntryApiResponse>(response);

         if (response.status === 401) {
            router.replace('/login');
            return;
         }

         if (!response.ok) {
            throw new Error(data.message || 'Failed to create entry.');
         }

         setFormState(initialFormState);
         setSuccessMessage(data.message || 'Entry created successfully');
      } catch (error) {
         if (error instanceof Error) {
            setErrorMessage(error.message);
            return;
         }

         setErrorMessage('Something went wrong while creating the entry.');
      } finally {
         setIsSubmitting(false);
      }
   }

   if (isCheckingAuth) {
      return <div className={styles.page}><p className={styles.authStatus}>Checking authentication...</p></div>;
   }

   if (authError || !user) {
      return <div className={styles.page}><p className={styles.authStatus}>{authError || 'Redirecting to login...'}</p></div>;
   }

   return (
      <div className={styles.page}>
         <LiquidGlassFilter />
         <ProtectedNav currentPage="new" user={user} />

         <main className={styles.entryMain}>
            <section className={styles.entryPanel} aria-labelledby="new-entry-title">
               <div className={styles.entryHeader}>
                  <p className={styles.entryEyebrow}>Saved reply</p>
                  <h1 className={styles.entryTitle} id="new-entry-title">
                     Add a new entry
                  </h1>
               </div>

               <form className={styles.entryForm} onSubmit={handleCreateEntry}>
                  <label className={styles.entryField}>
                     <span className={styles.entryLabel}>Keyword</span>
                     <input
                        className={styles.entryInput}
                        name="keyword"
                        onChange={handleFieldChange}
                        placeholder="multiple cards"
                        type="text"
                        value={formState.keyword}
                     />
                  </label>

                  <label className={styles.entryField}>
                     <span className={styles.entryLabel}>Stored reply text</span>
                     <textarea
                        className={styles.entryTextarea}
                        name="text"
                        onChange={handleFieldChange}
                        placeholder="This is the stored text"
                        rows={8}
                        value={formState.text}
                     />
                  </label>

                  <label className={styles.entryField}>
                     <span className={styles.entryLabel}>Aliases</span>
                     <input
                        className={styles.entryInput}
                        name="aliases"
                        onChange={handleFieldChange}
                        placeholder="multi cards, cards layout"
                        type="text"
                        value={formState.aliases}
                     />
                  </label>

                  {successMessage && <p className={styles.entryMessageSuccess}>{successMessage}</p>}

                  {errorMessage && <p className={styles.entryMessageError}>{errorMessage}</p>}

                  <button className={styles.entryButton} disabled={isSubmitting} type="submit">
                     {isSubmitting ? 'Creating...' : 'Create entry'}
                  </button>
               </form>
            </section>
         </main>
      </div>
   );
}
