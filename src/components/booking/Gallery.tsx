import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { useT } from '../../i18n';
import Modal from '../ui/Modal';
import SmartImage from '../ui/SmartImage';

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const { t } = useT();
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const many = images.length > 1;
  const move = (step: number) => setIndex((i) => (i + step + images.length) % images.length);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many) return;
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  };

  const arrows = many && (
    <>
      <button type="button" aria-label={t('common.prev')} onClick={() => move(-1)}
        className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-card hover:bg-white">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" aria-label={t('common.next')} onClick={() => move(1)}
        className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-card hover:bg-white">
        <ChevronRight className="h-5 w-5" />
      </button>
    </>
  );

  return (
    <div onKeyDown={onKeyDown}>
      <div className="relative">
        <button type="button" aria-label={t('book.openGallery')} onClick={() => setZoomed(true)} className="block w-full rounded-2xl">
          <SmartImage src={images[index]} alt={name} width={800} loading="eager" className="aspect-[16/10] w-full rounded-2xl object-cover sm:aspect-[2/1]" />
          <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-ink/75 text-white"><Expand className="h-4 w-4" aria-hidden /></span>
        </button>
        {arrows}
      </div>
      {many && (
        <div className="mt-3 flex gap-2">
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={t('book.photoN', { n: i + 1 })} aria-current={i === index} onClick={() => setIndex(i)}
              className={`overflow-hidden rounded-lg border-2 ${i === index ? 'border-brand-700' : 'border-transparent'}`}>
              <SmartImage src={src} alt="" width={90} className="h-14 w-20 object-cover" />
            </button>
          ))}
        </div>
      )}
      {zoomed && (
        <Modal title={name} onClose={() => setZoomed(false)} className="max-w-5xl">
          <div className="relative" onKeyDown={onKeyDown}>
            <SmartImage src={images[index]} alt={`${name}, ${t('book.photoN', { n: index + 1 })}`} width={1000} className="max-h-[70dvh] w-full rounded-xl object-contain" />
            {arrows}
          </div>
          {many && <p className="mt-3 text-center text-sm tabular-nums">{index + 1} / {images.length}</p>}
        </Modal>
      )}
    </div>
  );
}
