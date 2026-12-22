import { useEffect, useMemo, useRef, useState } from 'react';
import { HAIRSTYLE_CATALOG, type FaceSpec, type FormaHead } from '@sudobility/characterbuilder_types';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@sudobility/components';
import type { WizardAction } from '../WizardLayout';
import { faceSpecToForma, type HeadValues } from '@sudobility/characterbuilder_lib';

type ControlKey = keyof HeadValues;
type Control = { key: ControlKey; value: number; range: [number, number, number]; group: string };
type HeadRenderer = {
  update(settings: FormaHead): Promise<boolean>;
  camera(yaw: number, pitch: number, zoom: number): void;
  capture(): string;
  dispose(): void;
};
type RendererModule = {
  controls: Control[];
  getDefaults(): { flags: Record<keyof NonNullable<FormaHead['flags']>, boolean> };
  grooms: HeadValues[];
  createHead(canvas: HTMLCanvasElement): Promise<HeadRenderer>;
};

declare global {
  interface Window {
    characterBuilderFormaRenderers?: Map<string, RendererModule>;
  }
}

const pendingRenderers = new Map<string, Promise<RendererModule>>();

function loadRenderer(path: string): Promise<RendererModule> {
  const url = new URL(path, document.baseURI).href;
  const ready = window.characterBuilderFormaRenderers?.get(url);
  if (ready) return Promise.resolve(ready);
  const pending = pendingRenderers.get(url);
  if (pending) return pending;

  const script = document.createElement('script');
  script.type = 'module';
  script.src = url;
  const loading = new Promise<RendererModule>((resolve, reject) => {
    const finish = (renderer?: RendererModule) => {
      pendingRenderers.delete(url);
      script.remove();
      if (renderer) resolve(renderer);
      else reject(new Error('Could not load the Forma 3D renderer.'));
    };
    script.onload = () => finish(window.characterBuilderFormaRenderers?.get(url));
    script.onerror = () => finish();
  });
  pendingRenderers.set(url, loading);
  document.head.append(script);
  return loading;
}

function SettingSelect({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
  onChange(value: string): void;
}) {
  return <label className="flex flex-col gap-1 text-sm">{label}
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map(([key, text]) => <SelectItem value={key} key={key}>{text}</SelectItem>)}
      </SelectContent>
    </Select>
  </label>;
}

const viewOptions = [
  ['surface', 'Surface'], ['muscles', 'Muscles'], ['bone', 'Bone'],
  ['section', 'Section'], ['displacement', 'Displacement'],
] as const;
const presetLabels = [
  'Natural part', 'Choppy short', 'Dropped fringe', 'Neat side comb',
  'Voluminous side part', 'Loose short', 'Buzz cut', 'Ear-length bob',
  'Shoulder-length hair', 'High ponytail', 'French waves', 'Low ponytail',
  'Pomade side part', 'Slicked back', 'Raised quiff', 'Airy short curls',
  'Large layered waves', 'Ponytail with wispy bangs', 'Flipped lob',
];
const flagLabels: Record<string, string> = {
  combMirror: 'Mirror combing', live: 'Idle motion', hair: 'Show hair',
  specs: 'Show glasses', symmetry: 'Symmetry guide', lockFront: 'Lock front view',
  clay: 'Clay material', pads: 'Show soft tissue pads', sectionPads: 'Pads in section',
  trace: 'Show guides', follow: 'Follow head', normal: 'Normal map',
};
const label = (key: string) => key.replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/\bK(\d)/g, 'point $1').replace(/^./, (c) => c.toUpperCase());
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

