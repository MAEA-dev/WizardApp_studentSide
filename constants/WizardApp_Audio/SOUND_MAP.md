# Wizard LMS — Sound Map

Open **`sound_lab.html`** in a browser to hear the bundled sounds; its *Scenes* tab replays battle sequences using the currently available clips.

## Audio notes

- **Cleaner synthesis.** Saw and square oscillators are now band-limited (PolyBLEP). Measured on test tones, the digital “fizz” (aliasing) dropped by roughly 6–25 dB.
- **Space and width.** Spells, creatures and stingers are **stereo**, with a richer room: early reflections plus a tail where highs fade faster than lows.
- **No machine-gun repeats.** Shield absorbs and creature hurt sounds have pitch/noise variants (`_b`, `_c`). `playSfx()` picks one at random where variants are available.
- **Music is composed, not random.** Each track has a 4-bar theme that repeats and answers itself (A–A′–B–A′), sections that build (melody and full drums enter in section 2, higher arpeggios in the B section), drum fills and crashes at section changes, pads that pump with the kick, ping-pong echo, slight human timing, and gentle bus compression. Loops still wrap cleanly and are mastered to about −20 LUFS.
- The lists below cover the audio assets currently retained by the app.

## 1. App audio

- Music, ambience and sound effects are bundled in `assets/audio`; the app preloads bundled image and audio assets before showing its screens.
- **PvE** (`hooks/useBattleSystem.js`, `components/battle/*`, `app/dungeon-battle.jsx`): question timer (15 s), correct answer → wizard attack (spell effect appears **350 ms** later), wrong answer / timeout → monster attack (effect **300 ms** later), hurt/die animations, won/lost, 3 dungeon floors with 3 monsters (Plant Monster → poison, Medusa → stone, Demon → arc slash). The Fire Mage’s PvE attack effect is `meteor`; the Water Mage’s is `waterBlast`.
- **PvP** (`components/pvp/*`, `hooks/usePvpSession.js`): lobby → waiting → duel, turn-based with mana, 6 spell cards (Thunder Bolt, Ward, Fire Tempest, Mend, Soul Drain, Meteor), shield soak, Meteor critical flash, surrender, rematch, rival leaving.
- **Everywhere else:** tab bar, lessons (correct/wrong modal, XP + gold, typewriter text), home (daily reward modal, streak, stat-point allocation), shop (buy / equip), spellbook page flips, locked dungeon floors, leaderboard.

## 2. Music — which track where

| track | mood | use it in |
|---|---|---|
| `bgm_title` | wistful, heroic | `app/index.jsx`, `(auth)` screens |
| `bgm_home` | warm, magical | `(tabs)/home`, profile, leaderboard |
| `bgm_lessons` | calm, focused | `(tabs)/lessons`, lesson player |
| `bgm_dungeon_select` | dark, mysterious | `app/dungeon-battle.jsx` floor list |
| `bgm_pve_woods` / `_medusa` / `_demon` | mischievous / eerie / heavy | `battleScreen.jsx` by `stage.id` 1 / 2 / 3 |
| `bgm_pvp_lobby` | tense anticipation | `Lobby.jsx` and the “Waiting…” screen |
| `bgm_pvp_duel` | epic, intense | `Duel.jsx` |

Each loop is a whole number of bars with its reverb tail folded back onto the start, so it wraps without a click. MP3 can still leave a tiny gap at the loop point on some devices; if you hear it, ask for OGG/WAV versions of the music.

## 3. Event → sound

### PvE battle
| moment | where to hook | sound |
|---|---|---|
| battle starts | mount of `battleScreen.jsx` | `pve_encounter`, then stage music; dungeon ambience remains `amb_lair` |
| answer correct | `handleAnswer` | `answer_correct` |
| answer wrong | `handleAnswer` | `answer_wrong` |
| wizard attacks | `damageMonster()` start | spell cast sound when configured |
| wizard spell lands (+350 ms) | `SkillEffect` becomes visible, or the 350 ms timeout | impact sound when configured, then `monsterSound(id,'hurt')` |
| monster attacks | `damageWizard()` start | `monsterSound(id,'attack')` |
| monster spell lands (+300 ms) | same | `wizard_hurt` |
| timer ≤ 5 s / ≤ 3 s | the `timeLeft` effect | `timer_tick` / `timer_tick_urgent` (once per second) |

### PvP duel
| moment | where to hook | sound |
|---|---|---|
| tap a card | `SpellCard` press | `ui_card_select` |
| spell played (either side) | the `lastEffect.key` effect in `Duel.jsx` | `playCard(lastEffect.cardId)` |
| Ward cast | `lastEffect.cardId === 'ward'` | `shield_up` (in `CARD_AUDIO`) |
| shield soaks a hit | `s.me.sh` or `s.opp.sh` drops, HP unchanged | `shield_absorb` |
| shield breaks | shield hits 0 and HP drops | `shield_break` |
| game over | `over` becomes true | `victory_pvp` or `defeat_pvp` |

### Everything else
| moment | where to hook | sound |
|---|---|---|
| button press | shared press handlers | `ui_tap` |
| lesson answer | `useLessonFlow.handleAnswer` | `lesson_correct` / `lesson_wrong` |
| lesson finished | `completeLesson` | `lesson_complete` |

### Suggested haptics (already installed, currently unused)
`victory_*` → `notificationAsync(Success)` · `ui_tap` → `selectionAsync()`.

## 4. Setup

1. `npx expo install expo-audio`
2. Copy `music/`, `sfx/`, `ambience/` into `assets/audio/` (keep the folder names).
3. Copy `integration/audioManifest.js` → `constants/` and `integration/audioService.js` → `services/`.
4. Call `initAudio()` once (e.g. in `app/_layout.jsx`), then `playMusic('bgm_home')`, `playSfx('ui_tap')`, `playStinger('victory_pve')` where listed above.

