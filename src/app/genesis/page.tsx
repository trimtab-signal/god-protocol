'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * GENESIS REDIRECT
 * 
 * Redirects to the new Genesis flow (Gateway → Attunement → Formation → Vow)
 * This route is kept for backwards compatibility.
 */
export default function GenesisRedirect() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect to gateway (start of Genesis flow)
    router.replace('/');
  }, [router]);
  
  return (
    <div className="fixed inset-0 bg-void flex items-center justify-center">
      <p className="text-primary text-lg animate-pulse">
        Redirecting to Genesis...
      </p>
    </div>
  );
}
