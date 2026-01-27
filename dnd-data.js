// D&D 5e SRD data - skills, cantrips, and spells (PHB/SRD)
// Custom lists are stored in appState and merged at runtime.

// D&D 5e Class definitions with spell lists and features
const DND_CLASSES = {
    'Barbarian': {
        hitDie: 'd12',
        spellcaster: false,
        spellcastingAbility: '',
        cantrips: [],
        spellLevels: [],
        skillChoices: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'],
        savingThrows: ['STR', 'CON'],
        color: '#e24a4a' // Red rage theme
    },
    'Bard': {
        hitDie: 'd8',
        spellcaster: true,
        spellcastingAbility: 'cha',
        cantrips: ['Dancing Lights', 'Friends', 'Light', 'Mage Hand', 'Mending', 'Message', 'Minor Illusion', 'Prestidigitation', 'True Strike', 'Vicious Mockery'],
        spellLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        skillChoices: ['any'],
        savingThrows: ['DEX', 'CHA'],
        color: '#9b59b6' // Purple artistic theme
    },
    'Cleric': {
        hitDie: 'd8',
        spellcaster: true,
        spellcastingAbility: 'wis',
        cantrips: ['Guidance', 'Light', 'Mending', 'Resistance', 'Sacred Flame', 'Spare the Dying', 'Thaumaturgy', 'Toll the Dead', 'Word of Radiance'],
        spellLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        skillChoices: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'],
        savingThrows: ['WIS', 'CHA'],
        color: '#f1c40f' // Gold divine theme
    },
    'Druid': {
        hitDie: 'd8',
        spellcaster: true,
        spellcastingAbility: 'wis',
        cantrips: ['Druidcraft', 'Guidance', 'Mending', 'Poison Spray', 'Produce Flame', 'Resistance', 'Shillelagh', 'Thorn Whip'],
        spellLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        skillChoices: ['Arcana', 'Animal Handling', 'Insight', 'Medicine', 'Nature', 'Perception', 'Religion', 'Survival'],
        savingThrows: ['INT', 'WIS'],
        color: '#27ae60' // Green nature theme
    },
    'Fighter': {
        hitDie: 'd10',
        spellcaster: false,
        spellcastingAbility: '',
        cantrips: [],
        spellLevels: [],
        skillChoices: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Perception', 'Survival'],
        savingThrows: ['STR', 'CON'],
        color: '#7f8c8d' // Steel gray theme
    },
    'Monk': {
        hitDie: 'd8',
        spellcaster: false,
        spellcastingAbility: '',
        cantrips: [],
        spellLevels: [],
        skillChoices: ['Acrobatics', 'Athletics', 'History', 'Insight', 'Religion', 'Stealth'],
        savingThrows: ['STR', 'DEX'],
        color: '#d4a574' // Tan/bronze ki theme
    },
    'Paladin': {
        hitDie: 'd10',
        spellcaster: true,
        spellcastingAbility: 'cha',
        cantrips: [],
        spellLevels: [1, 2, 3, 4, 5],
        skillChoices: ['Athletics', 'Insight', 'Intimidation', 'Medicine', 'Persuasion', 'Religion'],
        savingThrows: ['WIS', 'CHA'],
        color: '#3498db' // Blue holy theme
    },
    'Ranger': {
        hitDie: 'd10',
        spellcaster: true,
        spellcastingAbility: 'wis',
        cantrips: [],
        spellLevels: [1, 2, 3, 4, 5],
        skillChoices: ['Animal Handling', 'Athletics', 'Insight', 'Investigation', 'Nature', 'Perception', 'Stealth', 'Survival'],
        savingThrows: ['STR', 'DEX'],
        color: '#2d5a27' // Forest green theme
    },
    'Rogue': {
        hitDie: 'd8',
        spellcaster: false,
        spellcastingAbility: '',
        cantrips: [],
        spellLevels: [],
        skillChoices: ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Performance', 'Persuasion', 'Sleight of Hand', 'Stealth'],
        savingThrows: ['DEX', 'INT'],
        color: '#2c3e50' // Dark shadow theme
    },
    'Sorcerer': {
        hitDie: 'd6',
        spellcaster: true,
        spellcastingAbility: 'cha',
        cantrips: ['Acid Splash', 'Blade Ward', 'Chill Touch', 'Dancing Lights', 'Fire Bolt', 'Friends', 'Light', 'Mage Hand', 'Mending', 'Message', 'Minor Illusion', 'Poison Spray', 'Prestidigitation', 'Ray of Frost', 'Shocking Grasp', 'True Strike'],
        spellLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        skillChoices: ['Arcana', 'Deception', 'Insight', 'Intimidation', 'Persuasion', 'Religion'],
        savingThrows: ['CON', 'CHA'],
        color: '#e74c3c' // Red/orange chaos magic theme
    },
    'Warlock': {
        hitDie: 'd8',
        spellcaster: true,
        spellcastingAbility: 'cha',
        cantrips: ['Blade Ward', 'Chill Touch', 'Eldritch Blast', 'Friends', 'Mage Hand', 'Minor Illusion', 'Poison Spray', 'Prestidigitation', 'True Strike'],
        spellLevels: [1, 2, 3, 4, 5],
        skillChoices: ['Arcana', 'Deception', 'History', 'Intimidation', 'Investigation', 'Nature', 'Religion'],
        savingThrows: ['WIS', 'CHA'],
        color: '#8e44ad' // Dark purple pact theme
    },
    'Wizard': {
        hitDie: 'd6',
        spellcaster: true,
        spellcastingAbility: 'int',
        cantrips: ['Acid Splash', 'Blade Ward', 'Chill Touch', 'Dancing Lights', 'Fire Bolt', 'Friends', 'Light', 'Mage Hand', 'Mending', 'Message', 'Minor Illusion', 'Poison Spray', 'Prestidigitation', 'Ray of Frost', 'Shocking Grasp', 'True Strike'],
        spellLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        skillChoices: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Religion'],
        savingThrows: ['INT', 'WIS'],
        color: '#2980b9' // Blue arcane theme
    }
};

