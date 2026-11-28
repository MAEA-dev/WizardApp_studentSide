# Wizard LMS — Sound Map (v2)

93 original sounds (+ 26 round-robin variants), synthesized from scratch (no samples, no licensing). Open **`sound_lab.html`** in a browser to hear everything; its *Scenes* tab replays the real battle sequences with the timings from your code.

## What changed in v2

- **Cleaner synthesis.** Saw and square oscillators are now band-limited (PolyBLEP). Measured on test tones, the digital “fizz” (aliasing) dropped by roughly 6–25 dB.
- **Space and width.** Spells, impacts, creatures, stingers and PvP sounds are now **stereo**, with a richer room: early reflections plus a tail where highs fade faster than lows.
- **Heavier hits.** `hit_light`, `hit_heavy` and `hit_critical` are layered (click + body + thump + sub-bass); `hit_critical` adds a ringing-ears tone. Demon and Plant Monster voices have natural pitch wobble and a sub-octave growl.
- **No machine-gun repeats.** 13 frequently repeated sounds have 2 extra pitch/noise variants (`_b`, `_c`): taps, hits, hurt cries, shield absorb, coins, card select, timer tick, lesson correct/wrong. `playSfx()` picks one at random.
- **Music is composed, not random.** Each track has a 4-bar theme that repeats and answers itself (A–A′–B–A′), sections that build (melody and full drums enter in section 2, higher arpeggios in the B section), drum fills and crashes at section changes, pads that pump with the kick, ping-pong echo, slight human timing, and gentle bus compression. Loops still wrap cleanly and are mastered to about −20 LUFS.
- Sound IDs and timings are unchanged, so the event map below still applies as is.

## 1. What I found in the app

- **No audio existed.** There was no audio package in `package.json` and no sound assets. `expo-haptics` is installed but never used.
- **PvE** (`hooks/useBattleSystem.js`, `components/battle/*`, `app/dungeon-battle.jsx`): question timer (15 s), correct answer → wizard attack (spell effect appears **350 ms** later), wrong answer / timeout → monster attack (effect **300 ms** later), hurt/die animations, won/lost, 3 dungeon floors with 3 monsters (Plant Monster → poison, Medusa → stone, Demon → arc slash). The Fire Mage’s PvE attack effect is `meteor`; the Water Mage’s is `waterBlast`.
- **PvP** (`components/pvp/*`, `hooks/usePvpSession.js`): lobby → waiting → duel, turn-based with mana, 6 spell cards (Thunder Bolt, Ward, Fire Tempest, Mend, Soul Drain, Meteor), shield soak, Meteor critical flash, surrender, rematch, rival leaving.
- **Everywhere else:** tab bar, lessons (correct/wrong modal, XP + gold, typewriter text), home (daily reward modal, streak, stat-point allocation), shop (buy / equip), spellbook page flips, locked dungeon floors, leaderboard.

## 2. Music — which track where

| track | mood | use it in |
|---|---|---|
| `bgm_title` | wistful, heroic | `app/index.jsx`, `(auth)` screens |
| `bgm_home` | warm, magical | `(tabs)/home`, profile, leaderboard |
| `bgm_lessons` | calm, focused | `(tabs)/lessons`, lesson player |
| `bgm_shop` | bouncy, cheerful | shop inside `HomeMenuModal` |
| `bgm_dungeon_select` | dark, mysterious | `app/dungeon-battle.jsx` floor list |
| `bgm_pve_woods` / `_medusa` / `_demon` | mischievous / eerie / heavy | `battleScreen.jsx` by `stage.id` 1 / 2 / 3 |
| `bgm_pvp_lobby` | tense anticipation | `Lobby.jsx` and the “Waiting…” screen |
| `bgm_pvp_duel` | epic, intense | `Duel.jsx` |

Each loop is a whole number of bars with its reverb tail folded back onto the start, so it wraps without a click. MP3 can still leave a tiny gap at the loop point on some devices; if you hear it, ask for OGG/WAV versions of the music.

