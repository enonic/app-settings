import { cn, Tooltip } from '@enonic/ui';
import { House, Settings } from 'lucide-react';

import { useI18n } from '../../shared/i18n';
import { MaskIcon, moveGridFocus } from '../../shared/ui';

/** One discovered section. The title arrives localized, so the rail resolves no phrase for it. */
export type SectionRailItem = {
  key: string;
  title: string;
  iconUrl: string;
  href: string;
  active: boolean;
  /** Pointed at or focused elsewhere, on the home page; drawn as hovered, never as active. */
  highlighted?: boolean;
};

export type SectionRailProps = {
  sections: readonly SectionRailItem[];
  homeHref: string;
  /** Whether the home page is the one showing. */
  homeActive: boolean;
  /** Pointer and focus report apart, so that leaving with one does not clear the other. */
  onHighlight?: (source: 'pointer' | 'focus', key: string | undefined) => void;
  'data-component'?: string;
};

const SECTION_RAIL_NAME = 'SectionRail';
const SECTION_RAIL_HOME_NAME = 'SectionRailHome';
const SECTION_RAIL_ITEM_NAME = 'SectionRailItem';

const ITEM_CLASS =
  'text-main hover:bg-surface-neutral-hover data-highlighted:bg-surface-neutral-hover ' +
  'data-[status=active]:bg-btn-active ' +
  'data-[status=active]:text-alt focus-visible:ring-ring flex size-10 items-center justify-center ' +
  'rounded-sm outline-none transition-colors focus-visible:ring-2';

export function SectionRail({
  sections,
  homeHref,
  homeActive,
  onHighlight,
  'data-component': componentName = SECTION_RAIL_NAME,
}: SectionRailProps) {
  const railLabel = useI18n('nav.sections');
  const homeLabel = useI18n('nav.home');

  return (
    <nav
      data-component={componentName}
      aria-label={railLabel}
      onKeyDown={(event) =>
        moveGridFocus(event, Array.from(event.currentTarget.querySelectorAll('a')), 1)
      }
      className="bg-surface-neutral border-bdr-soft flex h-full w-15 shrink-0 flex-col items-center gap-10 border-r px-1.75 py-2.5"
    >
      <Settings className="my-1.75 size-8 shrink-0" strokeWidth={1.5} aria-hidden />

      <div className="flex min-h-0 flex-1 flex-col justify-between gap-2">
        <ul className="flex min-h-0 [scrollbar-width:none] flex-col items-center gap-2 overflow-y-auto p-0.5">
          {sections.map(({ key, title, iconUrl, href, active, highlighted = false }) => (
            <li key={key}>
              <Tooltip value={title} side="right" delay={300}>
                {/* A plain anchor: hash history routes it, and a remembered sub-path carries search
                    params, which a splat param cannot. */}
                <a
                  data-component={SECTION_RAIL_ITEM_NAME}
                  data-section={key}
                  href={href}
                  aria-label={title}
                  aria-current={active ? 'page' : undefined}
                  data-status={active ? 'active' : undefined}
                  data-highlighted={highlighted || undefined}
                  onPointerEnter={() => onHighlight?.('pointer', key)}
                  onPointerLeave={() => onHighlight?.('pointer', undefined)}
                  onFocus={() => onHighlight?.('focus', key)}
                  onBlur={() => onHighlight?.('focus', undefined)}
                  className={ITEM_CLASS}
                >
                  <MaskIcon url={iconUrl} className="size-6" />
                </a>
              </Tooltip>
            </li>
          ))}
        </ul>

        <Tooltip value={homeLabel} side="right" delay={300}>
          <a
            data-component={SECTION_RAIL_HOME_NAME}
            href={homeHref}
            aria-label={homeLabel}
            aria-current={homeActive ? 'page' : undefined}
            data-status={homeActive ? 'active' : undefined}
            className={cn(ITEM_CLASS, 'shrink-0')}
          >
            <House className="size-6" strokeWidth={1.5} aria-hidden />
          </a>
        </Tooltip>
      </div>
    </nav>
  );
}

SectionRail.displayName = SECTION_RAIL_NAME;
