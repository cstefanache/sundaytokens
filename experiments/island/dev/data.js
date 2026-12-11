// Static tables: terrain, resources, food, recipes, goals, names.

export const T = { DEEP: 0, SHALLOW: 1, BEACH: 2, GRASS: 3, FOREST: 4, ROCK: 5, SWAMP: 6, FRESH: 7 };
export const TERRAIN_NAME = ["deep sea", "shallows", "beach", "grassland", "forest", "rocky hill", "swamp", "fresh water"];
// Walking cost multiplier per terrain; Infinity = impassable. Fresh water is wading.
export const TERRAIN_COST = [Infinity, Infinity, 1, 1, 1.5, 2, 2, 1.5];
export const TERRAIN_COLOR = [
  [11, 42, 74], [29, 95, 138], [217, 194, 122], [92, 154, 60],
  [47, 107, 46], [138, 131, 120], [77, 94, 58], [78, 195, 255],
];

// count: patches placed per 512×512 island (scaled by area for other sizes).
// cost: action points to gather; yield: items per gather; regen: ticks to regrow fully (0 = never).
export const RES = {
  berries:   { label: "berry thicket",  item: "berries",   cost: 2, yield: 3, max: 9,  regen: 40,  count: 16, biomes: [T.GRASS, T.FOREST], color: "#d0306a" },
  roots:     { label: "root patch",     item: "roots",     cost: 2, yield: 3, max: 12, regen: 30,  count: 12, biomes: [T.GRASS],           color: "#b07a3e" },
  coconuts:  { label: "coconut palms",  item: "coconuts",  cost: 3, yield: 2, max: 4,  regen: 160, count: 8,  biomes: [T.BEACH],           color: "#7a4a22" },
  shellfish: { label: "shellfish bed",  item: "shellfish", cost: 2, yield: 2, max: 6,  regen: 80,  count: 6,  biomes: [T.BEACH], nearSea: true, color: "#f6d2b0" },
  mushrooms: { label: "mushrooms",      item: "mushrooms", cost: 1, yield: 2, max: 5,  regen: 60,  count: 7,  biomes: [T.FOREST],          color: "#efe6cf" },
  eggs:      { label: "bird nests",     item: "eggs",      cost: 3, yield: 2, max: 4,  regen: 200, count: 3,  biomes: [T.ROCK], nearSea: true, color: "#ffffff", risk: 0.15 },
  wood:      { label: "deadwood",       item: "wood",      cost: 3, yield: 2, max: 20, regen: 400, count: 10, biomes: [T.FOREST],          color: "#6b4524" },
  stone:     { label: "loose stones",   item: "stone",     cost: 2, yield: 2, max: 30, regen: 0,   count: 6,  biomes: [T.ROCK],            color: "#c9c3b8" },
  fibre:     { label: "vines",          item: "fibre",     cost: 2, yield: 3, max: 10, regen: 60,  count: 8,  biomes: [T.SWAMP, T.FOREST], color: "#9fd45a" },
  flint:     { label: "flint outcrop",  item: "flint",     cost: 4, yield: 1, max: 5,  regen: 0,   count: 2,  biomes: [T.ROCK],            color: "#2b2f3a", fixedCount: true },
  flowers:   { label: "flower meadow",  item: "flowers",   cost: 1, yield: 2, max: 8,  regen: 50,  count: 8,  biomes: [T.GRASS],           color: "#ffd84a" },
  herbs:     { label: "healing herbs",  item: "herbs",     cost: 2, yield: 1, max: 4,  regen: 120, count: 4,  biomes: [T.SWAMP, T.FOREST], color: "#3fe0a0" },
  fish:      { label: "fishing spot",   item: "fish",      cost: 3, yield: 2, max: 8,  regen: 60,  count: 6,  biomes: [T.SHALLOW], needs: ["spear", "net"], color: "#b8e6ff" },
  // Never placed by the island: a finished garden building becomes one of these.
  garden:    { label: "garden",         item: "vegetables", cost: 2, yield: 3, max: 8, regen: 0,   count: 0,  biomes: [],                color: "#7fdc4a" },
};

// Tools that add to what one gather brings in.
export const TOOL_BONUS = { wood: { axe: 2 }, fibre: { knife: 1 }, roots: { knife: 1 }, herbs: { knife: 1 }, fish: { net: 1 } };

// Effects of eating one item. Cooked food (by a fire) doubles hunger relief.
export const FOOD = {
  berries:   { hunger: 14 },
  roots:     { hunger: 8 },
  coconuts:  { hunger: 18, thirst: 12 },
  shellfish: { hunger: 16 },
  mushrooms: { hunger: 12 },
  toadstools:{ hunger: 10, health: -25 },
  eggs:      { hunger: 22 },
  fish:      { hunger: 25 },
  vegetables:{ hunger: 14 },
};

// Things one castaway makes alone, in one go. `what` is the effect, shown in the menu.
export const RECIPES = {
  spear:     { label: "spear",       needs: { wood: 1, flint: 1 },          cost: 3, tool: true, what: "fish, and hit hard in a fight" },
  basket:    { label: "basket",      needs: { fibre: 3 },                   cost: 3, tool: true, what: "carry 6 more" },
  axe:       { label: "stone axe",   needs: { wood: 1, stone: 1, fibre: 1 }, cost: 3, tool: true, what: "more wood, faster building" },
  knife:     { label: "stone knife", needs: { stone: 2 },                   cost: 2, tool: true, what: "more fibre, roots and herbs" },
  net:       { label: "fishing net", needs: { fibre: 4 },                   cost: 3, tool: true, what: "catch more fish" },
  waterskin: { label: "waterskin",   needs: { fibre: 2, coconuts: 1 },      cost: 2, tool: true, what: "carry water" },
  club:      { label: "club",        needs: { wood: 2 },                    cost: 2, tool: true, what: "hit harder in a fight" },
  fire:      { label: "campfire",    needs: { wood: 3 }, requires: "flint", cost: 3, place: true },
};

