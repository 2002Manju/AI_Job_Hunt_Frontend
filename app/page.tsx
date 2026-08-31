"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const activeUserId = typeof window !== 'undefined' ? localStorage.getItem('active_user_id') : null;

    if (!token || !activeUserId) {
      router.replace('/login');
    } else {
      router.replace('/dashboard');
    }
  }, [router]);

  return null;
}
