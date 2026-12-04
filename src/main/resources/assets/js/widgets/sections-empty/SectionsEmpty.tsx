import { useI18n } from '../../shared/i18n';

export type SectionsEmptyProps = {
  /** Why there is nothing: discovery answered with no section, or it could not be asked. */
  reason: 'none' | 'failed';
  /** The line telling a visitor what an empty rail may be down to. Ignored on a failure. */
  hint?: boolean;
  'data-component'?: string;
};

const SECTIONS_EMPTY_NAME = 'SectionsEmpty';

/** The content area with no section in it — the whole screen the visitor is looking at. */
export function SectionsEmpty({
  reason,
  hint = false,
  'data-component': componentName = SECTIONS_EMPTY_NAME,
}: SectionsEmptyProps) {
  const noneMessage = useI18n('sections.empty');
  const hintMessage = useI18n('sections.empty.hint');
  const failedMessage = useI18n('sections.failed');

  const failed = reason === 'failed';

  return (
    <div
      data-component={componentName}
      role={failed ? 'alert' : 'status'}
      className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center"
    >
      <p className="text-main max-w-120 text-2xl leading-snug font-semibold">
        {failed ? failedMessage : noneMessage}
      </p>

      {!failed && hint && (
        <p className="text-subtle max-w-120 text-lg leading-relaxed">{hintMessage}</p>
      )}
    </div>
  );
}

SectionsEmpty.displayName = SECTIONS_EMPTY_NAME;
