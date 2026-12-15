import { vi } from 'vite-plus/test';

export const render = vi.fn<(view: unknown, params?: Record<string, unknown>) => string>();
