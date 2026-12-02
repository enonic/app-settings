export type SectionsHomeProps = {
  'data-component'?: string;
};

const SECTIONS_HOME_NAME = 'SectionsHome';

// TODO: [#247] Replace the placeholder with the list of the sections.
export function SectionsHome({
  'data-component': componentName = SECTIONS_HOME_NAME,
}: SectionsHomeProps) {
  return (
    <div data-component={componentName} className="flex flex-1 items-center justify-center">
      Hello world
    </div>
  );
}

SectionsHome.displayName = SECTIONS_HOME_NAME;
