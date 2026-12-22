import type { ReactNode } from 'react';

export interface WizardAction {
  label: string;
  disabled?: boolean;
  onPress(): void;
}

export function WizardLayout({ header, children, actions, step, wide }: {
  header: ReactNode;
  children: ReactNode;
  actions: ReactNode;
  step: string;
  wide?: boolean;
}) {
  const width = wide ? 'max-w-5xl' : 'max-w-2xl';
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <header className={`mx-auto w-full shrink-0 px-4 pt-4 pb-2 ${width}`}>{header}</header>
      <div key={step} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-label="Step options">
        <div className={`mx-auto flex w-full flex-col gap-6 px-4 py-4 ${width}`}>{children}</div>
      </div>
      <div role="group" aria-label="Step actions" className="shrink-0 border-t border-theme-border bg-theme-bg-primary shadow-lg">
        <div className={`mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${width}`}>
          {actions}
        </div>
      </div>
    </div>
  );
}
