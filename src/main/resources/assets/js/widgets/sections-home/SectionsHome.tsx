import { cn } from '@enonic/ui';
import { useEffect, useRef } from 'preact/hooks';
import type { ReactNode } from 'react';

import { moveGridFocus } from '../../shared/ui';
import { SectionsHomeRow } from './SectionsHomeRow';

/** One discovered section, as the home page lists it. */
export type SectionsHomeItem = {
  key: string;
  title: string;
  description?: string;
  iconUrl: string;
  href: string;
};

export type SectionsHomeProps = {
  sections: readonly SectionsHomeItem[];
  /** Shown in place of the list while it has nothing in it: why there is no section. */
  placeholder?: ReactNode;
  /** The section pointed at or focused elsewhere, the rail included; drawn as hovered. */
  highlightedKey?: string;
  /** Pointer and focus report apart, so that leaving with one does not clear the other. */
  onHighlight?: (source: 'pointer' | 'focus', key: string | undefined) => void;
  'data-component'?: string;
};

const SECTIONS_HOME_NAME = 'SectionsHome';

// ? One column of the two-column grid, centred: (280 - the gap of 10) / 2, so a lone row keeps its width.
const SINGLE_ROW_CLASS = 'max-w-135';

export function SectionsHome({
  sections,
  placeholder,
  highlightedKey,
  onHighlight,
  'data-component': componentName = SECTIONS_HOME_NAME,
}: SectionsHomeProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // ? Navigating away unmounts the page under the pointer, so no `pointerleave` would clear it.
  useEffect(
    () => () => {
      onHighlight?.('pointer', undefined);
      onHighlight?.('focus', undefined);
    },
    [onHighlight],
  );

  const handleKeyDown = (event: KeyboardEvent): void => {
    const list = listRef.current;
    if (list == null) {
      return;
    }

    const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
    moveGridFocus(event, Array.from(list.querySelectorAll<HTMLElement>('a')), columns);
  };

  return (
    <div
      data-component={componentName}
      className="bg-surface-neutral flex min-h-0 flex-1 flex-col overflow-y-auto p-5"
    >
      {sections.length === 0 && placeholder != null ? (
        placeholder
      ) : (
        <ul
          ref={listRef}
          onKeyDown={handleKeyDown}
          className={cn(
            'mx-auto grid w-full grid-cols-1 gap-x-10',
            sections.length > 1 ? 'max-w-280 lg:grid-cols-2' : SINGLE_ROW_CLASS,
          )}
        >
          {sections.map(({ key, title, description, iconUrl, href }) => (
            <li key={key}>
              <SectionsHomeRow
                sectionKey={key}
                title={title}
                description={description}
                iconUrl={iconUrl}
                href={href}
                highlighted={key === highlightedKey}
                onHighlight={onHighlight}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

SectionsHome.displayName = SECTIONS_HOME_NAME;
