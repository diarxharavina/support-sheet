'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedNav } from '@/components/ProtectedNav';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { API_URL } from '@/lib/api';
import type { ApiEntry, SearchApiResponse } from '@/types/api';
import styles from './page.module.css';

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
            >
               <animate
                  attributeName="baseFrequency"
                  dur="14s"
                  values="0.008 0.03;0.012 0.05;0.01 0.025;0.008 0.03"
                  repeatCount="indefinite"
               />
            </feTurbulence>
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="blur" />
            <feDisplacementMap
               in="blur"
               in2="noise"
               scale="18"
               xChannelSelector="R"
               yChannelSelector="G"
            >
               <animate
                  attributeName="scale"
                  dur="10s"
                  values="14;22;16;14"
                  repeatCount="indefinite"
               />
            </feDisplacementMap>
         </filter>
      </svg>
   );
}

function SearchIcon() {
   return (
      <svg aria-hidden="true" className={styles.searchIcon} fill="none" viewBox="0 0 24 24">
         <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
         <path
            d="M20 20L16.65 16.65"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.8"
         />
      </svg>
   );
}

function CopyIcon() {
   return (
      <svg aria-hidden="true" className={styles.resultCopyIcon} fill="none" viewBox="0 0 24 24">
         <rect x="9" y="9" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.7" />
         <path
            d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"
            stroke="currentColor"
            strokeWidth="1.7"
         />
      </svg>
   );
}

