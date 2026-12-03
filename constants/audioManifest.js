// Audio assets bundled with the app.

export const MUSIC = {
  bgm_dungeon_select: require("../assets/audio/music/bgm_dungeon_select.mp3"),
  bgm_home: require("../assets/audio/music/bgm_home.mp3"),
  bgm_lessons: require("../assets/audio/music/bgm_lessons.mp3"),
  bgm_pve_demon: require("../assets/audio/music/bgm_pve_demon.mp3"),
  bgm_pve_medusa: require("../assets/audio/music/bgm_pve_medusa.mp3"),
  bgm_pve_woods: require("../assets/audio/music/bgm_pve_woods.mp3"),
  bgm_pvp_duel: require("../assets/audio/music/bgm_pvp_duel.mp3"),
  bgm_pvp_lobby: require("../assets/audio/music/bgm_pvp_lobby.mp3"),
  bgm_title: require("../assets/audio/music/bgm_title.mp3"),
};
export const AMBIENCE = {
  amb_forest: require("../assets/audio/ambience/amb_forest.mp3"),
  amb_lair: require("../assets/audio/ambience/amb_lair.mp3"),
};
export const SFX = {
  ui_card_select: require("../assets/audio/sfx/ui/ui_card_select.mp3"),
  ui_tap: require("../assets/audio/sfx/ui/ui_tap.mp3"),
  lesson_correct: require("../assets/audio/sfx/lesson/lesson_correct.mp3"),
  lesson_wrong: require("../assets/audio/sfx/lesson/lesson_wrong.mp3"),
  defeat_pve: require("../assets/audio/sfx/stinger/defeat_pve.mp3"),
  defeat_pvp: require("../assets/audio/sfx/stinger/defeat_pvp.mp3"),
  lesson_complete: require("../assets/audio/sfx/stinger/lesson_complete.mp3"),
  victory_pve: require("../assets/audio/sfx/stinger/victory_pve.mp3"),
  victory_pvp: require("../assets/audio/sfx/stinger/victory_pvp.mp3"),
  answer_correct: require("../assets/audio/sfx/pve/answer_correct.mp3"),
  answer_wrong: require("../assets/audio/sfx/pve/answer_wrong.mp3"),
  pve_encounter: require("../assets/audio/sfx/pve/pve_encounter.mp3"),
  timer_tick: require("../assets/audio/sfx/pve/timer_tick.mp3"),
  timer_tick_urgent: require("../assets/audio/sfx/pve/timer_tick_urgent.mp3"),
  bolt_cast: require("../assets/audio/sfx/spell/bolt_cast.mp3"),
  bolt_impact: require("../assets/audio/sfx/spell/bolt_impact.mp3"),
  drain_cast: require("../assets/audio/sfx/spell/drain_cast.mp3"),
  drain_impact: require("../assets/audio/sfx/spell/drain_impact.mp3"),
  fire_cast: require("../assets/audio/sfx/spell/fire_cast.mp3"),
  fire_impact: require("../assets/audio/sfx/spell/fire_impact.mp3"),
  heal_cast: require("../assets/audio/sfx/spell/heal_cast.mp3"),
  meteor_cast: require("../assets/audio/sfx/spell/meteor_cast.mp3"),
  meteor_impact: require("../assets/audio/sfx/spell/meteor_impact.mp3"),
  shield_absorb: require("../assets/audio/sfx/spell/shield_absorb.mp3"),
  shield_absorb_b: require("../assets/audio/sfx/spell/shield_absorb_b.mp3"),
  shield_absorb_c: require("../assets/audio/sfx/spell/shield_absorb_c.mp3"),
  shield_break: require("../assets/audio/sfx/spell/shield_break.mp3"),
  shield_up: require("../assets/audio/sfx/spell/shield_up.mp3"),
  demon_attack: require("../assets/audio/sfx/creature/demon_attack.mp3"),
  demon_die: require("../assets/audio/sfx/creature/demon_die.mp3"),
  demon_hurt: require("../assets/audio/sfx/creature/demon_hurt.mp3"),
  demon_hurt_b: require("../assets/audio/sfx/creature/demon_hurt_b.mp3"),
  demon_hurt_c: require("../assets/audio/sfx/creature/demon_hurt_c.mp3"),
  medusa_attack: require("../assets/audio/sfx/creature/medusa_attack.mp3"),
  medusa_die: require("../assets/audio/sfx/creature/medusa_die.mp3"),
  medusa_hurt: require("../assets/audio/sfx/creature/medusa_hurt.mp3"),
  medusa_hurt_b: require("../assets/audio/sfx/creature/medusa_hurt_b.mp3"),
  medusa_hurt_c: require("../assets/audio/sfx/creature/medusa_hurt_c.mp3"),
  plant_attack: require("../assets/audio/sfx/creature/plant_attack.mp3"),
  plant_die: require("../assets/audio/sfx/creature/plant_die.mp3"),
  plant_hurt: require("../assets/audio/sfx/creature/plant_hurt.mp3"),
  plant_hurt_b: require("../assets/audio/sfx/creature/plant_hurt_b.mp3"),
  plant_hurt_c: require("../assets/audio/sfx/creature/plant_hurt_c.mp3"),
  wizard_die: require("../assets/audio/sfx/creature/wizard_die.mp3"),
  wizard_hurt: require("../assets/audio/sfx/creature/wizard_hurt.mp3"),
  wizard_hurt_b: require("../assets/audio/sfx/creature/wizard_hurt_b.mp3"),
  wizard_hurt_c: require("../assets/audio/sfx/creature/wizard_hurt_c.mp3"),
};
// Round-robin: playSfx(id) picks randomly among [id, ...SFX_VARIANTS[id]] so repeated hits don't sound identical.
export const SFX_VARIANTS = {
  shield_absorb: ["shield_absorb_b", "shield_absorb_c"],
  demon_hurt: ["demon_hurt_b", "demon_hurt_c"],
  medusa_hurt: ["medusa_hurt_b", "medusa_hurt_c"],
  plant_hurt: ["plant_hurt_b", "plant_hurt_c"],
  wizard_hurt: ["wizard_hurt_b", "wizard_hurt_c"],
};

