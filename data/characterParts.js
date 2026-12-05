export const DEFAULT_ROBE_ID = "default";
export const DEFAULT_HAIR_ID = "default";
export const DEFAULT_SPELLBOOK_ID = "fireSpellbook";
export const NO_SPELLBOOK_ID = "default";
export const ICE_SPELLBOOK_ID = "iceSpellbook";
export const DEFAULT_AURA_ID = "default";
export const CHARACTER_PART_PRICES = {
  hair: 50,
  robe: 150,
  aura: 250,
  spellbook: 200,
};

export const ROBES = [
  {
    id: DEFAULT_ROBE_ID,
    name: "Default Robe",
    category: "Starter",
    shortLabel: "DEFAULT",
    source: require("../assets/images/robe/default/default.png"),
  },
  {
    id: "dragonRobe",
    name: "Dragon Robe",
    category: "Male",
    shortLabel: "DRAGON",
    source: require("../assets/images/robe/male/dragonRobe.png"),
  },
  {
    id: "lightRobe",
    name: "Light Robe",
    category: "Male",
    shortLabel: "LIGHT",
    source: require("../assets/images/robe/male/light.png"),
  },
  {
    id: "darkRobe",
    name: "Dark Robe",
    category: "Male",
    shortLabel: "DARK",
    source: require("../assets/images/robe/male/darkRobe.png"),
  },
  {
    id: "moltenRobe",
    name: "Molten Robe",
    category: "Male",
    shortLabel: "MOLTEN",
    source: require("../assets/images/robe/male/moltenRobe.png"),
  },
  {
    id: "waterRobe",
    name: "Water Robe",
    category: "Male",
    shortLabel: "WATER",
    source: require("../assets/images/robe/male/waterRobe.png"),
  },
  {
    id: "arcaneRobe",
    name: "Arcane Robe",
    category: "Female",
    shortLabel: "ARCANE",
    source: require("../assets/images/robe/female/arcaneRobe.png"),
  },
  {
    id: "arcmageRobe",
    name: "Arcmage Robe",
    category: "Female",
    shortLabel: "ARCMAGE",
    source: require("../assets/images/robe/female/arcmageRobe.png"),
  },
  {
    id: "foxRobe",
    name: "Fox Robe",
    category: "Female",
    shortLabel: "FOX",
    source: require("../assets/images/robe/female/foxRobe.png"),
  },
  {
    id: "iceRobe",
    name: "Ice Robe",
    category: "Female",
    shortLabel: "ICE",
    source: require("../assets/images/robe/female/iceRobe.png"),
  },
  {
    id: "tyrantRobe",
    name: "Tyrant Robe",
    category: "Female",
    shortLabel: "TYRANT",
    source: require("../assets/images/robe/female/tyrantRobe.png"),
  },
  {
    id: "voidRobe",
    name: "Void Robe",
    category: "Female",
    shortLabel: "VOID",
    source: require("../assets/images/robe/female/voidRobe.png"),
  },
];

export const HAIR_PARTS = [
  {
    id: DEFAULT_HAIR_ID,
    name: "Natural",
    category: "Starter",
    shortLabel: "NATURAL",
    source: null,
  },
  {
    id: "blackShort",
    name: "Black Short",
    category: "Male",
    shortLabel: "SHORT",
    source: require("../assets/images/hairPart/male/blackShort.png"),
  },
  {
    id: "blueHair",
    name: "Blue Hair",
    category: "Male",
    shortLabel: "BLUE",
    source: require("../assets/images/hairPart/male/bluehair.png"),
  },
  {
    id: "brownHair",
    name: "Brown Hair",
    category: "Male",
    shortLabel: "BROWN",
    source: require("../assets/images/hairPart/male/brownhair.png"),
  },
  {
    id: "grayHair",
    name: "Gray Hair",
    category: "Male",
    shortLabel: "GRAY",
    source: require("../assets/images/hairPart/male/grayhair.png"),
  },
  {
    id: "hairBrown",
    name: "Brown Hair with Ribbon",
    category: "Female",
    shortLabel: "BROWN",
    source: require("../assets/images/hairPart/female/hairBrown.png"),
  },
  {
    id: "hairWithRibbon",
    name: "Ribbon Hair",
    category: "Female",
    shortLabel: "RIBBON",
    source: require("../assets/images/hairPart/female/hairWithRibbon.png"),
  },
  {
    id: "longPinkHair",
    name: "Long Pink Hair",
    category: "Female",
    shortLabel: "PINK",
    source: require("../assets/images/hairPart/female/longPinkHair.png"),
  },
  {
    id: "maleLongHair",
    name: "Long Hair",
    category: "Male",
    shortLabel: "LONG",
    source: require("../assets/images/hairPart/male/MaleLongHair.png"),
  },
  {
    id: "ponytailBrown",
    name: "Brown Ponytail",
    category: "Female",
    shortLabel: "PONY",
    source: require("../assets/images/hairPart/female/ponytailBrown.png"),
  },
  {
    id: "shortPinkHair",
    name: "Short Pink Hair",
    category: "Female",
    shortLabel: "PINK",
    source: require("../assets/images/hairPart/female/shortPinkHair.png"),
  },
];

