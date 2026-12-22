import { useEffect, useState } from 'react';
import { faceSpecSchema, type FaceSpec, type FormaHead } from '@sudobility/characterbuilder_types';
import { Button } from '@sudobility/components';
import type { WizardAction } from '../WizardLayout';
import { HeadBuilder } from './HeadBuilder';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage(message: string): void };
    runCharacterBuilderHeadAction?: () => void;
    setCharacterBuilderHead?: (serializedSpec: string, useNativeActions?: boolean) => void;
  }
}

function send(message: object) {
  const serialized = JSON.stringify(message);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(serialized);
  else (window as Window & { chrome?: { webview?: { postMessage(value: string): void } } })
    .chrome?.webview?.postMessage(serialized);
}

/** The WebGL editor surface hosted inside the native 3D step. */
export function EmbeddedHeadBuilder({ assetBase }: { assetBase: string }) {
  const [spec, setSpec] = useState<FaceSpec>();
  const [nativeActions, setNativeActions] = useState(false);
  const [action, setAction] = useState<WizardAction>();
  useEffect(() => {
    window.setCharacterBuilderHead = (serialized, useNativeActions = false) => {
      try {
        const result = faceSpecSchema.safeParse(JSON.parse(serialized));
        if (result.success) {
          setNativeActions(useNativeActions);
          setSpec(result.data);
        } else send({ type: 'error', message: 'The head settings could not be loaded.' });
      } catch {
        send({ type: 'error', message: 'The head settings could not be read.' });
      }
    };
    send({ type: 'ready' });
    return () => { delete window.setCharacterBuilderHead; };
  }, []);

  useEffect(() => {
    if (!nativeActions || !action) return;
    window.runCharacterBuilderHeadAction = () => { if (!action.disabled) action.onPress(); };
    send({ type: 'action', label: action.label, disabled: !!action.disabled });
    return () => { delete window.runCharacterBuilderHeadAction; };
  }, [action, nativeActions]);

  const change = (settings: FormaHead | undefined) => {
    setSpec((current) => current && { ...current, head3d: settings });
    send({ type: 'settings', settings: settings ?? null });
  };

  if (!spec) return null;

  const viewer = <HeadBuilder assetBase={assetBase} spec={spec} onChange={change} onActionChange={setAction}
    onApprove={(render) => send({ type: 'approved', render })} autoBuild />;
  if (nativeActions) return viewer;
  // Keep the hosted viewer usable for installed apps that predate the native action bar.
  return (
    <div className="flex h-dvh flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">{viewer}</div>
      {action && <div className="flex shrink-0 justify-end border-t border-theme-border bg-theme-bg-primary p-3">
        <Button variant="primary" onClick={action.onPress} disabled={action.disabled}>{action.label}</Button>
      </div>}
    </div>
  );
}
