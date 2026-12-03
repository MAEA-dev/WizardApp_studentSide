// services/audioService.js  — starting point, NOT yet run inside your app.
// Install first:  npx expo install expo-audio
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import {
  MUSIC, AMBIENCE, SFX, SFX_VARIANTS,
  EFFECT_AUDIO, CARD_AUDIO, MONSTER_AUDIO, STAGE_AUDIO,
} from "../constants/audioManifest";

const vol = { music: 0.45, sfx: 1, ambience: 0.6 };
let muted = false;

const music = { id: null, player: null };
const ambience = new Map();
const pools = new Map();                 // sfx id -> { players: [], next: 0 }
const VOICES = 3;                        // overlapping copies allowed per sound

export async function initAudio() {
  await setAudioModeAsync({ playsInSilentMode: true });
}

/* ---------- looping slots (music / ambience) ---------- */
function stopSlot(slot) {
  if (slot.player) {
    slot.player.pause();
    slot.player.remove();                // release the native player
  }
  slot.id = null;
  slot.player = null;
}
function startLoop(slot, id, source, volume) {
  if (slot.id === id) return;
  if (!source) {
    console.warn(`Unknown audio track: ${id}`);
    return;
  }
  stopSlot(slot);
  const p = createAudioPlayer(source);
  p.loop = true;
  p.volume = muted ? 0 : volume;
  p.play();
  slot.id = id;
  slot.player = p;
}
export const playMusic = (id) => startLoop(music, id, MUSIC[id], vol.music);
export const stopMusic = (id) => {
  if (id && music.id !== id) return;
  stopSlot(music);
};
export const playAmbience = (id, layer = "default") => {
  let slot = ambience.get(layer);
  if (!slot) {
    slot = { id: null, player: null };
    ambience.set(layer, slot);
  }
  startLoop(slot, id, AMBIENCE[id], vol.ambience);
};
export const stopAmbience = (layer) => {
  if (layer) {
    const slot = ambience.get(layer);
    if (slot) stopSlot(slot);
    return;
  }
  ambience.forEach(stopSlot);
  ambience.clear();
};

/* ---------- one-shot effects ---------- */
export function playSfx(baseId, { volume = 1, delay = 0 } = {}) {
  // round-robin: hits, taps, hurt cries... pick randomly so they never sound machine-gunned
  const alts = SFX_VARIANTS[baseId];
  const id = alts ? [baseId, ...alts][Math.floor(Math.random() * (alts.length + 1))] : baseId;
  const source = SFX[id];
  if (!source) {
    console.warn(`Unknown sound effect: ${id}`);
    return;
  }
  const fire = async () => {
    let pool = pools.get(id);
    if (!pool) {
      pool = { players: [], next: 0 };
      pools.set(id, pool);
    }
    const i = pool.next++ % VOICES;
    let p = pool.players[i];
    if (!p) p = pool.players[i] = createAudioPlayer(source);
    p.volume = muted ? 0 : Math.min(1, vol.sfx * volume);
    await p.seekTo(0);                   // expo-audio does not rewind by itself
    p.play();
  };
  const play = () => {
    fire().catch((error) => console.warn(`Could not play sound effect: ${id}`, error));
  };
  if (delay > 0) {
    setTimeout(play, delay);
  } else {
    play();
  }
}

/** Stingers (victory / defeat / level up): duck the music while they play. */
export function playStinger(id, duckMs = 4500) {
  if (music.player && !muted) music.player.volume = vol.music * 0.2;
  playSfx(id);
  setTimeout(() => { if (music.player && !muted) music.player.volume = vol.music; }, duckMs);
}

/** Pre-create players so the first hit has no latency (call on battle mount). */
export function preloadSfx(ids) {
  ids.forEach((id) => {
    [id, ...(SFX_VARIANTS[id] || [])].forEach((v) => {
      if (!SFX[v] || pools.has(v)) return;
      pools.set(v, { players: [createAudioPlayer(SFX[v])], next: 0 });
    });
  });
}

/* ---------- game helpers ---------- */
export const playSpellCast = (effectKey) => EFFECT_AUDIO[effectKey]?.cast && playSfx(EFFECT_AUDIO[effectKey].cast);
export const playSpellImpact = (effectKey) => EFFECT_AUDIO[effectKey]?.impact && playSfx(EFFECT_AUDIO[effectKey].impact);
export const playCard = (cardId) => {
  const a = CARD_AUDIO[cardId];
  if (!a) return;
  playSfx(a.cast);
  if (a.impact) playSfx(a.impact, { delay: 380 });
};
export const monsterSound = (monsterId, kind) => MONSTER_AUDIO[monsterId]?.[kind] && playSfx(MONSTER_AUDIO[monsterId][kind]);
export const startStageAudio = (stageId) => {
  const s = STAGE_AUDIO[stageId];
  if (!s) return;
  playMusic(s.music);
  playAmbience(s.ambience, "stage");
};

/* ---------- settings ---------- */
export function setMuted(value) {
  muted = value;
  if (music.player) music.player.volume = muted ? 0 : vol.music;
  ambience.forEach(({ player }) => {
    if (player) player.volume = muted ? 0 : vol.ambience;
  });
}
export function setVolumes(next) {
  Object.assign(vol, next);
  setMuted(muted);
}
export function stopAll() {
  stopMusic();
  stopAmbience();
  pools.forEach(({ players }) => {
    players.forEach((player) => {
      player.pause();
      player.remove();
    });
  });
  pools.clear();
}