export const HAIR_CATEGORIES = ["Male", "Female"];

export const AURAS = [
  {
    id: DEFAULT_AURA_ID,
    name: "No Aura",
    category: "Starter",
    shortLabel: "NONE",
    source: null,
    castingColor: "#BFA7FF",
  },
  {
    id: "auraDark",
    name: "Dark Aura",
    category: "Aura",
    shortLabel: "DARK",
    source: require("../assets/images/aura/auraDark.png"),
    frameCount: 8,
    frameWidth: 128,
    frameHeight: 133,
    fps: 8,
    previewBehind: true,
  },
  {
    id: "angelWing",
    name: "Angel Wings",
    category: "Aura",
    shortLabel: "ANGEL",
    source: require("../assets/images/aura/angelWing.png"),
    frameCount: 4,
    frameWidth: 128,
    frameHeight: 128,
    fps: 4,
    previewBehind: true,
  },
  {
    id: "butterflyWings",
    name: "Butterfly Wings",
    category: "Aura",
    shortLabel: "BUTTERFLY",
    source: require("../assets/images/aura/butterflyWings.png"),
    frameCount: 5,
    frameWidth: 128,
    frameHeight: 128,
    fps: 5,
    previewBehind: true,
  },
  {
    id: "earthAura",
    name: "Earth Aura",
    category: "Aura",
    shortLabel: "EARTH",
    source: require("../assets/images/aura/earthAura.png"),
    frameCount: 5,
    frameWidth: 128,
    frameHeight: 128,
    fps: 5,
    previewBehind: true,
  },
  {
    id: "icyWing",
    name: "Icy Wings",
    category: "Aura",
    shortLabel: "ICY",
    source: require("../assets/images/aura/icyWing.png"),
    frameCount: 5,
    frameWidth: 128,
    frameHeight: 128,
    fps: 5,
    previewBehind: true,
  },
  {
    id: "lightningAura",
    name: "Lightning Aura",
    category: "Aura",
    shortLabel: "LIGHTNING",
    source: require("../assets/images/aura/ligthningAura.png"),
    frameCount: 5,
    frameWidth: 128,
    frameHeight: 128,
    fps: 5,
    previewBehind: true,
  },
  {
    id: "phoenixWing",
    name: "Phoenix Wings",
    category: "Aura",
    shortLabel: "PHOENIX",
    source: require("../assets/images/aura/phoenixWing.png"),
    frameCount: 5,
    frameWidth: 128,
    frameHeight: 128,
    fps: 5,
    previewBehind: true,
  },
];

