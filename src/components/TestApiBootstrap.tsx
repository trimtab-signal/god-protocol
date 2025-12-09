'use client';

import { useExposeYjsTestApi } from '@/lib/utils/test-api';

export function TestApiBootstrap() {
  useExposeYjsTestApi();
  return null;
}


