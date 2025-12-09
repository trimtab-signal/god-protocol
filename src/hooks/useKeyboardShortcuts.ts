'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

type ShortcutMap = Record<string, () => void>;

export function useKeyboardShortcuts() {
  const router = useRouter();

  useEffect(() => {
    const shortcuts: ShortcutMap = {
      'Ctrl+K': () => router.push('/dashboard'),
      'Ctrl+H': () => router.push('/help'),
      '?': () => router.push('/help'),
    };

    const handler = (e: KeyboardEvent) => {
      const key = `${e.ctrlKey ? 'Ctrl+' : ''}${e.key}`;
      const action = shortcuts[key];
      if (action) {
        e.preventDefault();
        action();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [router]);
}


