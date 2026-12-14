import type { assetUrl as assetUrlFn } from '@enonic-types/lib-asset';
import { vi } from 'vite-plus/test';

export const assetUrl = vi.fn<typeof assetUrlFn>();
