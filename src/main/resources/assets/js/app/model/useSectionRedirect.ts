import { useEffect } from 'preact/hooks';

import { useSectionExtensions } from '../../entities/extension';
import { router } from './router';
import { useActiveSection } from './useActiveSection';

/**
 * Sends a path no section answers to back to the home page; `/` is that page and stays. A deep link
 * can only be judged once discovery has landed, so this waits for it rather than redirecting.
 * Silently: such a path only comes from a stale link, and where the user lands says where they are.
 */
export function useSectionRedirect(): void {
  const { status, items } = useSectionExtensions();
  const { slug } = useActiveSection();

  useEffect(() => {
    if (status !== 'ready' || slug === '') {
      return;
    }
    if (items.some((section) => section.slug === slug)) {
      return;
    }

    router.history.replace('/');
  }, [status, items, slug]);
}
