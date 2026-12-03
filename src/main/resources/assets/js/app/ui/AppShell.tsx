import { NotificationList } from '@enonic/ui-kit';
import { useCallback, useState } from 'preact/hooks';

import {
  useSectionExtensions,
  type SectionExtension,
  type SectionExtensionsState,
} from '../../entities/extension';
import { isSystemAdmin } from '../../shared/config';
import { notifications } from '../../shared/notifications';
import { SectionRail, type SectionRailItem } from '../../widgets/section-rail/SectionRail';
import { SectionsEmpty } from '../../widgets/sections-empty/SectionsEmpty';
import { SectionsHome, type SectionsHomeItem } from '../../widgets/sections-home/SectionsHome';
import { sectionPath } from '../model/section-path';
import { lastSubPath, rememberSubPath } from '../model/section-paths';
import { useActiveSection } from '../model/useActiveSection';
import { useSectionRedirect } from '../model/useSectionRedirect';
import { AppBar } from './AppBar';
import { SectionMounts } from './SectionMounts';

const APP_SHELL_NAME = 'AppShell';

// The selector, combobox and tooltip are `z-50` and portal to the body, so they win at an equal
// z-index. Hence 60 rather than the 50 that would clear dialogs and menus.
const NOTIFICATIONS_POSITION =
  'pointer-events-none fixed right-0 bottom-0 z-60 w-full px-2 pb-2 ' +
  'sm:right-9 sm:bottom-6 sm:max-w-115 sm:p-0 ' +
  'md:right-11.5 md:bottom-7.5 lg:right-15 lg:bottom-10 2xl:right-23 2xl:bottom-15';

export function AppShell() {
  useSectionRedirect();

  const discovery = useSectionExtensions();
  const { items } = discovery;
  const { slug, section: active, subPath } = useActiveSection();

  const [highlight, setHighlight] = useState<Highlight>({});

  // ? Stable: the home page clears the highlight in an effect cleanup keyed on it.
  const handleHighlight = useCallback((source: keyof Highlight, key: string | undefined) => {
    setHighlight((current) => ({ ...current, [source]: key }));
  }, []);

  const empty = emptyReason(discovery);
  const home = slug === '';
  const highlightedKey = home ? (highlight.pointer ?? highlight.focus) : undefined;
  const emptyState = empty ? <SectionsEmpty reason={empty} hint={!isSystemAdmin()} /> : undefined;

  // Recorded during render, like the visited set: the rail is built from it in this same pass.
  if (active != null) {
    rememberSubPath(active.slug, subPath);
  }

  const railSections = items.map((section) => toRailItem(section, active?.key, highlightedKey));
  const homeSections = home ? items.map(toHomeItem) : [];

  return (
    <div
      data-component={APP_SHELL_NAME}
      className="bg-surface-primary text-main flex h-full overflow-hidden"
    >
      <SectionRail
        sections={railSections}
        homeHref="#/"
        homeActive={home}
        onHighlight={home ? handleHighlight : undefined}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppBar />

        {/* Not an `Outlet`: the sections outlive the route that reveals them. */}
        <main className="flex min-h-0 flex-1 flex-col">
          {home && (
            <SectionsHome
              sections={homeSections}
              placeholder={emptyState}
              highlightedKey={highlightedKey}
              onHighlight={handleHighlight}
            />
          )}
          {!home && emptyState}
          <SectionMounts />
        </main>
      </div>

      <NotificationList notifications={notifications} className={NOTIFICATIONS_POSITION} />
    </div>
  );
}

AppShell.displayName = APP_SHELL_NAME;

//
// * Internal
//

type Highlight = {
  pointer?: string;
  focus?: string;
};

function emptyReason({ status, items }: SectionExtensionsState): 'none' | 'failed' | undefined {
  if (status === 'error') {
    return 'failed';
  }

  return status === 'ready' && items.length === 0 ? 'none' : undefined;
}

// Clicking the section you are in resets it; coming back to one restores where you left it.
function sectionHref({ slug }: SectionExtension, active: boolean): string {
  return `#${sectionPath(slug, active ? '' : lastSubPath(slug))}`;
}

function toRailItem(
  section: SectionExtension,
  activeKey: string | undefined,
  highlightedKey: string | undefined,
): SectionRailItem {
  const active = section.key === activeKey;

  return {
    key: section.key,
    title: section.title,
    iconUrl: section.iconUrl,
    active,
    highlighted: section.key === highlightedKey,
    href: sectionHref(section, active),
  };
}

function toHomeItem(section: SectionExtension): SectionsHomeItem {
  return {
    key: section.key,
    title: section.title,
    description: section.description,
    iconUrl: section.iconUrl,
    href: sectionHref(section, false),
  };
}
