import { render } from 'preact';
import './styles.css';
import { App } from './ui/App.jsx';
import { state, set } from './story/store.js';
import { createWorld, webglAvailable } from './world/index.js';
import * as player from './story/player.js';
import { intel } from './story/intel.js';
import { chapterById } from './story/content.js';
import { stationById } from './world/layout.js';

const params = new URLSearchParams(location.search), qa = params.has('qa');
if (qa && params.get('qa') !== 'audio') window.__QA_FAST = true;

export const app = {
  world: null,
  begin(mode) {
    if (!app.world) { set({ phase: 'library' }); return; }
    app.world.audio.unlock();
    player.setMode(mode);
    set({ phase: 'live' });
    const h = location.hash.slice(1);
    player.goChapter(mode === 'explore' && chapterById[h] ? h : 'people');
  },
  library(tab) {
    if (app.world) player.hold();
    set({ phase: 'library', libraryTab: tab || state.libraryTab });
  },
  back() {
    set({ phase: app.world ? (state.steps.length ? 'live' : 'welcome') : 'library' });
  }
};

window.__stations = stationById;
window.__app = app;
window.__player = player;
window.__state = state;

render(<App />, document.getElementById('app'));

intel.ping();
setInterval(intel.ping, 30000);

(async () => {
  if (!webglAvailable() || params.has('nowebgl')) {
    set({ webgl: false, phase: 'library' });
    return;
  }

  try {
    // High for dedicated GPUs; Balanced for all other normal devices.
    const gpu = (() => {
      try {
        const g = document.createElement('canvas').getContext('webgl2');
        const e = g.getExtension('WEBGL_debug_renderer_info');
        return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '');
      } catch {
        return '';
      }
    })();

    const requested = params.get('quality');

    const quality = qa
      ? (requested || 'low')
      : requested === 'high' || requested === 'medium'
        ? requested
        : /nvidia|geforce|rtx|radeon rx|radeon pro|apple m\d|apple gpu/i.test(gpu)
          ? 'high'
          : 'medium';

    const world = await createWorld(
      document.getElementById('world'),
      {
        quality,
        qa,
        onProgress: (p, l) => set({ loadPct: p, loadLabel: l })
      }
    );

    app.world = world;
    player.attach(world);
    world.director.setReduced(world.director.reduced);

    set({
      reducedMotion: world.director.reduced,
      quality
    });

    if (!qa || !params.has('manual')) world.engine.start();

    world.director.on('change', () => {
      set({ flying: world.director.flying });
    });

    set({ phase: 'welcome' });

    // Adaptive quality: reduce High to Balanced only.
    // Never automatically downgrade Balanced to Fast.
    let low = 0;

    if (!qa) setInterval(() => {
      if (state.phase !== 'live' || document.hidden) return;

      const fps = world.engine.stats.fps;
      set({ fps: Math.round(fps) });

      low = fps < 24 ? low + 1 : 0;

      if (low >= 2 && state.quality === 'high') {
        world.engine.setQuality('medium');
        set({ quality: 'medium' });
        low = 0;
      }
    }, 4000);

  } catch (e) {
    console.error(e);
    set({
      webgl: false,
      phase: 'library',
      loadError: String(e?.message || e)
    });
  }
})();

window.addEventListener('keydown', e => {
  if (/input|textarea|select/i.test(e.target?.tagName || '')) return;
  if (state.phase !== 'live') return;

  if (e.key === ' ') {
    e.preventDefault();
    player.toggle();
  } else if (e.key === 'ArrowRight' && !state.roam) {
    e.shiftKey ? player.nextChapter() : player.nextStep();
  } else if (e.key === 'ArrowLeft' && !state.roam) {
    e.shiftKey ? player.prevChapter() : player.prevStep();
  } else if (e.key.toLowerCase() === 'm') {
    player.overview();
  } else if (e.key.toLowerCase() === 'g') {
    player.roam(!state.roam);
  } else if (e.key === 'Escape') {
    set({ evidenceOpen: null, settingsOpen: false });
  } else if (/^[1-9]$/.test(e.key)) {
    const s = app.world && Object.values(chapterById)[+e.key - 1];

    if (s) {
      if (!s.essential) set({ mode: 'explore' });
      player.goChapter(s.id);
    }
  }
});