// D&D 5e Conditions with visual icons and animations
const DND_CONDITIONS = [
    { id: 'blinded', name: 'Blinded', icon: '🚫', animation: 'pulse' },
    { id: 'charmed', name: 'Charmed', icon: '💕', animation: 'pulse' },
    { id: 'deafened', name: 'Deafened', icon: '🔇', animation: 'none' },
    { id: 'frightened', name: 'Frightened', icon: '😨', animation: 'shake' },
    { id: 'grappled', name: 'Grappled', icon: '✊', animation: 'none' },
    { id: 'incapacitated', name: 'Incapacitated', icon: '💫', animation: 'spin' },
    { id: 'invisible', name: 'Invisible', icon: '👻', animation: 'fade' },
    { id: 'paralyzed', name: 'Paralyzed', icon: '⚡', animation: 'crackle' },
    { id: 'petrified', name: 'Petrified', icon: '🗿', animation: 'none' },
    { id: 'poisoned', name: 'Poisoned', icon: '☠️', animation: 'glow-green' },
    { id: 'prone', name: 'Prone', icon: '⬇️', animation: 'none' },
    { id: 'restrained', name: 'Restrained', icon: '⛓️', animation: 'none' },
    { id: 'stunned', name: 'Stunned', icon: '⭐', animation: 'spin' },
    { id: 'unconscious', name: 'Unconscious', icon: '💤', animation: 'float' },
    { id: 'exhaustion1', name: 'Exhaustion 1', icon: '😓', animation: 'none' },
    { id: 'exhaustion2', name: 'Exhaustion 2', icon: '😩', animation: 'none' },
    { id: 'exhaustion3', name: 'Exhaustion 3', icon: '😫', animation: 'none' },
    { id: 'exhaustion4', name: 'Exhaustion 4', icon: '🥵', animation: 'none' },
    { id: 'exhaustion5', name: 'Exhaustion 5', icon: '😵', animation: 'none' },
    { id: 'exhaustion6', name: 'Exhaustion 6', icon: '💀', animation: 'pulse' },
    { id: 'concentrating', name: 'Concentrating', icon: '🎯', animation: 'pulse' }
];

// Helper to get class data
function getClassData(className) {
    return DND_CLASSES[className] || null;
}

// Helper to get class list
function getClassList() {
    return Object.keys(DND_CLASSES);
}

// Helper to get cantrips filtered by class
function getCantripsForClass(className, showAll = false) {
    if (showAll || !className) return getCantripList();
    const classData = DND_CLASSES[className];
    if (!classData || !classData.spellcaster || classData.cantrips.length === 0) {
        return showAll ? getCantripList() : [];
    }
    const custom = (typeof appState !== 'undefined' && appState.customCantrips) ? appState.customCantrips : [];
    return [...classData.cantrips, ...custom.filter(s => s && !classData.cantrips.includes(s))];
}

