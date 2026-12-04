import { ThemeSwitcher } from '@enonic/ui-kit';

import { useI18n } from '../../shared/i18n';
import { useActiveSection } from '../model/useActiveSection';
import { useDocumentTitle } from '../model/useDocumentTitle';

const APP_BAR_NAME = 'AppBar';

export function AppBar() {
  const { slug, section } = useActiveSection();

  const appName = useI18n('app.displayName');

  const sectionTitle = section?.title ?? '';
  const title = slug === '' ? appName : sectionTitle;

  useDocumentTitle(sectionTitle);

  // ! pr-24 keeps the bar clear of the XP admin widgets, which float over its right end.
  return (
    <header
      data-component={APP_BAR_NAME}
      className="bg-surface-neutral border-bdr-soft flex h-15 shrink-0 items-center border-b py-2 pr-24 pl-5"
    >
      <h1 className="text-lg font-semibold">{title}</h1>

      <ThemeSwitcher className="ml-auto" />
    </header>
  );
}

AppBar.displayName = APP_BAR_NAME;
