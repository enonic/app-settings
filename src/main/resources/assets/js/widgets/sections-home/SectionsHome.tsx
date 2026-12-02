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
  'data-component'?: string;
};

const SECTIONS_HOME_NAME = 'SectionsHome';

export function SectionsHome({
  sections,
  'data-component': componentName = SECTIONS_HOME_NAME,
}: SectionsHomeProps) {
  return (
    <div
      data-component={componentName}
      className="bg-surface-neutral min-h-0 flex-1 overflow-y-auto p-5"
    >
      <ul className="mx-auto grid max-w-280 grid-cols-1 gap-x-10 lg:grid-cols-2">
        {sections.map(({ key, title, description, iconUrl, href }) => (
          <li key={key}>
            <SectionsHomeRow
              sectionKey={key}
              title={title}
              description={description}
              iconUrl={iconUrl}
              href={href}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

SectionsHome.displayName = SECTIONS_HOME_NAME;