// Dungeon floor -> music  (data/dungeonStages.js ids 1-3)
export const STAGE_AUDIO = {
  1: { music: "bgm_pve_woods" },
  2: { music: "bgm_pve_medusa" },
  3: { music: "bgm_pve_demon" },
};

// Monster id (stage.monster.id) -> voice sounds
export const MONSTER_AUDIO = {
  plantMonster: {
    attack: "plant_attack",
    hurt: "plant_hurt",
    die: "plant_die",
  },
  medusa: { attack: "medusa_attack", hurt: "medusa_hurt", die: "medusa_die" },
  demon: { attack: "demon_attack", hurt: "demon_hurt", die: "demon_die" },
};

// Key of data/skillEffects.js -> spell sounds (PvE: wizardAttackEffect / monsterAttackEffect)
export const EFFECT_AUDIO = {
  fireTempest: { cast: "fire_cast", impact: "fire_impact" },
  meteor: { cast: "meteor_cast", impact: "meteor_impact" }, // Fire Mage's PvE attack
  thunderBolt: { cast: "bolt_cast", impact: "bolt_impact" },
  souldrain: { cast: "drain_cast", impact: "drain_impact" },
  heal: { cast: "heal_cast" },
  shield: { cast: "shield_up" },
};

// PvP card id (components/pvp/battleConstants.js CARDS) -> spell sounds
export const CARD_AUDIO = {
  bolt: EFFECT_AUDIO.thunderBolt,
  ward: EFFECT_AUDIO.shield,
  fire: EFFECT_AUDIO.fireTempest,
  heal: EFFECT_AUDIO.heal,
  drain: EFFECT_AUDIO.souldrain,
  meteor: EFFECT_AUDIO.meteor,
};
