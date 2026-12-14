import type { ApiUrlParams, Csp } from '@enonic-types/lib-portal';
import { vi } from 'vite-plus/test';

export const apiUrl = vi.fn<(params: ApiUrlParams) => string>();
export const csp = vi.fn<() => Csp>();

// The real one is a frozen const object of source keywords; the values are what lands in the header.
export const CspSource = {
  SELF: "'self'",
  NONE: "'none'",
  UNSAFE_INLINE: "'unsafe-inline'",
  DATA: 'data:',
} as const;
