// D&D 5e SRD data - skills, cantrips, and spells (PHB/SRD)
// Custom lists are stored in appState and merged at runtime.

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
