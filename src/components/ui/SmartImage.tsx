import { useState, type ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';
import { resized } from '../../data/images';
import { useT } from '../../i18n';

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined;
  alt: string;
  /** Widest size it is displayed at, in CSS pixels */
  width: number;
}

/** Image with 1x/2x sources and a placeholder if the link is missing or broken. */
export default function SmartImage({ src, alt, width, className = '', loading = 'lazy', ...rest }: Props) {
  const { t } = useT();
  const [failed, setFailed] = useState<string | null>(null);

  if (!src || failed === src) {
    return (
      <div role="img" aria-label={alt || t('common.photoMissing')}
        className={`grid place-items-center bg-slate-200 text-slate-500 ${className}`}>
        <ImageOff className="h-7 w-7" aria-hidden />
      </div>
    );
  }
  return (
    <img {...rest} src={resized(src, width)} srcSet={`${resized(src, width)} 1x, ${resized(src, width * 2)} 2x`}
      alt={alt} loading={loading} className={className} onError={() => setFailed(src)} />
  );
}