// Helper to get spells filtered by class
function getSpellsForClass(className, showAll = false) {
    if (showAll || !className) return getAllSpellsFlat();
    const classData = DND_CLASSES[className];
    if (!classData || !classData.spellcaster || classData.spellLevels.length === 0) {
        return showAll ? getAllSpellsFlat() : [];
    }
    const byLevel = getSpellList();
    const out = [];
    classData.spellLevels.forEach(level => {
        (byLevel[level] || []).forEach(name => out.push({ name, level }));
    });
    return out;
}

// Helper to get skills filtered/highlighted by class
function getSkillsForClass(className) {
    const allSkills = getSkillList();
    if (!className) return { skills: allSkills, recommended: [] };
    const classData = DND_CLASSES[className];
    if (!classData) return { skills: allSkills, recommended: [] };
    if (classData.skillChoices.includes('any')) {
        return { skills: allSkills, recommended: allSkills };
    }
    return { skills: allSkills, recommended: classData.skillChoices };
}

// Helper to get conditions list
function getConditionsList() {
    return DND_CONDITIONS;
}

const DND_SKILLS = [
    'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception', 'History',
    'Insight', 'Intimidation', 'Investigation', 'Medicine', 'Nature', 'Perception',
    'Performance', 'Persuasion', 'Religion', 'Sleight of Hand', 'Stealth', 'Survival'
];

const DND_CANTRIPS = [
    'Acid Splash', 'Blade Ward', 'Chill Touch', 'Dancing Lights', 'Druidcraft',
    'Eldritch Blast', 'Fire Bolt', 'Friends', 'Guidance', 'Light', 'Mage Hand',
    'Mending', 'Message', 'Minor Illusion', 'Poison Spray', 'Prestidigitation',
    'Produce Flame', 'Ray of Frost', 'Resistance', 'Sacred Flame', 'Shillelagh',
    'Shocking Grasp', 'Spare the Dying', 'Thaumaturgy', 'True Strike', 'Vicious Mockery',
    'Thorn Whip', 'Create Bonfire', 'Frostbite', 'Green-Flame Blade', 'Lightning Lure',
    'Magic Stone', 'Mind Sliver', 'Toll the Dead', 'Word of Radiance'
];

