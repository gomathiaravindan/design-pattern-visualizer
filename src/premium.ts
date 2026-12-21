import { useEffect, useState } from 'react';

/**
 * Premium access.
 *
 * Interview Q&A is a paid feature. Until a real sign-in and payment backend
 * is connected, nobody is premium in production. During local development you
 * can preview the unlocked view by opening the app with `?premium=1`
 * (and turn it off again with `?premium=0`).
 *
 * When the backend is added, replace `readPremium()` with a check of the signed-in
 * user's subscription, and load interview answers from the server instead of
 * shipping them in the public bundle.
 */
const PREVIEW_KEY = 'premium-preview';

/** How many interview questions free users can read per pattern, as a teaser. */
export const FREE_INTERVIEW_QUESTIONS = 1;

function readPremium(): boolean {
  if (!import.meta.env.DEV) return false;
  const flag = new URLSearchParams(window.location.search).get('premium');
  if (flag === '1') localStorage.setItem(PREVIEW_KEY, '1');
  if (flag === '0') localStorage.removeItem(PREVIEW_KEY);
  return localStorage.getItem(PREVIEW_KEY) === '1';
}

export function usePremium(): boolean {
  const [premium, setPremium] = useState(readPremium);
  useEffect(() => {
    const onStorage = () => setPremium(readPremium());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return premium;
}

export const PREMIUM_HREF = '#/premium';
