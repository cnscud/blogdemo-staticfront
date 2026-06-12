"use client";

import { useCallback, useState } from 'react';

export type AdminNotice = {
  tone: 'success' | 'error';
  message: string;
} | null;

export function useAdminNotice() {
  const [notice, setNotice] = useState<AdminNotice>(null);

  const showSuccess = useCallback((message: string) => {
    setNotice({ tone: 'success', message });
  }, []);

  const showError = useCallback((message: string) => {
    setNotice({ tone: 'error', message });
  }, []);

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  return { notice, showSuccess, showError, clearNotice };
}
