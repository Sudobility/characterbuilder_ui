import type { ReactNode } from 'react';
import { UI_PLATFORM } from '@sudobility/ui';
import { Box, ScrollArea, cn } from '@sudobility/ui/components';
import { useTexts } from '../host';

const WEB = UI_PLATFORM === 'web';

/** A step's main action, as a step's own component reports it to the wizard's bar. */
export interface WizardAction {
  label: string;
  disabled?: boolean;
  onPress(): void;
}

export interface WizardLayoutProps {
  /** Above the step, fixed. */
  header: ReactNode;
  /** The step's content. */
  children: ReactNode;
  /** The bar under the step, fixed: the step's buttons. */
  actions: ReactNode;
  /** The step's id: a new step starts scrolled to the top. */
  step: string;
  /** A wider column on large web screens. React Native uses its width. */
  wide?: boolean;
  /**
   * `false`: the step fills the space between header and bar and scrolls
   * itself (an embedded viewer). Default `true`.
   */
  scroll?: boolean;
}

/**
 * A wizard page: a fixed header, the scrolling step, and a fixed action bar
 * at the bottom. It fills its parent, which gives it its height (and, on
 * React Native, the safe area).
 */
export function WizardLayout({
  header,
  children,
  actions,
  step,
  wide,
  scroll = true,
}: WizardLayoutProps) {
  const texts = useTexts().wizard;
  // The web centres a column; React Native uses the screen's width, with its
  // own spacing (16 / 12 / 8).
  const column = WEB
    ? `mx-auto w-full ${wide ? 'max-w-5xl' : 'max-w-2xl'}`
    : '';
  const options = cn('flex flex-col p-4', WEB ? 'gap-6' : 'gap-4', column);
  return (
    <Box className='flex h-full min-h-0 w-full flex-1 flex-col'>
      <Box
        as='header'
        className={cn(
          'shrink-0 px-4',
          WEB ? 'pb-2 pt-4' : 'gap-2 pt-3',
          column
        )}
      >
        {header}
      </Box>
      {scroll ? (
        <ScrollArea
          key={step}
          aria-label={texts.stepOptions}
          // React Native: a press on a control while the keyboard is up
          // reaches the control instead of only closing the keyboard.
          keyboardShouldPersistTaps='handled'
          className={cn('min-h-0 flex-1', WEB && 'overscroll-contain')}
        >
          <Box className={options}>{children}</Box>
        </ScrollArea>
      ) : (
        <Box key={step} className={cn('min-h-0 flex-1', options)}>
          {children}
        </Box>
      )}
      <Box
        role='group'
        aria-label={texts.stepActions}
        className={cn(
          'shrink-0 border-t border-border bg-background',
          WEB && 'shadow-lg'
        )}
      >
        <Box
          className={cn(
            'flex flex-row flex-wrap items-center justify-between px-4',
            // The web bar pads for the home indicator itself.
            WEB
              ? 'gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3'
              : 'gap-2 py-3',
            column
          )}
        >
          {actions}
        </Box>
      </Box>
    </Box>
  );
}