export const SPELLBOOKS = [
  {
    id: NO_SPELLBOOK_ID,
    name: "No Spellbook",
    category: "Starter",
    shortLabel: "NONE",
    attackEffect: "waterBlast",
    source: null,
    castingCircle: {
      source: require("../assets/images/castingCircle/fireCastingCircle.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "fireSpellbook",
    name: "Fire Spellbook",
    category: "Arcane",
    shortLabel: "FIRE",
    attackEffect: "fireTempest",
    source: require("../assets/images/spellbook/fireSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/fireSpellbookIcon.png"),
    castingColor: "#FF8A3D",
    castingCircle: {
      source: require("../assets/images/castingCircle/fireCastingCircle.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "darkSpellbook",
    name: "Dark Spellbook",
    category: "Arcane",
    shortLabel: "DARK",
    attackEffect: "souldrain",
    source: require("../assets/images/spellbook/darkSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/darkSpellbookIcon.png"),
    castingColor: "#B18CFF",
    castingCircle: {
      source: require("../assets/images/castingCircle/darkCircleCasting.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "earthSpellbook",
    name: "Earth Spellbook",
    category: "Elemental",
    shortLabel: "EARTH",
    attackEffect: "thornyEarthSpike",
    source: require("../assets/images/spellbook/earthSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/earthSpellbookIcon.png"),
    castingColor: "#C99742",
    castingCircle: {
      source: require("../assets/images/castingCircle/earthCastingCircle.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: ICE_SPELLBOOK_ID,
    name: "Ice Spellbook",
    category: "Elemental",
    shortLabel: "ICE",
    attackEffect: "waterBlast",
    source: require("../assets/images/spellbook/iceSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/iceSpellbookIcon.png"),
    castingColor: "#55C8FF",
    castingCircle: {
      source: require("../assets/images/castingCircle/waterCircleCasting.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "lightningSpellbook",
    name: "Lightning Spellbook",
    category: "Elemental",
    shortLabel: "LIGHTNING",
    attackEffect: "thunderBolt",
    source: require("../assets/images/spellbook/ligthningSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/ligthningSpellbookIcon.png"),
    castingColor: "#FFE457",
    castingCircle: {
      source: require("../assets/images/castingCircle/ligthningCastingCircle.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "lightSpellbook",
    name: "Light Spellbook",
    category: "Arcane",
    shortLabel: "LIGHT",
    attackEffect: "lightburst",
    source: require("../assets/images/spellbook/ligthSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/ligthSpellbookIcon.png"),
    castingColor: "#FFF1A8",
    castingCircle: {
      source: require("../assets/images/castingCircle/ligthCircleCasting.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "waterSpellbook",
    name: "Water Spellbook",
    category: "Elemental",
    shortLabel: "WATER",
    attackEffect: "waterBlast",
    source: require("../assets/images/spellbook/waterSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/waterSpellbookIcon.png"),
    castingColor: "#4BB7FF",
    castingCircle: {
      source: require("../assets/images/castingCircle/waterCircleCasting.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
  {
    id: "windSpellbook",
    name: "Wind Spellbook",
    category: "Elemental",
    shortLabel: "WIND",
    attackEffect: "tornado",
    source: require("../assets/images/spellbook/windSpellbook.png"),
    iconSource: require("../assets/images/SpellBookIcon/windSpellbookIcon.png"),
    castingColor: "#A8F0D8",
    castingCircle: {
      source: require("../assets/images/castingCircle/windCircleCasting.png"),
      frameCount: 4,
      frameWidth: 128,
      frameHeight: 128,
      fps: 5,
    },
  },
];

const robeById = Object.fromEntries(
  ROBES.map((robe) => [robe.id, robe])
);

export const getRobe = (robeId) =>
  robeById[robeId] || robeById[DEFAULT_ROBE_ID];

export const getRobeId = (robeId) =>
  robeById[robeId] ? robeId : DEFAULT_ROBE_ID;

export const hasRobe = (robeId) =>
  Object.prototype.hasOwnProperty.call(robeById, robeId);

const hairById = Object.fromEntries(
  HAIR_PARTS.map((hair) => [hair.id, hair])
);

export const getHair = (hairId) =>
  hairById[hairId] || hairById[DEFAULT_HAIR_ID];

export const getHairId = (hairId) =>
  hairById[hairId] ? hairId : DEFAULT_HAIR_ID;

export const hasHair = (hairId) =>
  Object.prototype.hasOwnProperty.call(hairById, hairId);

const auraById = Object.fromEntries(
  AURAS.map((aura) => [aura.id, aura])
);

export const getAura = (auraId) =>
  auraById[auraId] || auraById[DEFAULT_AURA_ID];

export const getAuraId = (auraId) =>
  auraById[auraId] ? auraId : DEFAULT_AURA_ID;

export const hasAura = (auraId) =>
  Object.prototype.hasOwnProperty.call(auraById, auraId);

const PART_RARITY_BY_CATEGORY = {
  Starter: "common",
  Male: "rare",
  Female: "rare",
  Elemental: "rare",
  Arcane: "epic",
  Aura: "legendary",
};

const LEGENDARY_PART_IDS = new Set(["dragonRobe", "phoenixWing"]);

export const getCharacterPartRarity = (part) => {
  if (LEGENDARY_PART_IDS.has(part?.id)) {
    return "legendary";
  }

  return PART_RARITY_BY_CATEGORY[part?.category] || "common";
};

const spellbookById = Object.fromEntries(
  SPELLBOOKS.map((spellbook) => [spellbook.id, spellbook])
);

export const getSpellbook = (spellbookId) =>
  spellbookById[spellbookId] || spellbookById[DEFAULT_SPELLBOOK_ID];

export const getSpellbookId = (spellbookId) =>
  spellbookById[spellbookId] ? spellbookId : DEFAULT_SPELLBOOK_ID;

export const hasSpellbook = (spellbookId) =>
  Object.prototype.hasOwnProperty.call(spellbookById, spellbookId);

export const STARTER_OWNED_CHARACTER_PARTS = {
  hair: [DEFAULT_HAIR_ID, "blackShort", "ponytailBrown"],
  robe: [DEFAULT_ROBE_ID],
  aura: [DEFAULT_AURA_ID],
  spellbook: [NO_SPELLBOOK_ID, DEFAULT_SPELLBOOK_ID],
};

const CHARACTER_PART_CATALOGS = {
  hair: HAIR_PARTS,
  robe: ROBES,
  aura: AURAS,
  spellbook: SPELLBOOKS,
};

const DEFAULT_CHARACTER_PART_IDS = {
  hair: DEFAULT_HAIR_ID,
  robe: DEFAULT_ROBE_ID,
  aura: DEFAULT_AURA_ID,
  spellbook: DEFAULT_SPELLBOOK_ID,
};

const CHARACTER_PART_ID_GETTERS = {
  hair: getHairId,
  robe: getRobeId,
  aura: getAuraId,
  spellbook: getSpellbookId,
};

export const getOwnedCharacterParts = (studentData) => {
  const savedOwnedParts = studentData?.ownedCharacterParts || {};

  return Object.fromEntries(
    Object.entries(CHARACTER_PART_CATALOGS).map(([slot, parts]) => {
      const availableIds = new Set(parts.map((part) => part.id));
      const savedIds = Array.isArray(savedOwnedParts[slot])
        ? savedOwnedParts[slot]
        : [];
      const ownedIds = new Set([
        ...STARTER_OWNED_CHARACTER_PARTS[slot],
        ...savedIds.filter(
          (partId) =>
            typeof partId === "string" && availableIds.has(partId)
        ),
      ]);

      return [slot, [...ownedIds]];
    })
  );
};

export const getOwnedCharacterPartId = (studentData, slot, partId) => {
  const resolvedId = CHARACTER_PART_ID_GETTERS[slot](partId);
  const ownedParts = getOwnedCharacterParts(studentData);

  return ownedParts[slot].includes(resolvedId)
    ? resolvedId
    : DEFAULT_CHARACTER_PART_IDS[slot];
};

export const normalizeCharacterPartData = (studentData) => {
  if (!studentData) return studentData;

  const equippedParts =
    studentData.equippedParts &&
    typeof studentData.equippedParts === "object" &&
    !Array.isArray(studentData.equippedParts)
      ? studentData.equippedParts
      : {};

  return {
    ...studentData,
    ownedCharacterParts: getOwnedCharacterParts(studentData),
    equippedParts: {
      ...equippedParts,
      hairId: getOwnedCharacterPartId(
        studentData,
        "hair",
        equippedParts.hairId
      ),
      robeId: getOwnedCharacterPartId(
        studentData,
        "robe",
        equippedParts.robeId
      ),
      auraId: getOwnedCharacterPartId(
        studentData,
        "aura",
        equippedParts.auraId
      ),
      spellbookId: getOwnedCharacterPartId(
        studentData,
        "spellbook",
        equippedParts.spellbookId
      ),
    },
  };
};