## 3. Event → sound

### PvE battle
| moment | where to hook | sound |
|---|---|---|
| battle starts | mount of `battleScreen.jsx` | `pve_encounter`, then `startStageAudio(stage.id)` |
| answer correct | `handleAnswer` | `answer_correct` |
| answer wrong | `handleAnswer` | `answer_wrong` |
| wizard attacks | `damageMonster()` start | `EFFECT_AUDIO[wizardAttackEffect].cast` |
| wizard spell lands (+350 ms) | `SkillEffect` becomes visible, or the 350 ms timeout | `…impact`, then `monsterSound(id,'hurt')` |
| monster attacks | `damageWizard()` start | `monsterSound(id,'attack')` + `EFFECT_AUDIO[monsterAttackEffect].cast` |
| monster spell lands (+300 ms) | same | `…impact`, `hit_light` (floor 1–2) / `hit_heavy` (floor 3), `wizard_hurt` |
| timer ≤ 5 s / ≤ 3 s | the `timeLeft` effect | `timer_tick` / `timer_tick_urgent` (once per second) |
| time runs out | `handleTimeOut` | `timer_timeout` |
| monster dies | `nextHp <= 0` branch | `ko_final_blow` + `monsterSound(id,'die')`, then `playStinger('victory_pve')` |
| wizard dies | same, other side | `ko_final_blow` + `wizard_die`, then `playStinger('defeat_pve')` |
| next floor unlocked | after `completeDungeonStage` | `stage_unlock` |

### PvP duel
| moment | where to hook | sound |
|---|---|---|
| rival joins | `usePvpSession` → `setPhase("duel")` | `pvp_match_found`, 2 s later `pvp_duel_start`, switch to `bgm_pvp_duel` |
| rival leaves | `usePvpSession` “Your rival left” branch | `pvp_opponent_left` |
| your turn / rival’s turn | `s.turn` changes | `pvp_your_turn` / `pvp_rival_turn` |
| mana refilled | start of your turn | `pvp_mana_gain` |
| tap a card | `SpellCard` press | `ui_card_select` |
| can’t afford a card | press on a disabled card | `pvp_no_mana` |
| spell played (either side) | the `lastEffect.key` effect in `Duel.jsx` | `playCard(lastEffect.cardId)` |
| Ward cast | `lastEffect.cardId === 'ward'` | `shield_up` (in `CARD_AUDIO`) |
| shield soaks a hit | `s.me.sh` or `s.opp.sh` drops, HP unchanged | `shield_absorb` |
| shield breaks | shield hits 0 and HP drops | `shield_break` + `hit_heavy` |
| you take damage | `handleOpponentAttackComplete` | `hit_light` or `hit_heavy`, `wizard_hurt` |
| Meteor hits you | `isEnemyMeteor` (red flash) | `hit_critical` |
| rival takes damage | `Wizard.jsx` shake trigger | `hit_light` / `hit_heavy` |
| HP below 25 % | `s.me.hp / s.me.maxHp` | start/stop `low_hp_heartbeat` loop |
| End Turn button | `onPress` | `pvp_end_turn` |
| game over | `over` becomes true | `ko_final_blow`, then `victory_pvp` or `defeat_pvp` |
| surrender / rematch | buttons | `pvp_surrender` / `pvp_rematch` |

