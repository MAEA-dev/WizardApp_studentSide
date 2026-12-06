// services/audioService.js  — starting point, NOT yet run inside your app.
// Install first:  npx expo install expo-audio
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { AppState } from "react-native";
import {
  MUSIC, AMBIENCE, SFX,
  EFFECT_AUDIO, CARD_AUDIO, MONSTER_AUDIO, STAGE_AUDIO,
} from "../constants/audioManifest";

const vol = { music: 0.8, sfx: 1, ambience: 0.8 };
let muted = false;

const music = { id: null, player: null };
const ambience = { id: null, player: null };
const pools = new Map();                 // sfx id -> { players: [], next: 0 }
const VOICES = 3;                        // overlapping copies allowed per sound

export async function initAudio() {
  await setAudioModeAsync({ playsInSilentMode: true });
}

/* ---------- looping slots (music / ambience) ---------- */
function stopSlot(slot) {
  const player = slot.player;
  slot.id = null;
  slot.player = null;

  if (player) {
    player.pause();
    player.remove();                // release the native player
  }
}
function startLoop(slot, id, source, volume) {
  if (slot.id === id) {
    if (slot.player && !slot.player.playing && AppState.currentState === "active") {
      slot.player.play();
    }
    return;
  }
  if (!source) {
    console.warn(`Unknown audio track: ${id}`);
    return;
  }
  stopSlot(slot);
  const p = createAudioPlayer(source, { keepAudioSessionActive: true });
  p.loop = true;
  p.volume = muted ? 0 : volume;
  slot.id = id;
  slot.player = p;
  p.addListener("playbackStatusUpdate", (status) => {
    if (
      slot.player === p &&
      status.isLoaded &&
      !status.playing &&
      !status.isBuffering &&
      AppState.currentState === "active"
    ) {
      p.play();
    }
  });
  p.play();
}
export const playMusic = (id) => startLoop(music, id, MUSIC[id], vol.music);
export const stopMusic = (id) => {
  if (id && music.id !== id) return;
  stopSlot(music);
};
export const playAmbience = (id) => startLoop(ambience, id, AMBIENCE[id], vol.ambience);
export const stopAmbience = () => stopSlot(ambience);

AppState.addEventListener("change", (state) => {
  if (state === "active") {
    startLoop(music, music.id, MUSIC[music.id], vol.music);
    startLoop(ambience, ambience.id, AMBIENCE[ambience.id], vol.ambience);
  }
});

/* ---------- one-shot effects ---------- */
export function playSfx(id, { volume = 1, delay = 0 } = {}) {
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
    if (!p) {
      p = pool.players[i] = createAudioPlayer(source, {
        keepAudioSessionActive: true,
      });
    }
    p.volume = muted ? 0 : Math.min(1, vol.sfx * volume);
    if (p.currentTime > 0 || p.playing) {
      await p.seekTo(0);                 // expo-audio does not rewind by itself
    }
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
  playAmbience("amb_lair");
};

/* ---------- settings ---------- */
export function setMuted(value) {
  muted = value;
  if (music.player) music.player.volume = muted ? 0 : vol.music;
  if (ambience.player) ambience.player.volume = muted ? 0 : vol.ambience;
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