export function HeadBuilder({ spec, onChange, onApprove, assetBase = '/', autoBuild = false, onActionChange }: {
  spec: FaceSpec;
  onChange: (settings: FormaHead | undefined) => void;
  onApprove: (reference: string) => void;
  assetBase?: string;
  autoBuild?: boolean;
  onActionChange: (action: WizardAction | undefined) => void;
}) {
  const [attempt, setAttempt] = useState(autoBuild ? 1 : 0);
  const [runtime, setRuntime] = useState<RendererModule>();
  const [error, setError] = useState<string>();
  const [rendered, setRendered] = useState<FormaHead>();
  const ready = rendered !== undefined;
  const [query, setQuery] = useState('');
  const [controlGroup, setControlGroup] = useState('Shape');
  const [orientation, setOrientation] = useState({ yaw: 0, pitch: 0, zoom: 1 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const head = useRef<HeadRenderer | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const overrides = spec.head3d;
  const configured = useMemo(() => runtime ? faceSpecToForma(spec, runtime.grooms) : undefined, [runtime, spec]);
  const style = HAIRSTYLE_CATALOG.find(({ id }) => id === spec.hairStyle);
  const update = (patch: Partial<FormaHead>) => onChange({ version: '7.8.0', values: {}, ...overrides, ...patch });

  useEffect(() => {
    if (!attempt || !canvas.current) return;
    let cancelled = false;
    let instance: HeadRenderer | undefined;
    const surface = canvas.current;
    const url = `${assetBase}forma/renderer.js`;
    void loadRenderer(url).then(async (module) => {
      if (cancelled) return;
      instance = await module.createHead(surface);
      if (cancelled) { instance.dispose(); return; }
      head.current = instance;
      setRuntime(module);
    }).catch((cause: unknown) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not start the 3D viewer');
    });
    return () => {
      cancelled = true;
      head.current = null;
      instance?.dispose();
    };
  }, [attempt, assetBase]);

  useEffect(() => {
    const instance = head.current;
    if (!instance || !configured) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void instance.update(configured).then((updated) => {
        if (!cancelled && updated) { setRendered(configured); setError(undefined); }
      }).catch((cause: unknown) => {
        if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not update the head');
      });
    }, 75);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [configured, attempt]);

  useEffect(() => {
    head.current?.camera(orientation.yaw, orientation.pitch, orientation.zoom);
  }, [orientation, ready]);

  const tryBuild = () => {
    setError(undefined);
    setRendered(undefined);
    setRuntime(undefined);
    setAttempt((value) => value + 1);
  };
  const turn = (dy: number, dp = 0) => setOrientation((camera) => ({
    ...camera, yaw: (camera.yaw + dy + 540) % 360 - 180, pitch: clamp(camera.pitch + dp, -65, 65),
  }));
  const zoom = (amount: number) => setOrientation((camera) => ({ ...camera, zoom: clamp(camera.zoom + amount, 0.72, 1.85) }));
  const search = query.trim().toLowerCase();
  const controls = runtime?.controls.filter(({ key, group }) =>
    search ? `${key} ${label(key)} ${group}`.toLowerCase().includes(search) : group === controlGroup
  );
  const changeValue = (key: ControlKey, value: number | undefined) => {
    const values = { ...overrides?.values };
    if (value === undefined) delete values[key];
    else values[key] = value;
    update({ values });
  };
  const approve = () => {
    try {
      const reference = head.current?.capture();
      if (reference) onApprove(reference);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not capture the 3D head');
    }
  };

  const actionLabel = error ? 'Retry 3D viewer' : ready ? 'Use this head' : attempt ? 'Loading Forma 3D…' : 'Build 3D head';
  const actionDisabled = !error && (ready ? rendered !== configured : Boolean(attempt));
  const action = useRef(tryBuild);
  useEffect(() => { action.current = ready && !error ? approve : tryBuild; });
  useEffect(() => {
    onActionChange({ label: actionLabel, disabled: actionDisabled, onPress: () => action.current() });
    return () => onActionChange(undefined);
  }, [actionLabel, actionDisabled, onActionChange]);

  return (
    <section className="overflow-hidden rounded-xl border border-theme-border bg-theme-bg-primary">
      <header className="border-b border-theme-border p-4 sm:p-5">
        <h3 className="text-lg font-semibold">Build 3D head</h3>
        <p className="text-sm text-theme-text-secondary">Review the shape from several angles before generating the portrait.</p>
      </header>
      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,1fr)]">
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-lg bg-stone-200"
            style={configured?.background !== undefined ? { backgroundColor: ['#d7dfe8', '#f4f4f4', '#3c4555', '#ddd4c9'][configured.background] } : undefined}>
            <canvas key={attempt} ref={canvas} tabIndex={ready ? 0 : -1} aria-label="Interactive 3D head"
              className="block h-[clamp(20rem,54vh,38rem)] w-full touch-none cursor-grab outline-blue-500 active:cursor-grabbing"
              onPointerDown={(event) => {
                if (!ready) return;
                pointer.current = { x: event.clientX, y: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (!pointer.current) return;
                turn((event.clientX - pointer.current.x) * 0.6, (event.clientY - pointer.current.y) * 0.5);
                pointer.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerUp={() => { pointer.current = null; }}
              onLostPointerCapture={() => { pointer.current = null; }}
              onKeyDown={(event) => {
                const steps = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
                const delta = steps[event.key as keyof typeof steps];
                if (delta) { event.preventDefault(); turn(...(delta as [number, number])); }
              }}
            />
            {!ready && <div className="absolute inset-0 grid place-content-center px-6 text-center text-stone-800">
              {Boolean(attempt) && !error && <p role="status">Loading Forma 3D…</p>}
            </div>}
          </div>
          {ready && <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Camera controls">
            <Button variant="ghost" onClick={() => turn(-30)} aria-label="Rotate left">↶</Button>
            <Button variant="ghost" onClick={() => setOrientation({ yaw: 0, pitch: 0, zoom: 1 })}>Front</Button>
            <Button variant="ghost" onClick={() => turn(30)} aria-label="Rotate right">↷</Button>
            <Button variant="ghost" onClick={() => zoom(-0.15)} aria-label="Zoom out">−</Button>
            <Button variant="ghost" onClick={() => zoom(0.15)} aria-label="Zoom in">+</Button>
          </div>}
          {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
          {style && !('formaPreset' in style) && style.id !== 'bald' && overrides?.groom === undefined &&
            <p className="mt-2 text-sm text-theme-text-secondary">The portrait will use {style.label.toLowerCase()}. Forma has no matching 3D groom.</p>}
        </div>
        {ready && runtime && configured && <div className="flex min-w-0 flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <SettingSelect label="View" value={configured.view ?? 'surface'} options={viewOptions}
              onChange={(value) => update({ view: value as FormaHead['view'] })} />
            <SettingSelect label="3D groom" value={overrides?.groom?.toString() ?? 'from-hairstyle'}
              options={[[ 'from-hairstyle', 'From hairstyle' ], ...presetLabels.map((name, i) => [String(i), name] as const)]}
              onChange={(value) => {
                const groom = value === 'from-hairstyle' ? undefined : Number(value);
                const { hair: _hair, ...flags } = overrides?.flags ?? {};
                update({ groom, flags });
              }} />
            <label className="flex flex-col gap-1 text-sm">Hair color
              <input type="color" value={configured.hairColor ?? '#201916'}
                onChange={(event) => update({ hairColor: event.target.value })} />
            </label>
            <SettingSelect label="Shirt color" value={String(configured.shirtColor ?? 0)}
              options={['Pearl', 'Navy', 'Slate', 'Black'].map((name, i) => [String(i), name])}
              onChange={(value) => update({ shirtColor: Number(value) })} />
            <SettingSelect label="Background" value={String(configured.background ?? 0)}
              options={['Cool gray', 'White', 'Charcoal', 'Warm gray'].map((name, i) => [String(i), name])}
              onChange={(value) => update({ background: Number(value) })} />
          </div>
          <details className="rounded border border-theme-border p-3">
            <summary className="cursor-pointer text-sm font-medium">Skin tint</summary>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['Red', 'Green', 'Blue'] as const).map((channel, index) => (
                <label key={channel} className="text-sm">{channel}
                  <input type="range" min={0.22} max={1.28} step={0.01} className="w-full accent-blue-600"
                    value={configured.skinTint?.[index] ?? 1} onChange={(event) => {
                      const skinTint: [number, number, number] = [...(configured.skinTint ?? [1, 1, 1])];
                      skinTint[index] = Number(event.target.value);
                      update({ skinTint });
                    }} />
                </label>
              ))}
            </div>
          </details>
          <details className="rounded border border-theme-border p-3">
            <summary className="cursor-pointer text-sm font-medium">Display and motion options</summary>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {Object.entries(runtime.getDefaults().flags).map(([key, initial]) => {
                const flag = key as keyof NonNullable<FormaHead['flags']>;
                return <label key={flag} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={configured.flags?.[flag] ?? initial}
                    onChange={(event) => update({ flags: { ...overrides?.flags, [flag]: event.target.checked } })} />
                  {flagLabels[key]}
                </label>;
              })}
            </div>
          </details>
          <input type="search" aria-label="Search 3D controls" placeholder="Search 3D controls"
            value={query} onChange={(event) => setQuery(event.target.value)}
            className="rounded border border-theme-border bg-theme-bg-primary px-3 py-2 text-sm" />
          <div className="flex flex-wrap gap-1" role="group" aria-label="3D control categories">
            {[...new Set(runtime.controls.map(({ group }) => group))].map((group) =>
              <button key={group} type="button" aria-pressed={!search && controlGroup === group}
                className={`rounded-full border px-2 py-1 text-xs ${!search && group === controlGroup
                  ? 'border-blue-600 bg-blue-600 text-white' : 'border-theme-border'}`}
                onClick={() => { setQuery(''); setControlGroup(group); }}>{group}</button>)}
          </div>
          <div className="space-y-3 rounded border border-theme-border p-3">
            {controls?.map(({ key, range: [min, max, step], value }) => {
              const current = configured.values[key] ?? value;
              return <label key={key} className="block text-sm">
                <span className="flex justify-between gap-1">
                  <span>{label(key)}</span>
                  <span className="tabular-nums">{Number(current.toFixed(3))}</span>
                </span>
                <input type="range" min={min} max={max} step={step} value={current}
                  aria-label={label(key)} className="w-full accent-blue-600"
                  onChange={(event) => changeValue(key, Number(event.target.value))} />
                {overrides?.values[key] !== undefined &&
                  <button type="button" className="text-xs underline" onClick={() => changeValue(key, undefined)}>Reset</button>}
              </label>;
            })}
            {controls?.length === 0 && <p className="text-sm">No 3D controls match.</p>}
          </div>
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" disabled={!overrides} onClick={() => onChange(undefined)}>Reset 3D edits</Button>
            <a className="text-xs underline" href={`${assetBase}forma/credits.md`} target="_blank" rel="noreferrer">Forma credits</a>
          </div>
        </div>}
      </div>
    </section>
  );
}
