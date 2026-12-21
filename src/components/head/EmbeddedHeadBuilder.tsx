import { useEffect, useState } from 'react';
import { faceSpecSchema, type FaceSpec, type FormaHead } from '@sudobility/characterbuilder_types';
import { HeadBuilder } from './HeadBuilder';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage(message: string): void };
    setCharacterBuilderHead?: (serializedSpec: string) => void;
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
  useEffect(() => {
    window.setCharacterBuilderHead = (serialized) => {
      try {
        const result = faceSpecSchema.safeParse(JSON.parse(serialized));
        if (result.success) setSpec(result.data);
        else send({ type: 'error', message: 'The head settings could not be loaded.' });
      } catch {
        send({ type: 'error', message: 'The head settings could not be read.' });
      }
    };
    send({ type: 'ready' });
    return () => { delete window.setCharacterBuilderHead; };
  }, []);

  const change = (settings: FormaHead | undefined) => {
    setSpec((current) => current && { ...current, head3d: settings });
    send({ type: 'settings', settings: settings ?? null });
  };

  return spec ? <HeadBuilder assetBase={assetBase} spec={spec} onChange={change}
    onApprove={(render) => send({ type: 'approved', render })} autoBuild /> : null;
}
