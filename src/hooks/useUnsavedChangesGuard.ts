'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminFeedback } from '@/providers/AdminFeedbackProvider';

export function useUnsavedChangesGuard(dirty: boolean, message = 'You have unsaved changes. Leave this page?') {
  const router = useRouter();
  const { confirm } = useAdminFeedback();

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const confirmNavigation = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname && link.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      const href = `${link.pathname}${link.search}${link.hash}`;
      void confirm({
        title: 'Leave without saving?',
        message,
        confirmLabel: 'Leave page',
        variant: 'destructive',
      }).then((leave) => {
        if (leave) router.push(href);
      });
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', confirmNavigation, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', confirmNavigation, true);
    };
  }, [confirm, dirty, message, router]);
}