// Built inside a camp, by anyone of its band, over several visits: materials are
// brought (from hands or the camp's store) and then `work` points of labour are spent.
// `grow`: how much the camp's land grows when it is finished (a distance on the 512 map).
export const BUILDINGS = {
  shelter:    { label: "shelter",      needs: { wood: 6, fibre: 2, stone: 2 }, work: 8,  grow: 4,  what: "a home: warm, safe sleep" },
  store:      { label: "store",        needs: { wood: 4, fibre: 2 },           work: 6,  grow: 4,  what: "keeps the band's food and materials" },
  rack:       { label: "drying rack",  needs: { wood: 3, fibre: 2 },           work: 4,  grow: 2,  what: "smokes food like a fire that never goes out" },
  garden:     { label: "garden",       needs: { roots: 3, wood: 2 },           work: 6,  grow: 4,  what: "grows vegetables in the camp" },
  palisade:   { label: "palisade",     needs: { wood: 10, fibre: 3 },          work: 12, grow: 0,  what: "a wall: the camp is easier to defend" },
  watchtower: { label: "watchtower",   needs: { wood: 6, stone: 3, fibre: 2 }, work: 8,  grow: 6,  what: "warns the band when outsiders come in" },
  totem:      { label: "totem",        needs: { wood: 2, stone: 2 },           work: 3,  grow: 10, what: "marks the camp's land, which grows" },
};

export const TOOLS = new Set(Object.keys(RECIPES).filter((k) => RECIPES[k].tool));
// Carried, but weighs nothing: sips of water in a waterskin.
export const WEIGHTLESS = new Set(["water"]);

// What the sim calls an item. Poisonous mushrooms only look poisonous to sharp sims.
export function itemName(item, sim) {
  if (item === "toadstools") return sim && sim.traits.wits >= 6 ? "toadstools (poisonous)" : "mushrooms";
  if (item === "water") return "drinks of water";
  return item;
}

export const GOALS = [
  { id: "explorer",   text: "see every corner of the island" },
  { id: "builder",    text: "build a shelter of my own" },
  { id: "hoarder",    text: "own more flint than anyone" },
  { id: "fisher",     text: "become the best fisher on the island" },
  { id: "healer",     text: "gather healing herbs and keep people alive" },
  { id: "toolmaker",  text: "make the first tools on the island" },
  { id: "firekeeper", text: "keep a fire burning every night" },
  { id: "leader",     text: "have others follow me", social: true },
  { id: "protector",  text: "keep my friends alive", social: true },
  { id: "trader",     text: "make good trades with everyone", social: true },
];

export const TRAITS = ["strength", "agility", "wits", "temper", "generosity", "sociability", "courage"];
export const TRAIT_WORDS = {
  strength:    ["weak", "strong"],
  agility:     ["slow on my feet", "quick on my feet"],
  wits:        ["not very sharp", "sharp-witted"],
  temper:      ["calm", "quick-tempered"],
  generosity:  ["selfish", "generous"],
  sociability: ["a loner", "sociable"],
  courage:     ["timid", "brave"],
};

export const NAMES = [
  "Ari", "Bex", "Cato", "Dara", "Eli", "Fen", "Gus", "Hana", "Ivo", "Juno", "Kai", "Lio", "Mara", "Nell",
  "Oto", "Pia", "Quin", "Rhea", "Sol", "Tor", "Uma", "Vik", "Wren", "Xan", "Yara", "Zed", "Ada", "Bo",
  "Cleo", "Dex", "Esme", "Finn", "Gia", "Hugo", "Iris", "Jem", "Kira", "Lars", "Mina", "Nico", "Opal",
  "Pax", "Rory", "Suki", "Teo", "Una", "Vera", "Wes", "Yuki", "Zara", "Ansel", "Brin", "Coral", "Dune",
  "Ember", "Gale", "Hollis", "Isla", "Jory", "Koa", "Lumi", "Moss", "Noor", "Orrin", "Perrin", "Reed",
  "Sage", "Tamsin", "Ula", "Vale", "Willa", "Arlo", "Bree", "Corin", "Delia", "Emrys", "Faye", "Greer",
];

export const SKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#a0662f"];

const ROLE = ["sailor", "ship's cook", "cartographer", "fisher", "merchant", "stowaway", "carpenter", "soldier", "botanist", "deckhand", "surgeon", "musician"];
const FATE = [
  "lost everything in the storm",
  "was thrown overboard when the mast broke",
  "swam ashore clutching a plank",
  "woke up on the sand with no memory of the wreck",
  "still believes a rescue ship is coming",
  "was the only one awake when the ship hit the reef",
];
export function backstory(rng) {
  const a = rng.pick(["A former", "An old", "A young", "A seasick"]);
  return `${a} ${rng.pick(ROLE)} who ${rng.pick(FATE)}.`;
}