### Everything else
| moment | where to hook | sound |
|---|---|---|
| tab change | `(tabs)/_layout.jsx` | `ui_tab` |
| any button | shared press handlers | `ui_tap` (back: `ui_back`) |
| menu / wizard modal open, close | `HomeMenuModal`, `wizardModal` | `ui_modal_open`, `ui_modal_close` |
| locked floor or not enough gold | disabled press | `ui_locked` |
| spellbook ‹ › | `Spellbook.jsx` | `ui_page_flip` |
| lesson answer | `useLessonFlow.handleAnswer` | `lesson_correct` / `lesson_wrong` |
| lesson next | `moveToNextStep` | `lesson_next` |
| lesson finished | `completeLesson` | `lesson_complete`, then `xp_gain`, `coin_gain` |
| typewriter text | `TypeWriterText` interval | `ui_typewriter_a/b/c` (rotate; play every 2nd–3rd character) |
| daily reward modal | `showDailyRewardModal` | `daily_reward`, then `coin_gain` |
| streak counter | `HomeHeader` | `streak_fire` |
| stat points available | `showStatModal` opens | `level_up` |
| stat point spent | `handleAllocate` | `stat_allocate` |
| shop buy / equip | `HomeMenuModal` confirm | `purchase` / `equip` |

### Suggested haptics (already installed, currently unused)
`hit_heavy` → `Haptics.impactAsync(Heavy)` · `hit_critical` → `notificationAsync(Error)` · `victory_*` → `notificationAsync(Success)` · `ui_tap` → `selectionAsync()`.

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
| `bgm_shop` | 25.7s | Shop - bouncy and cheerful · HomeMenuModal (Shop tab) |
| `bgm_title` | 34.3s | Title / login - wistful and heroic · app/index.jsx, (auth) screens |

### Ambience (loops, layer under music)

| id | length | what it is |
|---|---|---|
| `amb_forest` | 12.0s | Loop: Whispering Woods (wind, leaves, crickets) |
| `amb_garden` | 12.0s | Loop: Medusa's Garden (hissing wind, drips, whispers) |
| `amb_lair` | 12.0s | Loop: Demon's Lair (low drone, fire crackle, rumble) |

### UI

| id | length | what it is |
|---|---|---|
| `equip` | 0.8s | Equip a skin |
| `ui_back` | 0.3s | Back / cancel / close |
| `ui_card_select` | 0.3s | Spell card picked up / tapped · variants: `ui_card_select_b`, `ui_card_select_c` |
| `ui_locked` | 0.3s | Tapped a locked dungeon floor / not enough gold |
| `ui_modal_close` | 0.3s | Modal closes |
| `ui_modal_open` | 0.8s | Menu / modal / wizard message opens |
| `ui_page_flip` | 0.2s | Spellbook page flip (‹ ›) |
| `ui_tab` | 0.3s | Bottom-tab switch (Home / Lessons / Battle / ...) |
| `ui_tap` | 0.1s | Generic button press · variants: `ui_tap_b`, `ui_tap_c` |
| `ui_typewriter_a` | 0.0s | Wizard dialogue text tick (variant A) |
| `ui_typewriter_b` | 0.0s | Wizard dialogue text tick (variant B) |
| `ui_typewriter_c` | 0.0s | Wizard dialogue text tick (variant C) |

### Rewards

| id | length | what it is |
|---|---|---|
| `coin_gain` | 0.5s | Gold received · variants: `coin_gain_b`, `coin_gain_c` |
| `purchase` | 1.6s | Bought a skin / card in the shop |
| `stat_allocate` | 1.2s | Stat point allocated (POW / HP) |
| `streak_fire` | 1.1s | Daily streak counter increases |
| `xp_gain` | 1.1s | XP received (sparkle run) |

### Lessons

| id | length | what it is |
|---|---|---|
| `lesson_correct` | 1.4s | Lesson answer correct (gentle, bright) · variants: `lesson_correct_b`, `lesson_correct_c` |
| `lesson_next` | 0.2s | Next step / Continue |
| `lesson_wrong` | 0.7s | Lesson answer wrong (soft, non-punishing) · variants: `lesson_wrong_b`, `lesson_wrong_c` |

### Stingers

