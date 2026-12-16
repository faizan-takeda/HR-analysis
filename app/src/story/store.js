// One small observable store. The UI renders from it; the story player and the world write to it.
import { useEffect, useState } from 'preact/hooks';
const listeners = new Set();
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const state = {
  phase: 'loading', loadPct: 0, loadLabel: 'Preparing the garden', webgl: true,
  mode: 'journey', playing: false, chapterId: 'people', steps: [], stepIndex: 0, revealed: {}, spoken: {}, showAll: false,
  situationId: 'base', choice: null, speaker: null, caption: null, titleCard: null, countdown: null, hint: null,
  thread: [], asking: null, pressure: null, roam: false, overview: false, flying: false,
  intel: { online: false, mode: 'off', model: '' }, libraryTab: 'strategy', evidenceOpen: null, settingsOpen: false, panelOpen: true,
  progress: load('hirameki.progress.v1', {}), notes: load('hirameki.notes.v1', {}), reducedMotion: false, quality: 'medium', fps: 0
};
export function set(patch) { Object.assign(state, typeof patch === 'function' ? patch(state) : patch); for (const f of listeners) f(); }
export function useStore() { const [, tick] = useState(0); useEffect(() => { const f = () => tick(n => n + 1); listeners.add(f); return () => listeners.delete(f); }, []); return state; }
export function markProgress(chapterId, patch) { const p = { ...state.progress, [chapterId]: { ...(state.progress[chapterId] || {}), ...patch } }; try { localStorage.setItem('hirameki.progress.v1', JSON.stringify(p)); } catch {} set({ progress: p }); }
export function saveNote(chapterId, text) { const n = { ...state.notes, [chapterId]: text }; try { localStorage.setItem('hirameki.notes.v1', JSON.stringify(n)); } catch {} set({ notes: n }); }
