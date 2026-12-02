import { cn } from '@enonic/ui';

export type MaskIconProps = {
  /** The image to draw. Only its shape is used; the colour is the text colour around it. */
  url: string;
  className?: string;
};

/**
 * An icon that arrives as an image url rather than as markup, in the foreground colour. Tinted, not
 * inlined: the platform serves the icon as an image, and an svg drawn in `currentColor` resolves
 * that to black inside an `img`.
 */
export function MaskIcon({ url, className }: MaskIconProps) {
  return (
    <span
      className={cn('bg-current', className)}
      style={{
        maskImage: `url("${url}")`,
        maskSize: 'contain',
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
      }}
    />
  );
}