| id | length | what it is |
|---|---|---|
| `daily_reward` | 3.9s | Daily reward chest |
| `defeat_pve` | 6.8s | Lost a PvE dungeon fight (3.8s, sombre) |
| `defeat_pvp` | 6.8s | Lost a PvP duel / surrendered (4s, bell toll) |
| `lesson_complete` | 3.3s | Lesson finished + reward summary (2.4s jingle) |
| `level_up` | 3.8s | Level up / new stat points |
| `stage_unlock` | 3.5s | New dungeon floor unlocked |
| `victory_pve` | 6.2s | Won a PvE dungeon fight (4.5s fanfare) |
| `victory_pvp` | 7.2s | Won a PvP duel (5.5s, epic) |

### PvE battle

| id | length | what it is |
|---|---|---|
| `answer_correct` | 1.5s | Battle answer correct (before the spell) |
| `answer_wrong` | 0.9s | Battle answer wrong |
| `pve_encounter` | 2.8s | Monster appears / battle begins |
| `timer_tick` | 0.1s | Question timer tick (5-4s left) · variants: `timer_tick_b`, `timer_tick_c` |
| `timer_tick_urgent` | 0.1s | Question timer tick (last 3s) |
| `timer_timeout` | 1.5s | Time's up buzzer |

### Spells / attack types

| id | length | what it is |
|---|---|---|
| `arc_cast` | 0.3s | Demon Arc Slash - blade whoosh |
| `arc_impact` | 1.3s | Demon Arc Slash - slash hit |
| `bolt_cast` | 0.9s | Thunder Bolt - charge |
| `bolt_impact` | 1.7s | Thunder Bolt - strike |
| `drain_cast` | 1.3s | Soul Drain - dark siphon |
| `drain_impact` | 2.7s | Soul Drain - life leech |
| `fire_cast` | 0.9s | Fire Tempest - ignite |
| `fire_impact` | 2.3s | Fire Tempest - blast |
| `heal_cast` | 3.3s | Mend - healing shimmer |
| `meteor_cast` | 1.4s | Meteor - falling from the sky (0.9s) |
| `meteor_impact` | 3.5s | Meteor - massive impact |
| `poison_cast` | 0.9s | Poison Blast - gurgling spit |
| `poison_impact` | 1.7s | Poison Blast - splat & sizzle |
| `shield_absorb` | 1.6s | Shield soaks a hit · variants: `shield_absorb_b`, `shield_absorb_c` |
| `shield_break` | 1.7s | Shield shatters |
| `shield_up` | 2.4s | Ward - barrier raised |
| `stone_cast` | 1.3s | Medusa's Gaze - petrify charge |
| `stone_impact` | 1.7s | Medusa's Gaze - stone crack |
| `water_cast` | 0.9s | Water Blast - bubbling launch |
| `water_impact` | 1.4s | Water Blast - splash |

### Impacts

| id | length | what it is |
|---|---|---|
| `hit_critical` | 2.1s | Critical damage (Meteor taken) - screen flash moment |
| `hit_heavy` | 1.2s | Heavy damage taken · variants: `hit_heavy_b`, `hit_heavy_c` |
| `hit_light` | 0.8s | Light damage taken · variants: `hit_light_b`, `hit_light_c` |
| `ko_final_blow` | 2.5s | Final blow (HP reaches 0) - use under die sound |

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

### PvP

| id | length | what it is |
|---|---|---|
| `low_hp_heartbeat` | 1.1s | Loop: heartbeat when HP < 25% |
| `pvp_duel_start` | 4.1s | Duel begins (gong + horn) |
| `pvp_end_turn` | 0.3s | End Turn button |
| `pvp_mana_gain` | 1.4s | Mana refreshed at turn start |
| `pvp_match_found` | 3.3s | Rival joined the room - match found |
| `pvp_no_mana` | 0.3s | Not enough mana to cast |
| `pvp_opponent_left` | 2.4s | Rival left / connection lost |
| `pvp_rematch` | 1.9s | Rematch pressed |
| `pvp_rival_turn` | 1.4s | Rival's turn begins |
| `pvp_surrender` | 4.5s | Surrender |
| `pvp_your_turn` | 1.9s | Your turn begins |

