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
    <ul data-component={componentName} className="flex flex-col px-5">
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
  );
}

SectionsHome.displayName = SECTIONS_HOME_NAME;
