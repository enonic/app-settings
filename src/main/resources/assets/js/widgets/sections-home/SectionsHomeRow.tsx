import { ChevronRight } from 'lucide-react';

import { MaskIcon } from '../../shared/ui';

export type SectionsHomeRowProps = {
  sectionKey: string;
  title: string;
  description?: string;
  iconUrl: string;
  href: string;
  'data-component'?: string;
};

const SECTIONS_HOME_ROW_NAME = 'SectionsHomeRow';

// ? The ring is inset: the list scrolls, and a ring drawn outside the row is clipped at its edges.
const ROW_CLASS =
  'border-bdr-soft hover:bg-surface-neutral-hover focus-visible:ring-ring flex min-h-20 ' +
  'items-center gap-5 border-b px-2 py-4 outline-none transition-colors focus-visible:ring-2 ' +
  'focus-visible:ring-inset';

/** One section on the home page. Its texts arrive localized, so the row resolves no phrase. */
export function SectionsHomeRow({
  sectionKey,
  title,
  description,
  iconUrl,
  href,
  'data-component': componentName = SECTIONS_HOME_ROW_NAME,
}: SectionsHomeRowProps) {
  // A plain anchor, as the rail's items are: the href may carry a remembered sub-path.
  return (
    <a data-component={componentName} data-section={sectionKey} href={href} className={ROW_CLASS}>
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
