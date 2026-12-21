// This entry is bundled with the upstream MIT Forma code by prepare-forma.mjs.
import { Stage } from './src/stage.js';
import { safeShape } from './src/limits.js';
import { Motion } from './src/motion.js';
import { rad, clamp, shapeKeys } from './src/rig.js';
import { colors, defaultControls, defaults, hairKeys, hairStyles, poseKeys, lightKeys, spec } from './src/control.js';

export const controls = Object.keys(defaultControls).map((key) => ({
  key,
  value: defaultControls[key],
  range: spec(key),
  group: key.endsWith('Bias') ? 'Left and right' :
    hairKeys.includes(key) || key.startsWith('comb') ? 'Groom' :
    poseKeys.includes(key) ? 'Pose and expression' :
    lightKeys.includes(key) ? 'Lighting and material' :
    shapeKeys.includes(key) ? 'Shape' : 'Other controls',
}));

export const palette = colors;
export const grooms = hairStyles.map(([, values]) => values);
const getFlags = () => defaults().flags;
export function getDefaults() {
  // Forma's default factory normally reads the user's reduced-motion setting.
  // The approval preview starts with fixed geometry and animation off.
  return { flags: typeof matchMedia === 'function' ? getFlags() : {
    combMirror: false, live: false, hair: true, specs: true, symmetry: true, lockFront: false,
    clay: false, pads: false, sectionPads: true, trace: true, follow: false, normal: false,
  } };
}

const modeFor = { surface: 0, muscles: 1, bone: 2, section: 4, displacement: 5 };
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);

export async function createHead(canvas) {
  const stage = new Stage(canvas);
  const motion = new Motion();
  let disposed = false;
  try {
    await stage.init();
  } catch (error) {
    stage.renderer.dispose();
    stage.renderer.forceContextLoss();
    throw error;
  }
  let values = defaultControls;
  let flags = { ...getFlags(), live: false };
  let frame = 0;
  let configured = false;
  const draw = (time = 0) => stage.draw(motion.evaluate(time, values, null, 0, flags.live));
  const animate = (time) => {
    if (!configured || disposed || !flags.live) return;
    draw(time / 1000);
    frame = requestAnimationFrame(animate);
  };
  const stop = () => cancelAnimationFrame(frame);
  const redraw = () => {
    if (configured && !disposed) draw();
  };
  const observer = new ResizeObserver(() => {
    if (!configured || disposed) return;
    stage.resize();
    redraw();
  });
  observer.observe(canvas);
  let updateId = 0;
  return {
    async update(settings) {
      const id = ++updateId;
      const next = { ...defaultControls };
      for (const [key, attr] of Object.entries(settings.values)) {
        if (!Number.isFinite(attr) || !Object.hasOwn(defaultControls, key)) continue;
        const [lo, hi] = spec(key);
        next[key] = clamp(attr, lo, hi);
      }
      const nextFlags = { ...getFlags(), live: false, specs: false, ...settings.flags };
      if (nextFlags.hair) await stage.useHair(next.cutStyle);
      if (settings.view && ['muscles', 'bone', 'section'].includes(settings.view)) await stage.internals();
      if (disposed || id !== updateId) return false;
      values = next;
      flags = nextFlags;
      Object.assign(stage.options, values, flags);
      stage.mode = modeFor[settings.view] ?? 0;
      stage.u.clay.value = +flags.clay;
      stage.u.photoTint.value.set(...(settings.skinTint ?? [1, 1, 1]));
      if (flags.lockFront) Object.assign(stage.cam, { yaw: 0, pitch: 0 });
      for (const key of ['monochrome', 'gain', 'warmth', 'exposure', 'detail', 'gloss', 'flush'])
        stage.u[key].value = values[key];
      const a = values.lightAngle * rad;
      const b = values.lightHeight * rad;
      stage.u.lightDir.value.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b));
      stage.shirt.material.uniforms.shirtColor.value.set(...rgb(colors.shirtColor[settings.shirtColor ?? 0]));
      stage.hair.mat.uniforms.hairTint.value.set(...rgb(settings.hairColor ?? colors.hairColor[0]));
      stage.bind(safeShape(values));
      stage.resize();
      configured = true;
      stop();
      redraw();
      if (flags.live) frame = requestAnimationFrame(animate);
      return true;
    },
    camera(yaw, pitch, zoom) {
      Object.assign(stage.cam, { yaw: flags.lockFront ? 0 : yaw, pitch: flags.lockFront ? 0 : pitch, zoom });
      if (flags.live) return;
      redraw();
    },
    capture() {
      if (!configured || disposed) throw new Error('Build the head before capturing it');
      const cam = { ...stage.cam };
      const mode = stage.mode;
      const pixelRatio = stage.renderer.getPixelRatio();
      const { width, height } = stage;
      const image = document.createElement('canvas');
      image.width = image.height = 768;
      const context = image.getContext('2d');
      try {
        stage.mode = 0;
        Object.assign(stage.cam, { yaw: 0, pitch: 0, zoom: 1.12, panX: 0, panY: 0 });
        stage.resize(768, 768, 1);
        stage.draw(motion.evaluate(0, values, null, 0, false));
        context.fillStyle = '#e9e6e2';
        context.fillRect(0, 0, 768, 768);
        context.drawImage(canvas, 0, 0);
        return image.toDataURL('image/jpeg', 0.91);
      } finally {
        stage.mode = mode;
        Object.assign(stage.cam, cam);
        stage.resize(width, height, pixelRatio);
        redraw();
      }
    },
    dispose() {
      disposed = true;
      stop();
      observer.disconnect();
      stage.hair.dispose();
      stage.renderer.dispose();
      stage.renderer.forceContextLoss();
    },
  };
}

// The public renderer is loaded by a module script in both Vite dev and production.
if (typeof window !== 'undefined') {
  window.characterBuilderFormaRenderers ??= new Map();
  window.characterBuilderFormaRenderers.set(import.meta.url, {
    controls, getDefaults, grooms, createHead,
  });
}
