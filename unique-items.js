// Classic Diablo unique equipment, in the original table order.
// qlvl is the minimum unique level. Scripted quest rewards retain their table value of 1.
// worth is the original gold value.
// maxDur is zero for jewelry and -1 for indestructible gear. Staff counts are capacities.
// The game caps elemental resistance at 75%. Ranges with “to” describe rolled properties.
// Item data, original effects and quest history
// https://github.com/diasurgical/DevilutionX/tree/3a9cfb07c459aa4cd53486a02777565eb84e69eb/assets/txtdata/items
// https://github.com/diasurgical/devilution/blob/b30d45557f8f6f2610e7da6782c56bf624a8e926/Source/itemdat.cpp
// https://wheybags.gitlab.io/jarulfs-guide/#properties-of-unique-items
// https://wheybags.gitlab.io/jarulfs-guide/#unfindable-unique-items-in-multi-player
const UNIQUE_ITEMS = [
  {
    id: "butchers-cleaver", name: "The Butcher's Cleaver",
    base: "Cleaver", family: "Axe", maxDur: 10, worth: 3650, qlvl: 1,
    powers: ["+10 Strength", "4–24 damage", "Durability 10"],
    quest: "The Butcher",
  },
  {
    id: "undead-crown", name: "The Undead Crown",
    base: "Crown", family: "Helm", maxDur: 50, worth: 16650, qlvl: 1,
    powers: ["Steals up to 12.5% life on hit", "Armor Class 8"],
    quest: "The Curse of King Leoric",
  },
  {
    id: "empyrean-band", name: "Empyrean Band",
    base: "Ring", family: "Ring", maxDur: 0, worth: 8000, qlvl: 1,
    powers: ["+2 to all attributes", "+20% light radius", "Fast hit recovery", "Halves damage from traps"],
    quest: "The Magic Rock",
  },
  {
    id: "optic-amulet", name: "Optic Amulet",
    base: "Amulet", family: "Amulet", maxDur: 0, worth: 9750, qlvl: 1,
    powers: ["+20% light radius", "+20% lightning resistance", "Damage taken reduced by 1", "+5 Magic"],
    quest: "Halls of the Blind",
  },
  {
    id: "ring-of-truth", name: "Ring of Truth",
    base: "Ring", family: "Ring", maxDur: 0, worth: 9100, qlvl: 1,
    powers: ["+10 Life", "Damage taken reduced by 1", "+10% to all resistances"],
    quest: "Poisoned Water Supply",
  },
  {
    id: "harlequin-crest", name: "Harlequin Crest",
    base: "Cap", family: "Helm", maxDur: 15, worth: 4000, qlvl: 1,
    powers: ["-3 Armor Class", "Damage taken reduced by 1", "+2 to all attributes", "+7 Life", "+7 Mana"],
    quest: "Ogden's Sign",
  },
  {
    id: "veil-of-steel", name: "Veil of Steel",
    base: "Great Helm", family: "Helm", maxDur: 60, worth: 63800, qlvl: 1,
    powers: ["+50% to all resistances", "-20% light radius", "+60% armor", "-30 Mana", "+15 Strength", "+15 Vitality"],
    quest: "Lachdanan",
  },
  {
    id: "arkaines-valor", name: "Arkaine's Valor",
    base: "Ring Mail", family: "Armor", maxDur: 40, worth: 42000, qlvl: 1,
    powers: ["Armor Class 25", "+10 Vitality", "Damage taken reduced by 3", "Fastest hit recovery"],
    quest: "Valor",
  },
  {
    id: "griswolds-edge", name: "Griswold's Edge",
    base: "Broad Sword", family: "Sword", maxDur: 50, worth: 42000, qlvl: 1,
    powers: ["Adds 1–10 fire damage", "+25% chance to hit", "Fast attack", "Knocks targets back", "+20 Mana", "-20 Life"],
    quest: "Anvil of Fury",
  },
  {
    id: "lightforge", name: "Lightforge",
    base: "Mace", family: "Mace", maxDur: -1, worth: 26675, qlvl: 1,
    powers: ["+40% light radius", "+150% damage", "+25% chance to hit", "Adds 10–20 fire damage", "Indestructible", "+8 to all attributes"],
    note: "In the original single-player game, Lightforge could follow two other unique maces in one session. Jarulf recorded that it could change into another item after reloading.",
  },
  {
    id: "rift-bow", name: "The Rift Bow",
    base: "Short Bow", family: "Bow", maxDur: 30, worth: 1800, qlvl: 1,
    powers: ["Arrows fly at random speeds", "+2 damage", "-3 Dexterity"],
  },
  {
    id: "needler", name: "The Needler",
    base: "Short Bow", family: "Bow", maxDur: 30, worth: 8900, qlvl: 2,
    powers: ["+50% chance to hit", "1–3 damage", "Fast attack"],
  },
  {
    id: "celestial-bow", name: "The Celestial Bow",
    base: "Long Bow", family: "Bow", maxDur: 35, worth: 1200, qlvl: 2,
    powers: ["No Strength requirement", "+2 damage", "Armor Class 5"],
  },
  {
    id: "deadly-hunter", name: "Deadly Hunter",
    base: "Composite Bow", family: "Bow", maxDur: 45, worth: 8750, qlvl: 3,
    powers: ["Triple damage against demons", "+20% chance to hit", "-5 Magic"],
    note: "The original bow lists the demon bonus, although the game only applies it in melee.",
  },
  {
    id: "bow-of-the-dead", name: "Bow of the Dead",
    base: "Composite Bow", family: "Bow", maxDur: 30, worth: 2500, qlvl: 5,
    powers: ["+10% chance to hit", "+4 Dexterity", "-3 Vitality", "-20% light radius", "Durability 30"],
  },
  {
    id: "blackoak-bow", name: "The Blackoak Bow",
    base: "Long Bow", family: "Bow", maxDur: 35, worth: 2500, qlvl: 5,
    powers: ["+10 Dexterity", "-10 Vitality", "+50% damage", "-10% light radius"],
  },
  {
    id: "flamedart", name: "Flamedart",
    base: "Hunter's Bow", family: "Bow", maxDur: 40, worth: 14250, qlvl: 10,
    powers: ["Adds 1–6 fire damage on arrows", "+20% chance to hit", "+40% fire resistance"],
  },
  {
    id: "fleshstinger", name: "Fleshstinger",
    base: "Long Bow", family: "Bow", maxDur: 37, worth: 16500, qlvl: 13,
    powers: ["+15 Dexterity", "+40% chance to hit", "+80% damage", "+6% durability"],
  },
  {
    id: "windforce", name: "Windforce",
    base: "Long War Bow", family: "Bow", maxDur: 60, worth: 37750, qlvl: 17,
    powers: ["+5 Strength", "+200% damage", "Knocks targets back"],
  },
  {
    id: "eaglehorn", name: "Eaglehorn",
    base: "Long Battle Bow", family: "Bow", maxDur: -1, worth: 42500, qlvl: 26,
    powers: ["+20 Dexterity", "+50% chance to hit", "+100% damage", "Indestructible"],
  },
  {
    id: "gonnagals-dirk", name: "Gonnagal's Dirk",
    base: "Dagger", family: "Dagger", maxDur: 16, worth: 7040, qlvl: 1,
    powers: ["-5 Dexterity", "+4 damage", "Fast attack", "+25% fire resistance"],
  },
  {
    id: "defender", name: "The Defender",
    base: "Sabre", family: "Sword", maxDur: 45, worth: 2000, qlvl: 1,
    powers: ["Armor Class 5", "+5 Vitality", "-5% chance to hit"],
  },
  {
    id: "gryphons-claw", name: "Gryphon's Claw",
    base: "Falchion", family: "Sword", maxDur: 20, worth: 1000, qlvl: 1,
    powers: ["+100% damage", "-2 Magic", "-5 Dexterity"],
  },
  {
    id: "black-razor", name: "Black Razor",
    base: "Dagger", family: "Dagger", maxDur: 5, worth: 2000, qlvl: 1,
    powers: ["+150% damage", "+2 Vitality", "Durability 5"],
  },
  {
    id: "gibbous-moon", name: "Gibbous Moon",
    base: "Broad Sword", family: "Sword", maxDur: 50, worth: 6660, qlvl: 2,
    powers: ["+2 to all attributes", "+25% damage", "+15 Mana", "-30% light radius"],
  },
  {
    id: "ice-shank", name: "Ice Shank",
    base: "Long Sword", family: "Sword", maxDur: 15, worth: 5250, qlvl: 3,
    powers: ["+40% fire resistance", "Durability 15", "+5 to +10 Strength"],
  },
  {
    id: "executioners-blade", name: "The Executioner's Blade",
    base: "Falchion", family: "Sword", maxDur: 60, worth: 7080, qlvl: 3,
    powers: ["+150% damage", "-10 Life", "-10% light radius", "+200% durability"],
  },
  {
    id: "bonesaw", name: "The Bonesaw",
    base: "Claymore", family: "Sword", maxDur: 36, worth: 4400, qlvl: 6,
    powers: ["+10 damage", "+10 Strength", "-5 Magic", "-5 Dexterity", "+10 Life", "-10 Mana"],
  },
  {
    id: "shadowhawk", name: "Shadowhawk",
    base: "Broad Sword", family: "Sword", maxDur: 50, worth: 13750, qlvl: 8,
    powers: ["-20% light radius", "5% life stolen on hit", "+15% chance to hit", "+5% to all resistances"],
  },
  {
    id: "wizardspike", name: "Wizardspike",
    base: "Dagger", family: "Dagger", maxDur: 16, worth: 12920, qlvl: 11,
    powers: ["+15 Magic", "+35 Mana", "+25% chance to hit", "+15% to all resistances"],
  },
  {
    id: "lightsabre", name: "Lightsabre",
    base: "Sabre", family: "Sword", maxDur: 45, worth: 19150, qlvl: 13,
    powers: ["+20% light radius", "Adds 1–10 lightning damage", "+20% chance to hit", "+50% lightning resistance"],
  },
  {
    id: "falcons-talon", name: "The Falcon's Talon",
    base: "Scimitar", family: "Sword", maxDur: 28, worth: 7867, qlvl: 15,
    powers: ["Fastest attack", "+20% chance to hit", "-33% damage", "+10 Dexterity"],
  },
  {
    id: "inferno", name: "Inferno",
    base: "Long Sword", family: "Sword", maxDur: 40, worth: 34600, qlvl: 17,
    powers: ["Adds 2–12 fire damage", "+30% light radius", "+20 Mana", "+75% fire resistance (maximum)"],
  },
  {
    id: "doombringer", name: "Doombringer",
    base: "Bastard Sword", family: "Sword", maxDur: 60, worth: 18250, qlvl: 19,
    powers: ["+25% chance to hit", "+250% damage", "-5 to all attributes", "-25 Life", "-20% light radius"],
  },
  {
    id: "grizzly", name: "The Grizzly",
    base: "Two-Handed Sword", family: "Sword", maxDur: 150, worth: 50000, qlvl: 23,
    powers: ["+20 Strength", "-5 Vitality", "+200% damage", "Knocks targets back", "+100% durability"],
  },
  {
    id: "grandfather", name: "The Grandfather",
    base: "Great Sword", family: "Sword", maxDur: 100, worth: 119800, qlvl: 27,
    powers: ["Can be wielded one-handed", "+5 to all attributes", "+20% chance to hit", "+70% damage", "+20 Life"],
  },
  {
    id: "mangler", name: "The Mangler",
    base: "Large Axe", family: "Axe", maxDur: 40, worth: 2850, qlvl: 2,
    powers: ["+200% damage", "-5 Dexterity", "-5 Magic", "-10 Mana"],
    note: "In classic single player, Sharp Beak had to appear earlier in the same game before The Mangler could drop.",
  },
  {
    id: "sharp-beak", name: "Sharp Beak",
    base: "Large Axe", family: "Axe", maxDur: 40, worth: 2850, qlvl: 2,
    powers: ["+20 Life", "-10 Magic", "-10 Mana"],
  },
  {
    id: "bloodslayer", name: "Bloodslayer",
    base: "Broad Axe", family: "Axe", maxDur: 50, worth: 2500, qlvl: 3,
    powers: ["+100% damage", "Triple damage against demons", "-5 to all attributes", "-1 to all spell levels"],
  },
  {
    id: "celestial-axe", name: "The Celestial Axe",
    base: "Battle Axe", family: "Axe", maxDur: 60, worth: 14100, qlvl: 4,
    powers: ["No Strength requirement", "+15% chance to hit", "+15 Life", "-15 Strength"],
  },
  {
    id: "wicked-axe", name: "Wicked Axe",
    base: "Large Axe", family: "Axe", maxDur: -1, worth: 31150, qlvl: 5,
    powers: ["+30% chance to hit", "+10 Dexterity", "-10 Vitality", "Damage taken reduced by 1 to 6", "Indestructible"],
  },
  {
    id: "stonecleaver", name: "Stonecleaver",
    base: "Broad Axe", family: "Axe", maxDur: 50, worth: 23900, qlvl: 7,
    powers: ["+30 Life", "+20% chance to hit", "+50% damage", "+40% lightning resistance"],
  },
  {
    id: "aguinaras-hatchet", name: "Aguinara's Hatchet",
    base: "Small Axe", family: "Axe", maxDur: 24, worth: 24800, qlvl: 12,
    powers: ["+1 to all spell levels", "+10 Magic", "+75% magic resistance (maximum)"],
  },
  {
    id: "hellslayer", name: "Hellslayer",
    base: "Battle Axe", family: "Axe", maxDur: 60, worth: 26200, qlvl: 15,
    powers: ["+8 Strength", "+8 Vitality", "+100% damage", "+25 Life", "-25 Mana"],
  },
  {
    id: "messerschmidts-reaver", name: "Messerschmidt's Reaver",
    base: "Great Axe", family: "Axe", maxDur: 75, worth: 58000, qlvl: 25,
    powers: ["+200% damage", "+15 damage", "+5 to all attributes", "-50 Life", "Adds 2–12 fire damage"],
  },
  {
    id: "crackrust", name: "Crackrust",
    base: "Mace", family: "Mace", maxDur: -1, worth: 11375, qlvl: 1,
    powers: ["+2 to all attributes", "Indestructible", "+15% to all resistances", "+50% damage", "-1 to all spell levels"],
  },
  {
    id: "hammer-of-jholm", name: "Hammer of Jholm",
    base: "Maul", family: "Mace", maxDur: -1, worth: 8700, qlvl: 1,
    powers: ["+4% to +10% damage", "Indestructible", "+3 Strength", "+15% chance to hit"],
  },
  {
    id: "civerbs-cudgel", name: "Civerb's Cudgel",
    base: "Mace", family: "Mace", maxDur: 32, worth: 2000, qlvl: 1,
    powers: ["Triple damage against demons", "-5 Dexterity", "-2 Magic"],
  },
  {
    id: "celestial-star", name: "The Celestial Star",
    base: "Flail", family: "Mace", maxDur: 36, worth: 7810, qlvl: 2,
    powers: ["No Strength requirement", "+20% light radius", "+10 damage", "-8 Armor Class"],
  },
  {
    id: "baranars-star", name: "Baranar's Star",
    base: "Morning Star", family: "Mace", maxDur: 60, worth: 6850, qlvl: 5,
    powers: ["+12% chance to hit", "+80% damage", "Quick attack", "+4 Vitality", "-4 Dexterity", "Durability 60"],
  },
  {
    id: "gnarled-root", name: "Gnarled Root",
    base: "Spiked Club", family: "Mace", maxDur: 20, worth: 9820, qlvl: 9,
    powers: ["+20% chance to hit", "+300% damage", "+10 Dexterity", "+5 Magic", "+10% to all resistances", "-10 Armor Class"],
    note: "In Diablo, both a Spiked Club and a Club can bear this name.",
  },
  {
    id: "cranium-basher", name: "The Cranium Basher",
    base: "Maul", family: "Mace", maxDur: -1, worth: 36500, qlvl: 12,
    powers: ["+20 damage", "+15 Strength", "Indestructible", "-150 Mana", "+5% to all resistances"],
  },
  {
    id: "schaefers-hammer", name: "Schaefer's Hammer",
    base: "War Hammer", family: "Mace", maxDur: 50, worth: 56125, qlvl: 16,
    powers: ["-100% damage", "Adds 1–50 lightning damage", "+50 Life", "+30% chance to hit", "+75% lightning resistance (maximum)", "+10% light radius"],
  },
  {
    id: "dreamflange", name: "Dreamflange",
    base: "Mace", family: "Mace", maxDur: 32, worth: 26450, qlvl: 26,
    powers: ["+30 Magic", "+50 Mana", "+50% magic resistance", "+20% light radius", "+1 to all spell levels"],
  },
  {
    id: "staff-of-shadows", name: "Staff of Shadows",
    base: "Long Staff", family: "Staff", maxDur: 35, worth: 1250, qlvl: 2,
    powers: ["-10 Magic", "+10% chance to hit", "+60% damage", "-20% light radius", "Quick attack"],
  },
  {
    id: "immolator", name: "Immolator",
    base: "Long Staff", family: "Staff", maxDur: 35, worth: 3900, qlvl: 4,
    powers: ["+20% fire resistance", "Adds 4 fire damage", "+10 Mana", "-5 Vitality"],
  },
  {
    id: "storm-spire", name: "Storm Spire",
    base: "War Staff", family: "Staff", maxDur: 75, worth: 22500, qlvl: 8,
    powers: ["+50% lightning resistance", "Adds 2–8 lightning damage", "+10 Strength", "-10 Magic"],
  },
  {
    id: "gleamsong", name: "Gleamsong",
    base: "Short Staff", family: "Staff", maxDur: 25, worth: 6520, qlvl: 8,
    powers: ["+25 Mana", "-3 Strength", "-3 Vitality", "Phasing (76 max charges)"],
  },
  {
    id: "thundercall", name: "Thundercall",
    base: "Composite Staff", family: "Staff", maxDur: 45, worth: 22250, qlvl: 14,
    powers: ["+35% chance to hit", "Adds 1–10 lightning damage", "Lightning (76 max charges)", "+30% lightning resistance", "+20% light radius"],
  },
  {
    id: "protector", name: "The Protector",
    base: "Short Staff", family: "Staff", maxDur: 25, worth: 17240, qlvl: 16,
    powers: ["+5 Vitality", "Damage taken reduced by 5", "Armor Class 40", "Healing (86 max charges)", "Returns 1–3 damage to the attacker"],
  },
  {
    id: "najs-puzzler", name: "Naj's Puzzler",
    base: "Long Staff", family: "Staff", maxDur: 35, worth: 34000, qlvl: 18,
    powers: ["+20 Magic", "+10 Dexterity", "+20% to all resistances", "Teleport (57 max charges)", "-25 Life"],
  },
  {
    id: "mindcry", name: "Mindcry",
    base: "Quarter Staff", family: "Staff", maxDur: 55, worth: 41500, qlvl: 20,
    powers: ["+15 Magic", "Guardian (69 max charges)", "+15% to all resistances", "+1 to all spell levels"],
  },
  {
    id: "rod-of-onan", name: "Rod of Onan",
    base: "War Staff", family: "Staff", maxDur: 75, worth: 44167, qlvl: 22,
    powers: ["Golem (50 max charges)", "+100% damage", "+5 to all attributes"],
  },
  {
    id: "helm-of-spirits", name: "Helm of Spirits",
    base: "Helm", family: "Helm", maxDur: 30, worth: 7525, qlvl: 1,
    powers: ["5% life stolen on hit"],
    note: "The original game spells this name “Helm of Sprits”.",
  },
  {
    id: "thinking-cap", name: "Thinking Cap",
    base: "Skull Cap", family: "Helm", maxDur: 1, worth: 2020, qlvl: 6,
    powers: ["+30 Mana", "+2 to all spell levels", "+20% to all resistances", "Durability 1"],
  },
  {
    id: "overlords-helm", name: "OverLord's Helm",
    base: "Helm", family: "Helm", maxDur: 15, worth: 12500, qlvl: 7,
    powers: ["+20 Strength", "+15 Dexterity", "+5 Vitality", "-20 Magic", "Durability 15"],
  },
  {
    id: "fools-crest", name: "Fool's Crest",
    base: "Helm", family: "Helm", maxDur: 30, worth: 10150, qlvl: 12,
    powers: ["-4 to all attributes", "+100 Life", "Damage taken increased by 1 to 6", "Returns 1–3 damage to the attacker"],
  },
  {
    id: "gotterdamerung", name: "Gotterdamerung",
    base: "Great Helm", family: "Helm", maxDur: 60, worth: 54900, qlvl: 21,
    powers: ["+20 to all attributes", "Armor Class 60", "Damage taken reduced by 4", "Sets all resistances to zero", "-40% light radius"],
  },
  {
    id: "royal-circlet", name: "Royal Circlet",
    base: "Crown", family: "Helm", maxDur: 40, worth: 24875, qlvl: 27,
    powers: ["+10 to all attributes", "+40 Mana", "Armor Class 40", "+10% light radius"],
  },
  {
    id: "torn-flesh-of-souls", name: "Torn Flesh of Souls",
    base: "Rags", family: "Armor", maxDur: -1, worth: 4825, qlvl: 2,
    powers: ["Armor Class 8", "+10 Vitality", "Damage taken reduced by 1", "Indestructible"],
  },
  {
    id: "gladiators-bane", name: "The Gladiator's Bane",
    base: "Studded Leather Armor", family: "Armor", maxDur: 135, worth: 3450, qlvl: 6,
    powers: ["Armor Class 25", "Damage taken reduced by 2", "+200% durability", "-3 to all attributes"],
  },
  {
    id: "rainbow-cloak", name: "The Rainbow Cloak",
    base: "Cloak", family: "Armor", maxDur: 27, worth: 4900, qlvl: 2,
    powers: ["Armor Class 10", "+1 to all attributes", "+10% to all resistances", "+5 Life", "+50% durability"],
  },
  {
    id: "leather-of-aut", name: "Leather of Aut",
    base: "Leather Armor", family: "Armor", maxDur: -1, worth: 10550, qlvl: 4,
    powers: ["Armor Class 15", "+5 Strength", "-5 Magic", "+5 Dexterity", "Indestructible"],
  },
  {
    id: "wisdoms-wrap", name: "Wisdom's Wrap",
    base: "Robe", family: "Armor", maxDur: 24, worth: 6200, qlvl: 5,
    powers: ["+5 Magic", "+10 Mana", "+25% lightning resistance", "Armor Class 15", "Damage taken reduced by 1"],
  },
  {
    id: "sparking-mail", name: "Sparking Mail",
    base: "Chain Mail", family: "Armor", maxDur: 55, worth: 15750, qlvl: 9,
    powers: ["Armor Class 30", "Adds 1–10 lightning damage"],
  },
  {
    id: "scavenger-carapace", name: "Scavenger Carapace",
    base: "Breast Plate", family: "Armor", maxDur: 80, worth: 14000, qlvl: 13,
    powers: ["Damage taken reduced by 15", "-30 Armor Class", "+5 Dexterity", "+40% lightning resistance"],
  },
  {
    id: "nightscape", name: "Nightscape",
    base: "Cape", family: "Armor", maxDur: 12, worth: 11600, qlvl: 16,
    powers: ["Faster hit recovery", "-40% light radius", "Armor Class 15", "+3 Dexterity", "+20% to all resistances"],
  },
  {
    id: "najs-light-plate", name: "Naj's Light Plate",
    base: "Plate Mail", family: "Armor", maxDur: 75, worth: 78700, qlvl: 19,
    powers: ["No Strength requirement", "+5 Magic", "+20 Mana", "+20% to all resistances", "+1 to all spell levels"],
  },
  {
    id: "demonspike-coat", name: "Demonspike Coat",
    base: "Full Plate Mail", family: "Armor", maxDur: -1, worth: 251175, qlvl: 25,
    powers: ["Armor Class 100", "Damage taken reduced by 6", "+10 Strength", "Indestructible", "+50% fire resistance"],
  },
  {
    id: "deflector", name: "The Deflector",
    base: "Buckler", family: "Shield", maxDur: 16, worth: 1500, qlvl: 1,
    powers: ["Armor Class 7", "+10% to all resistances", "-20% damage", "-5% chance to hit"],
  },
  {
    id: "split-skull-shield", name: "Split Skull Shield",
    base: "Buckler", family: "Shield", maxDur: 15, worth: 2025, qlvl: 1,
    powers: ["Armor Class 10", "+10 Life", "+2 Strength", "-10% light radius", "Durability 15"],
  },
  {
    id: "dragons-breach", name: "Dragon's Breach",
    base: "Kite Shield", family: "Shield", maxDur: -1, worth: 19200, qlvl: 2,
    powers: ["+25% fire resistance", "+5 Strength", "Armor Class 20", "-5 Magic", "Indestructible"],
  },
  {
    id: "blackoak-shield", name: "Blackoak Shield",
    base: "Small Shield", family: "Shield", maxDur: 60, worth: 5725, qlvl: 4,
    powers: ["+10 Dexterity", "-10 Vitality", "Armor Class 18", "-10% light radius", "+150% durability"],
  },
  {
    id: "holy-defender", name: "Holy Defender",
    base: "Large Shield", family: "Shield", maxDur: 96, worth: 13800, qlvl: 10,
    powers: ["Armor Class 15", "Damage taken reduced by 2", "+20% fire resistance", "+200% durability", "Fast block"],
  },
  {
    id: "stormshield", name: "Stormshield",
    base: "Gothic Shield", family: "Shield", maxDur: -1, worth: 49000, qlvl: 24,
    powers: ["Armor Class 40", "Damage taken increased by 4", "+10 Strength", "Indestructible", "Fast block"],
    note: "In Diablo, both a Gothic Shield and a Tower Shield can bear this name.",
  },
  {
    id: "bramble", name: "Bramble",
    base: "Ring", family: "Ring", maxDur: 0, worth: 1000, qlvl: 1,
    powers: ["-2 to all attributes", "+3 damage", "+10 Mana"],
  },
  {
    id: "ring-of-regha", name: "Ring of Regha",
    base: "Ring", family: "Ring", maxDur: 0, worth: 4175, qlvl: 1,
    powers: ["+10 Magic", "+10% magic resistance", "+10% light radius", "-3 Strength", "-3 Dexterity"],
  },
  {
    id: "bleeder", name: "The Bleeder",
    base: "Ring", family: "Ring", maxDur: 0, worth: 8500, qlvl: 2,
    powers: ["+20% magic resistance", "+30 Mana", "-10 Life"],
  },
  {
    id: "constricting-ring", name: "Constricting Ring",
    base: "Ring", family: "Ring", maxDur: 0, worth: 62000, qlvl: 5,
    powers: ["+75% to all resistances", "Drains 1.25 Life per second in the dungeon"],
  },
  {
    id: "ring-of-engagement", name: "Ring of Engagement",
    base: "Ring", family: "Ring", maxDur: 0, worth: 12476, qlvl: 11,
    powers: ["Damage taken reduced by 1 to 2", "Returns 1–3 damage to the attacker", "Armor Class 5", "Ignores 4 to 12 points of target armor"],
  },
];
