import { assetUrl } from '../utils/assetUrl';

const ICON_URL = assetUrl('/assets/logos/social/linkedin.png');
const mask = `url(${ICON_URL}) center / contain no-repeat`;

/**
 * LinkedIn mark from public/assets/logos/social/linkedin.png, painted with
 * currentColor through a CSS mask so it follows text colour, hover and dark mode.
 */
export function LinkedinIcon({ size = 17 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        background: 'currentColor',
        WebkitMask: mask,
        mask,
      }}
    />
  );
}