export default function Home() {
   const router = useRouter();
   const { user, isCheckingAuth, authError } = useRequireAuth();
   const [query, setQuery] = useState('');
   const [submittedQuery, setSubmittedQuery] = useState('');
   const [results, setResults] = useState<ApiEntry[]>([]);
   const [matchType, setMatchType] = useState('');
   const [isExactMatch, setIsExactMatch] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [searchError, setSearchError] = useState('');
   const [showCopyToast, setShowCopyToast] = useState(false);

   const searchInputRef = useRef<HTMLInputElement | null>(null);
   const copyToastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   useEffect(() => {
      return () => {
         if (copyToastTimeoutRef.current) {
            clearTimeout(copyToastTimeoutRef.current);
         }
      };
   }, []);

   function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const nextQuery = event.target.value;
      setQuery(nextQuery);

      if (!nextQuery.trim()) {
         setSubmittedQuery('');
         setResults([]);
         setMatchType('');
         setIsExactMatch(false);
         setSearchError('');
      }
   }

   async function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();

      const trimmedQuery = query.trim();

      if (!trimmedQuery) {
         setSubmittedQuery('');
         setResults([]);
         setMatchType('');
         setIsExactMatch(false);
         setSearchError('');
         return;
      }

      setSubmittedQuery(trimmedQuery);
      setIsLoading(true);
      setSearchError('');
      setResults([]);
      setMatchType('');
      setIsExactMatch(false);

      try {
         const response = await fetch(
            `${API_URL}/api/entries/search?query=${encodeURIComponent(trimmedQuery)}`,
            {
               credentials: 'include',
            },
         );

         const data: SearchApiResponse = await response.json();

         if (response.status === 401) {
            router.replace('/login');
            return;
         }

         if (!response.ok) {
            throw new Error(data.message || 'Search request failed');
         }

         setMatchType(data.matchType);
         setIsExactMatch(data.exact);

         if (data.exact && data.result) {
            setResults([data.result]);
            return;
         }

         if (data.results && data.results.length > 0) {
            setResults(data.results);
            return;
         }

         setResults([]);
      } catch (error) {
         console.error('Search error:', error);

         if (error instanceof Error) {
            setSearchError(error.message);
         } else {
            setSearchError('Something went wrong while searching.');
         }
      } finally {
         setIsLoading(false);
      }
   }

   function focusSearchInput() {
      searchInputRef.current?.focus();
   }

   function triggerCopyToast() {
      setShowCopyToast(true);

      if (copyToastTimeoutRef.current) {
         clearTimeout(copyToastTimeoutRef.current);
      }

      copyToastTimeoutRef.current = setTimeout(() => {
         setShowCopyToast(false);
         copyToastTimeoutRef.current = null;
      }, 1600);
   }

   async function handleCopyResult(entry: ApiEntry) {
      const textToCopy = entry.text_content;

      try {
         await navigator.clipboard.writeText(textToCopy);
         triggerCopyToast();
      } catch {
         const textarea = document.createElement('textarea');
         textarea.value = textToCopy;
         textarea.setAttribute('readonly', '');
         textarea.style.position = 'absolute';
         textarea.style.left = '-9999px';
         document.body.appendChild(textarea);
         textarea.select();
         document.execCommand('copy');
         document.body.removeChild(textarea);
         triggerCopyToast();
      }
   }

   function getResultLabel(entry: ApiEntry) {
      if (entry.matched_alias) {
         return `${entry.keyword} · matched alias: ${entry.matched_alias}`;
      }

      return entry.keyword;
   }

   function getResultEyebrow(entry: ApiEntry) {
      if (isExactMatch) {
         return `Exact match for "${submittedQuery}"`;
      }

      if (entry.matched_alias) {
         return `Partial alias match for "${submittedQuery}"`;
      }

      return `Partial keyword match for "${submittedQuery}"`;
   }

   const shouldShowResultSlot = Boolean(submittedQuery) || isLoading || Boolean(searchError);

   if (isCheckingAuth) {
      return <div className={styles.page}><p className={styles.authStatus}>Checking authentication...</p></div>;
   }

   if (authError || !user) {
      return <div className={styles.page}><p className={styles.authStatus}>{authError || 'Redirecting to login...'}</p></div>;
   }

   return (
      <div className={styles.page}>
         <LiquidGlassFilter />
         <ProtectedNav currentPage="search" user={user} />

         <div
            aria-live="polite"
            className={`${styles.copyToast} ${showCopyToast ? styles.copyToastVisible : ''}`}
         >
            Copied!
         </div>

         <main className={styles.main}>
            <section className={styles.hero}>
               <h2 className={styles.title}>What are you replying to?</h2>

               <div className={styles.searchMotion}>
                  <form
                     className={styles.searchGlass}
                     onClick={focusSearchInput}
                     onSubmit={handleSubmit}
                  >
                     <SearchIcon />
                     <input
                        aria-label="Search"
                        className={styles.searchInput}
                        ref={searchInputRef}
                        value={query}
                        onChange={handleChange}
                        placeholder="Search the thread"
                        type="search"
                     />
                  </form>
               </div>

               <div
                  aria-hidden={!shouldShowResultSlot}
                  className={`${styles.resultSlot} ${
                     shouldShowResultSlot ? styles.resultSlotVisible : ''
                  }`}
               >
                  <div className={styles.resultSlotInner}>
                     {isLoading && (
                        <button className={styles.resultCard} disabled type="button">
                           <p className={styles.resultEyebrow}>
                              Searching for &quot;{submittedQuery}&quot;
                           </p>
                           <p className={styles.resultText}>Loading results...</p>
                        </button>
                     )}

                     {!isLoading && searchError && (
                        <button className={styles.resultCard} disabled type="button">
                           <p className={styles.resultEyebrow}>Search failed</p>
                           <p className={styles.resultText}>{searchError}</p>
                        </button>
                     )}

                     {!isLoading && !searchError && submittedQuery && results.length === 0 && (
                        <button className={styles.resultCard} disabled type="button">
                           <p className={styles.resultEyebrow}>
                              No result for &quot;{submittedQuery}&quot;
                           </p>
                           <p className={styles.resultText}>No matching saved reply was found.</p>
                        </button>
                     )}

                     {!isLoading &&
                        !searchError &&
                        results.map((entry) => (
                           <button
                              key={`${entry.id}-${entry.matched_alias || entry.keyword}`}
                              aria-label={`Copy ${entry.keyword}`}
                              className={styles.resultCard}
                              onClick={() => handleCopyResult(entry)}
                              type="button"
                           >
                              <span className={styles.resultCopyIconWrap}>
                                 <CopyIcon />
                              </span>

                              <p className={styles.resultEyebrow}>{getResultEyebrow(entry)}</p>

                              <p className={styles.resultEyebrow}>{getResultLabel(entry)}</p>

                              <p className={styles.resultText}>{entry.text_content}</p>
                           </button>
                        ))}
                  </div>
               </div>
            </section>
         </main>
      </div>
   );
}