`audioService.js` is a starting point based on the SDK 54 `expo-audio` docs; it hasn’t been run inside your app, so treat the first test as the real check. Suggested defaults: music 0.45, effects 1.0, ambience 0.6 (music is mastered to about −20 LUFS so effects and stingers sit above it).

## 5. Full inventory

### Music (loops)

| id | length | what it is |
|---|---|---|
| `bgm_dungeon_select` | 41.1s | Dungeon floor select - dark, mysterious · app/dungeon-battle.jsx (stage list) |
| `bgm_home` | 31.3s | Home hub - warm, calm, magical · (tabs)/home.jsx, profile, leaderboard |
| `bgm_lessons` | 37.9s | Lessons - focused, light, study-friendly · (tabs)/lessons.jsx, lesson player |
| `bgm_pve_demon` | 27.4s | PvE Floor 3 - Demon's Lair (heavy, ominous) · battleScreen.jsx, stage.id=3 |
| `bgm_pve_medusa` | 30.5s | PvE Floor 2 - Medusa's Garden (eerie, serpentine) · battleScreen.jsx, stage.id=2 |
| `bgm_pve_woods` | 32.5s | PvE Floor 1 - Whispering Woods (mischievous) · battleScreen.jsx, stage.id=1 |
| `bgm_pvp_duel` | 26.7s | PvP duel - epic and intense · pvp/Components/Duel.jsx |
| `bgm_pvp_lobby` | 28.8s | PvP lobby / waiting for rival - tense anticipation · pvp/Components/Lobby.jsx, App.js (wait) |
| `bgm_title` | 34.3s | Title / login - wistful and heroic · app/index.jsx, (auth) screens |

### Ambience (one loop at a time, under music)

| id | length | what it is |
|---|---|---|
| `amb_forest` | 12.0s | Loop on all non-battle routes: Whispering Woods (wind, leaves, crickets) |
| `amb_lair` | 12.0s | Loop on dungeon and PvP routes: Demon's Lair (low drone, fire crackle, rumble) |

### UI

| id | length | what it is |
|---|---|---|
| `ui_card_select` | 0.3s | Spell card picked up / tapped |
| `ui_tap` | 0.1s | Generic button press |

### Lessons

| id | length | what it is |
|---|---|---|
| `lesson_correct` | 1.4s | Lesson answer correct (gentle, bright) |
| `lesson_wrong` | 0.7s | Lesson answer wrong (soft, non-punishing) |

### Stingers

| id | length | what it is |
|---|---|---|
| `defeat_pve` | 6.8s | Lost a PvE dungeon fight (3.8s, sombre) |
| `defeat_pvp` | 6.8s | Lost a PvP duel / surrendered (4s, bell toll) |
| `lesson_complete` | 3.3s | Lesson finished + reward summary (2.4s jingle) |
| `victory_pve` | 6.2s | Won a PvE dungeon fight (4.5s fanfare) |
| `victory_pvp` | 7.2s | Won a PvP duel (5.5s, epic) |

### PvE battle

| id | length | what it is |
|---|---|---|
| `answer_correct` | 1.5s | Battle answer correct (before the spell) |
| `answer_wrong` | 0.9s | Battle answer wrong |
| `pve_encounter` | 2.8s | Monster appears / battle begins |
| `timer_tick` | 0.1s | Question timer tick |
| `timer_tick_urgent` | 0.1s | Question timer tick (last 3s) |

### Spells / attack types

| id | length | what it is |
|---|---|---|
| `bolt_cast` | 0.9s | Thunder Bolt - charge |
| `bolt_impact` | 1.7s | Thunder Bolt - strike |
| `drain_cast` | 1.3s | Soul Drain - dark siphon |
| `drain_impact` | 2.7s | Soul Drain - life leech |
| `fire_cast` | 0.9s | Fire Tempest - ignite |
| `fire_impact` | 2.3s | Fire Tempest - blast |
| `heal_cast` | 3.3s | Mend - healing shimmer |
| `meteor_cast` | 1.4s | Meteor - falling from the sky (0.9s) |
| `meteor_impact` | 3.5s | Meteor - massive impact |
| `shield_absorb` | 1.6s | Shield soaks a hit · variants: `shield_absorb_b`, `shield_absorb_c` |
| `shield_break` | 1.7s | Shield shatters |
| `shield_up` | 2.4s | Ward - barrier raised |

### Creatures & wizard voices

| id | length | what it is |
|---|---|---|
| `demon_attack` | 2.1s | Demon - deep roar |
| `demon_die` | 3.7s | Demon - death throes |
| `demon_hurt` | 1.3s | Demon - hurt growl · variants: `demon_hurt_b`, `demon_hurt_c` |
| `medusa_attack` | 1.8s | Medusa - hissing shriek |
| `medusa_die` | 2.6s | Medusa - turns to stone |
| `medusa_hurt` | 1.1s | Medusa - hurt cry · variants: `medusa_hurt_b`, `medusa_hurt_c` |
| `plant_attack` | 1.4s | Plant Monster - attack roar |
| `plant_die` | 2.1s | Plant Monster - death wilt |
| `plant_hurt` | 1.0s | Plant Monster - hurt squelch · variants: `plant_hurt_b`, `plant_hurt_c` |
| `wizard_die` | 3.0s | Player wizard defeated |
| `wizard_hurt` | 1.0s | Player wizard hurt · variants: `wizard_hurt_b`, `wizard_hurt_c` |