// Spells by level: { 1: [...], 2: [...], ... }
const DND_SPELLS_BY_LEVEL = {
    1: ['Burning Hands', 'Charm Person', 'Color Spray', 'Comprehend Languages', 'Detect Magic', 'Disguise Self', 'Expeditious Retreat', 'Faerie Fire', 'False Life', 'Feather Fall', 'Find Familiar', 'Fog Cloud', 'Grease', 'Healing Word', 'Hideous Laughter', 'Identify', 'Illusory Script', 'Jump', 'Longstrider', 'Mage Armor', 'Magic Missile', 'Protection from Evil', 'Purify Food', 'Shield', 'Silent Image', 'Sleep', 'Tasha\'s Hideous Laughter', 'Tenser\'s Floating Disk', 'Thunderwave', 'Unseen Servant', 'Witch Bolt'],
    2: ['Aid', 'Alter Self', 'Animal Messenger', 'Arcane Lock', 'Blur', 'Calm Emotions', 'Darkness', 'Darkvision', 'Detect Thoughts', 'Enhance Ability', 'Enlarge/Reduce', 'Find Steed', 'Find Traps', 'Flaming Sphere', 'Gentle Repose', 'Gust of Wind', 'Hold Person', 'Invisibility', 'Knock', 'Lesser Restoration', 'Levitate', 'Locate Object', 'Magic Mouth', 'Magic Weapon', 'Melf\'s Acid Arrow', 'Mirror Image', 'Misty Step', 'Moonbeam', 'Nystul\'s Magic Aura', 'Pass Without Trace', 'Phantasmal Force', 'Prayer of Healing', 'Protection from Poison', 'Ray of Enfeeblement', 'Rope Trick', 'Scorching Ray', 'See Invisibility', 'Shatter', 'Silence', 'Spider Climb', 'Suggestion', 'Web'],
    3: ['Animate Dead', 'Bestow Curse', 'Blink', 'Call Lightning', 'Clairvoyance', 'Counterspell', 'Dispel Magic', 'Fear', 'Fireball', 'Fly', 'Gaseous Form', 'Glyph of Warding', 'Haste', 'Hypnotic Pattern', 'Lightning Bolt', 'Magic Circle', 'Major Image', 'Nondetection', 'Phantom Steed', 'Remove Curse', 'Revivify', 'Sending', 'Sleet Storm', 'Slow', 'Speak with Dead', 'Stinking Cloud', 'Tongues', 'Vampiric Touch', 'Water Breathing'],
    4: ['Arcane Eye', 'Banishment', 'Blight', 'Compulsion', 'Confusion', 'Conjure Minor Elementals', 'Control Water', 'Dimension Door', 'Divination', 'Dominate Beast', 'Evard\'s Black Tentacles', 'Fabricate', 'Fire Shield', 'Greater Invisibility', 'Guardian of Faith', 'Hallucinatory Terrain', 'Ice Storm', 'Locate Creature', 'Phantasmal Killer', 'Polymorph', 'Private Sanctum', 'Resilient Sphere', 'Stone Shape', 'Stoneskin', 'Wall of Fire'],
    5: ['Animate Objects', 'Antilife Shell', 'Bigby\'s Hand', 'Circle of Power', 'Cloudkill', 'Cone of Cold', 'Conjure Elemental', 'Contact Other Plane', 'Creation', 'Dominate Person', 'Dream', 'Geas', 'Greater Restoration', 'Hold Monster', 'Legend Lore', 'Mass Cure Wounds', 'Mislead', 'Modify Memory', 'Passwall', 'Planar Binding', 'Raise Dead', 'Scrying', 'Seeming', 'Telekinesis', 'Teleportation Circle', 'Wall of Force', 'Wall of Stone'],
    6: ['Arcane Gate', 'Chain Lightning', 'Circle of Death', 'Conjure Fey', 'Contingency', 'Create Undead', 'Disintegrate', 'Drawmij\'s Instant Summons', 'Eyebite', 'Find the Path', 'Flesh to Stone', 'Forbiddance', 'Freezing Sphere', 'Globe of Invulnerability', 'Guards and Wards', 'Harm', 'Heroes\' Feast', 'Investiture of Flame', 'Magic Jar', 'Mass Suggestion', 'Move Earth', 'Planar Ally', 'Programmed Illusion', 'True Seeing', 'Wall of Ice'],
    7: ['Arcane Sword', 'Conjure Celestial', 'Delayed Blast Fireball', 'Etherealness', 'Finger of Death', 'Forcecage', 'Magnificent Mansion', 'Mirage Arcane', 'Plane Shift', 'Prismatic Spray', 'Project Image', 'Reverse Gravity', 'Sequester', 'Simulacrum', 'Symbol', 'Teleport'],
    8: ['Antimagic Field', 'Antipathy/Sympathy', 'Clone', 'Control Weather', 'Demiplane', 'Dominate Monster', 'Feeblemind', 'Glibness', 'Holy Aura', 'Incendiary Cloud', 'Maze', 'Mind Blank', 'Power Word Stun', 'Sunburst', 'Telepathy'],
    9: ['Astral Projection', 'Foresight', 'Gate', 'Imprisonment', 'Mass Heal', 'Meteor Swarm', 'Power Word Kill', 'Prismatic Wall', 'Shapechange', 'Time Stop', 'True Polymorph', 'True Resurrection', 'Weird', 'Wish']
};

function getSkillList() {
    const custom = (typeof appState !== 'undefined' && appState.customSkills) ? appState.customSkills : [];
    return [...DND_SKILLS, ...custom.filter(s => s && !DND_SKILLS.includes(s))];
}

function getCantripList() {
    const custom = (typeof appState !== 'undefined' && appState.customCantrips) ? appState.customCantrips : [];
    return [...DND_CANTRIPS, ...custom.filter(s => s && !DND_CANTRIPS.includes(s))];
}

function getSpellList() {
    const custom = (typeof appState !== 'undefined' && appState.customSpells) ? appState.customSpells : [];
    const byLevel = {};
    for (let i = 1; i <= 9; i++) {
        byLevel[i] = [...(DND_SPELLS_BY_LEVEL[i] || [])];
    }
    custom.forEach(s => {
        const name = (typeof s === 'string' ? s : (s && s.name)) || '';
        const lv = (typeof s === 'object' && s && s.level != null) ? s.level : 1;
        if (name && lv >= 1 && lv <= 9 && !(byLevel[lv] || []).includes(name)) byLevel[lv].push(name);
    });
    return byLevel;
}

function getAllSpellsFlat() {
    const byLevel = getSpellList();
    const out = [];
    for (let i = 1; i <= 9; i++) {
        (byLevel[i] || []).forEach(name => out.push({ name, level: i }));
    }
    return out;
}
