'use client';

import type { ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';

/** Hides its children on the holiday offer pages, so the help for Barič never stands next to a sale */
export default function NotOnHolidayPages({ children }: { children: ReactNode }) {
  return usePathname().startsWith('/holidays') ? null : children;
}
