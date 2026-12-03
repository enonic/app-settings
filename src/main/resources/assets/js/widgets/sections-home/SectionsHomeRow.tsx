import { ChevronRight } from 'lucide-react';

import { MaskIcon } from '../../shared/ui';

export type SectionsHomeRowProps = {
  sectionKey: string;
  title: string;
  description?: string;
  iconUrl: string;
  href: string;
  highlighted?: boolean;
  onHighlight?: (source: 'pointer' | 'focus', key: string | undefined) => void;
  'data-component'?: string;
};

const SECTIONS_HOME_ROW_NAME = 'SectionsHomeRow';

/** One section on the home page. Its texts arrive localized, so the row resolves no phrase. */
export function SectionsHomeRow({
  sectionKey,
  title,
  description,
  iconUrl,
  href,
  highlighted = false,
  onHighlight,
  'data-component': componentName = SECTIONS_HOME_ROW_NAME,
}: SectionsHomeRowProps) {
  // A plain anchor, as the rail's items are: the href may carry a remembered sub-path.
  return (
    <a
      data-component={componentName}
      data-section={sectionKey}
      data-highlighted={highlighted || undefined}
      href={href}
      onPointerEnter={() => onHighlight?.('pointer', sectionKey)}
      onPointerLeave={() => onHighlight?.('pointer', undefined)}
      onFocus={() => onHighlight?.('focus', sectionKey)}
      onBlur={() => onHighlight?.('focus', undefined)}
      className="border-bdr-soft hover:bg-surface-neutral-hover data-highlighted:bg-surface-neutral-hover focus-visible:ring-ring flex items-center gap-5 border-b px-2 py-4 transition-colors outline-none focus-visible:ring-2"
    >
      <MaskIcon url={iconUrl} className="size-8 shrink-0" />

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-semibold">{title}</span>
        {description && <span className="text-subtle text-sm">{description}</span>}
      </span>

      <ChevronRight className="size-5 shrink-0" strokeWidth={1.5} aria-hidden />
    </a>
  );
}

SectionsHomeRow.displayName = SECTIONS_HOME_ROW_NAME;
