import type { ReactNode } from 'react';
import type { GeneratedImage } from '@sudobility/characterbuilder_types';
import { UI_PLATFORM } from '@sudobility/ui';
import { Box, Text } from '@sudobility/ui/components';

const WEB = UI_PLATFORM === 'web';

/** A generation panel's results: a caption over a grid of the host's tiles. */
export function ResultGrid({
  title,
  images,
  renderResultImage,
  nativeColumns = 3,
}: {
  title: string;
  images: GeneratedImage[];
  renderResultImage: (image: GeneratedImage) => ReactNode;
  /** React Native: tiles in wrapped thirds, or one full-width tile a row. */
  nativeColumns?: 1 | 3;
}) {
  if (images.length === 0) return null;
  return (
    <Box className='flex flex-col gap-2'>
      <Text as='p' size='sm' className='text-muted-foreground'>
        {title}
      </Text>
      {/* CSS grid on the web; React Native has none, so wrapped thirds or a column. */}
      <Box
        className={
          WEB
            ? 'grid grid-cols-2 gap-3 sm:grid-cols-3'
            : nativeColumns === 1
              ? 'flex flex-col gap-3'
              : 'flex flex-row flex-wrap gap-3'
        }
      >
        {images.map(image => (
          <Box
            key={image.id}
            className={WEB || nativeColumns === 1 ? '' : 'w-[31%]'}
          >
            {renderResultImage(image)}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** A labelled form field: the label over its control. */
export function Field({
  className = 'flex flex-col gap-1',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <Box className={className}>{children}</Box>;
}
