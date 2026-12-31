import { UI_PLATFORM } from '@sudobility/ui';
import {
  Box,
  FadeInImage,
  Image,
  Pressable,
  Spinner,
  Text,
  cn,
} from '@sudobility/ui/components';
import { Icon, useTexts } from '../host';

const WEB = UI_PLATFORM === 'web';

export interface ImageTileProps {
  /**
   * The image, as a URL the platform's image can show (an object URL on the
   * web, a `data:` or `file:` URI on React Native). `null` while it loads.
   */
  src: string | null;
  /** The image could not be loaded: shows `imageTile.unavailable`. */
  failed?: boolean;
  alt: string;
  /** Caption at the bottom (a sheet view or direction, for example). */
  label?: string;
  /** With `onSelect`: whether this tile is the chosen one. */
  selected?: boolean;
  /** Makes the tile selectable: a press picks it. */
  onSelect?: () => void;
  /** Without `onSelect`: a press opens the image. */
  onClick?: () => void;
  /** Shows a download button. */
  onDownload?: () => void;
  /** The download is running: the button spins and is disabled. */
  downloading?: boolean;
}

/**
 * A 3:4 image tile: the image, a selection ring and check, a caption and a
 * download button. It draws what it is given; the host loads the image (and
 * measures the tile, where it downsizes to fit) and passes `src` / `failed`.
 */
export function ImageTile({
  src,
  failed,
  alt,
  label,
  selected,
  onSelect,
  onClick,
  onDownload,
  downloading,
}: ImageTileProps) {
  const texts = useTexts().imageTile;
  const activate = onSelect ?? onClick;
  // The web fades the thumbnail in; React Native shows it as it arrives.
  const image = !src ? null : WEB ? (
    <FadeInImage
      src={src}
      alt={alt}
      showSkeleton={false}
      className='object-cover'
    />
  ) : (
    <Image
      src={src}
      alt={alt}
      objectFit='cover'
      showLoader={false}
      className='h-full w-full'
    />
  );
  // The scrim under the caption and the download button.
  const scrim = WEB ? 'bg-black/55' : 'bg-black/60';

  return (
    <Box
      className={cn(
        'group relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-muted',
        // A ring outside the tile on the web; React Native has no ring.
        selected &&
          (WEB
            ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
            : 'border-2 border-primary')
      )}
    >
      {image ? (
        <>
          {activate ? (
            <Pressable
              onClick={() => activate()}
              // A selectable tile is a toggle: pressed while it is the
              // chosen one (the selected state on React Native).
              aria-pressed={onSelect ? Boolean(selected) : undefined}
              label={
                onSelect
                  ? selected
                    ? texts.selected
                    : texts.select
                  : texts.view
              }
              testID='image-tile-press'
              className={cn(
                'absolute inset-0 h-full w-full',
                WEB && 'cursor-pointer'
              )}
            >
              {image}
            </Pressable>
          ) : WEB ? (
            image
          ) : (
            <Box className='absolute inset-0 h-full w-full'>{image}</Box>
          )}

          {label ? (
            <Box
              className={cn(
                'pointer-events-none absolute bottom-1.5 left-1.5 rounded px-1.5 py-0.5',
                scrim
              )}
            >
              <Text as='span' className='text-[11px] font-medium text-white'>
                {label}
              </Text>
            </Box>
          ) : null}

          {selected ? (
            <Box className='pointer-events-none absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary'>
              <Icon name='check' className='h-3.5 w-3.5 text-white' />
            </Box>
          ) : null}

          {onDownload ? (
            <Pressable
              onClick={() => onDownload()}
              disabled={downloading}
              label={texts.download}
              title={texts.download}
              testID='image-tile-download'
              className={cn(
                'absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md',
                scrim,
                // Shown on hover or focus on the web, always on touch.
                WEB &&
                  'opacity-0 transition hover:bg-black/75 focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-60'
              )}
            >
              {downloading ? (
                <Spinner size='small' />
              ) : (
                <Icon name='download' className='h-4 w-4 text-white' />
              )}
            </Pressable>
          ) : null}
        </>
      ) : failed ? (
        <Text as='span' className='text-sm text-muted-foreground'>
          {texts.unavailable}
        </Text>
      ) : (
        <Spinner size='default' />
      )}
    </Box>
  );
}
