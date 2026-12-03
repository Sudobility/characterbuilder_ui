import { useEffect, useRef, useState } from 'react';
import { FadeInImage } from '@sudobility/components';
import { Spinner } from '../ui';

/** Pre-localized labels for the tile's affordances. */
export interface ImageTileLabels {
  /** aria-label when the tile is a selected, selectable option. */
  selected: string;
  /** aria-label when the tile is a selectable option (not selected). */
  select: string;
  /** aria-label when the tile opens a viewer on click. */
  view: string;
  /** aria-label / title for the download button. */
  download: string;
  /** Shown when the image bytes could not be loaded. */
  unavailable: string;
}

/**
 * Presentational image tile. Measures its own box and asks the caller to supply
 * the (downscaled) image via `loadThumbnail`; it owns the object-URL lifecycle
 * and the render, but no network. The app passes a `loadThumbnail` that fetches
 * through the client and a themed `onDownload`. Downscaling itself lives in
 * `characterbuilder_lib` (`prepareThumbnail`).
 */
export function ImageTile({
  imageId,
  loadThumbnail,
  alt,
  label,
  selected,
  onSelect,
  onClick,
  onDownload,
  downloading,
  labels,
}: {
  /** Identity of the image shown — used only as the fetch/effect key, never to fetch. */
  imageId: string;
  /** Returns an object URL for the tile at the measured size; the tile revokes it. */
  loadThumbnail: (width: number, height: number, dpr: number) => Promise<string>;
  alt: string;
  /** Optional caption shown at the bottom (e.g. a sheet view/direction role). */
  label?: string;
  /** When selection is enabled, whether this tile is the chosen one. */
  selected?: boolean;
  /** When provided, the tile becomes selectable (click picks it). */
  onSelect?: () => void;
  /** When provided (and not selectable), clicking the tile activates it (e.g. opens a lightbox). */
  onClick?: () => void;
  /** When provided, a download button is shown; the app wires it to the client. */
  onDownload?: () => void;
  downloading?: boolean;
  labels: ImageTileLabels;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState({ width: 0, height: 0 });
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  // Keep the latest loader without making it an effect dependency (the app may
  // pass a fresh closure each render).
  const loadRef = useRef(loadThumbnail);
  loadRef.current = loadThumbnail;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      const width = Math.ceil(rect.width);
      const height = Math.ceil(rect.height);
      if (width > 0 && height > 0) {
        setTileSize((previous) =>
          width > previous.width || height > previous.height
            ? { width: Math.max(width, previous.width), height: Math.max(height, previous.height) }
            : previous
        );
      }
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (!tileSize.width || !tileSize.height) return;
    let revoked = false;
    let objectUrl: string | null = null;
    setUrl(null);
    setError(false);
    loadRef
      .current(tileSize.width, tileSize.height, window.devicePixelRatio || 1)
      .then((prepared) => {
        if (revoked) {
          URL.revokeObjectURL(prepared);
          return;
        }
        objectUrl = prepared;
        setUrl(prepared);
      })
      .catch(() => {
        if (!revoked) setError(true);
      });

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId, tileSize.width, tileSize.height]);

  const activate = onSelect ?? onClick;
  const clickable = Boolean(activate);

  return (
    <div
      ref={containerRef}
      className={`group relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-theme-bg-secondary ${
        selected ? 'ring-2 ring-theme-accent-primary ring-offset-2 ring-offset-theme-bg-primary' : ''
      }`}
    >
      {url ? (
        <>
          {clickable ? (
            <button
              type="button"
              onClick={activate}
              aria-pressed={onSelect ? selected : undefined}
              aria-label={onSelect ? (selected ? labels.selected : labels.select) : labels.view}
              className="absolute inset-0 h-full w-full cursor-pointer"
            >
              <FadeInImage src={url} alt={alt} showSkeleton={false} className="object-cover" />
            </button>
          ) : (
            <FadeInImage src={url} alt={alt} showSkeleton={false} className="object-cover" />
          )}

          {label && (
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white">
              {label}
            </span>
          )}

          {selected && (
            <span
              className="pointer-events-none absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-theme-accent-primary text-white"
              aria-hidden
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3.5 w-3.5">
                <path d="m5 13 4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}

          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              disabled={downloading}
              aria-label={labels.download}
              title={labels.download}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md bg-black/55 text-white opacity-0 transition hover:bg-black/75 focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-60"
            >
              {downloading ? (
                <Spinner size="small" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path d="M12 3v12" />
                  <path d="m7 12 5 5 5-5" />
                  <path d="M5 21h14" />
                </svg>
              )}
            </button>
          )}
        </>
      ) : error ? (
        <span className="text-sm text-theme-text-secondary">{labels.unavailable}</span>
      ) : (
        <Spinner size="default" />
      )}
    </div>
  );
}
