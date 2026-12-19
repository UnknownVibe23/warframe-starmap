"use strict";

export const FACTION = {
  Grineer:   { color: "#f05545", label: "Grineer" },
  Corpus:    { color: "#4fa8f5", label: "Corpus" },
  Infested:  { color: "#8bc34a", label: "Infested" },
  Corrupted: { color: "#ffd166", label: "Corrupted (Orokin)" },
  Tenno:     { color: "#b39ddb", label: "Tenno" },
  Story:     { color: "#9fb4c7", label: "Story unlock" },
  FornaxDrowners: { color: "#e879f9", label: "Fornax Drowners" }
};

const EMPYREAN_RES = ["Titanium","Ticor Plate","Carbides","Cubic Diodes","Asterite","Gallos Rods","Isos","Aucrux Capacitors","Komms","Nullstones","Tellurium"];

export const RES_NOTES = {
  "Argon Crystal": "Void only; decays outside the Void",
  "Cryotic": "Excavation missions only",
  "Fass Residue": "Cambion Drift (Deimos open world) only",
  "Vome Residue": "Cambion Drift (Deimos open world) only",
  "Toroid": "Orb Vallis (Venus open world): caves & Raknoids; Fortuna bounties"
};

export const CHARTS = [
  {
    id: "origin",
    label: "Origin System",
    nodes: [
      { id:"void",      name:"The Void",   x:97,  y:500, r:15, fac:"Corrupted", lvl:[10,45], open:"", via:"No junction: branches open automatically from Phobos, Europa, Neptune, Sedna", note:"Argon Crystal decays over time.", res:["Ferrite","Rubedo","Argon Crystal","Control Module"] },
      { id:"dojo",      name:"Clan Dojo",  x:97,  y:690, r:11, fac:"Tenno", open:"", via:"Clan menu, no rail", dashed:true, res:[] },
      { id:"europa",    name:"Europa",     x:251, y:500, r:12, fac:"Corpus", lvl:[18,33], open:"", via:"Europa Junction on Jupiter", res:["Morphics","Rubedo","Fieldron Sample","Control Module","Cubic Diodes","Cryotic"] },
      { id:"jupiter",   name:"Jupiter",    x:328, y:500, r:17, fac:"Corpus", lvl:[15,40], open:"", via:"Jupiter Junction on Deimos", res:["Salvage","Hexenon","Neural Sensors","Alloy Plate"] },
      { id:"saturn",    name:"Saturn",     x:405, y:690, r:16, fac:"Grineer", lvl:[21,36], open:"", via:"Saturn Junction on Jupiter", res:["Nano Spores","Plastids","Orokin Cell","Detonite Ampule"] },
      { id:"uranus",    name:"Uranus",     x:482, y:750, r:14, fac:"Grineer", lvl:[24,37], open:"", via:"Uranus Junction on Saturn", res:["Polymer Bundle","Plastids","Gallium","Detonite Ampule","Tellurium"] },
      { id:"mercury",   name:"Mercury",    x:482, y:595, r:14, fac:"Grineer", lvl:[6,11], open:"", via:"Mercury Junction on Venus", res:["Ferrite","Polymer Bundle","Morphics","Detonite Ampule"] },
      { id:"ceres",     name:"Ceres",      x:482, y:405, r:13, fac:"Grineer", lvl:[12,25], open:"", via:"Ceres Junction on Mars", note:"Side branch off Mars; no outgoing junction since Update 38.5", res:["Alloy Plate","Circuits","Orokin Cell","Detonite Ampule","Carbides"] },
      { id:"sedna",     name:"Sedna",      x:482, y:120, r:12, fac:"Grineer", lvl:[30,85], open:"", via:"Sedna Junction on Eris", res:["Alloy Plate","Rubedo","Salvage","Detonite Ampule"] },
      { id:"venus",     name:"Venus",      x:559, y:640, r:17, fac:"Corpus", lvl:[3,18], open:"Orb Vallis · Fortuna", via:"Venus Junction on Earth", res:["Alloy Plate","Polymer Bundle","Circuits","Fieldron Sample","Toroid","Cryotic"] },
      { id:"deimos",    name:"Deimos",     x:559, y:500, r:12, fac:"Infested", lvl:[12,35], open:"Cambion Drift · Necralisk", via:"Deimos Junction on Mars (no tasks)", res:["Nano Spores","Mutagen Sample","Orokin Cell","Neurodes","Fass Residue","Vome Residue"] },
      { id:"earth",     name:"Earth",      x:636, y:595, r:17, fac:"Grineer", lvl:[1,25], open:"Plains of Eidolon · Cetus", via:"Starting planet (Vor's Prize)", res:["Ferrite","Rubedo","Neurodes","Detonite Ampule","Cryotic"] },
      { id:"mars",      name:"Mars",       x:636, y:405, r:16, fac:"Grineer", lvl:[8,20], open:"", via:"Mars Junction on Earth", res:["Gallium","Morphics","Salvage","Fieldron Sample","Cryotic"] },
      { id:"phobos",    name:"Phobos",     x:690, y:320, r:11, fac:"Corpus", lvl:[10,25], open:"", via:"Phobos Junction on Mars", res:["Rubedo","Morphics","Plastids","Alloy Plate"] },
      { id:"neptune",   name:"Neptune",    x:790, y:595, r:14, fac:"Corpus", lvl:[27,40], open:"", via:"Neptune Junction on Uranus", res:["Nano Spores","Ferrite","Control Module","Fieldron Sample","Cryotic"] },
      { id:"eris",      name:"Eris",       x:790, y:310, r:12, fac:"Infested", lvl:[30,45], open:"", via:"Eris Junction on Pluto", res:["Nano Spores","Plastids","Neurodes","Mutagen Sample"] },
      { id:"pluto",     name:"Pluto",      x:867, y:405, r:13, fac:"Corpus", lvl:[30,45], open:"", via:"Pluto Junction on Neptune", res:["Rubedo","Morphics","Plastids","Alloy Plate","Fieldron Sample","Cryotic"] },
      { id:"zariman",   name:"Zariman",    x:110, y:330, r:11, fac:"Story", lvl:[50,55], quest:true, via:"Late-game story quest", res:["Ferrite","Alloy Plate","Voidgel Orb","Entrati Lanthorn"] },
      { id:"duviri",    name:"Duviri",     x:275, y:750, r:11, fac:"Story", lvl:[55,60], quest:true, via:"Duviri Paradox quest or Paradox Path", res:[] },
      { id:"hollvania", name:"Höllvania",  x:590, y:755, r:11, fac:"Story", lvl:[65,70], quest:true, via:"Late-game story quest (1999)", res:[] },
      { id:"lua",       name:"Lua",        x:710, y:690, r:11, fac:"Story", lvl:[25,40], quest:true, via:"Main story quest", res:["Ferrite","Rubedo","Neurodes","Detonite Ampule"] }
    ],
    edges: [
      { from:"earth", to:"venus", type:"j" },
      { from:"earth", to:"mars", type:"j" },
      { from:"venus", to:"mercury", type:"j" },
      { from:"mars", to:"phobos", type:"j" },
      { from:"mars", to:"ceres", type:"j" },
      { from:"mars", to:"deimos", type:"j" },
      { from:"deimos", to:"jupiter", type:"j" },
      { from:"jupiter", to:"europa", type:"j" },
      { from:"jupiter", to:"saturn", type:"j" },
      { from:"saturn", to:"uranus", type:"j" },
      { from:"uranus", to:"neptune", type:"j" },
      { from:"neptune", to:"pluto", type:"j" },
      { from:"pluto", to:"eris", type:"j" },
      { from:"eris", to:"sedna", type:"j" },
      { from:"phobos", to:"void", type:"v", ctrl:[390,250] },
      { from:"europa", to:"void", type:"v", ctrl:[174,490] },
      { from:"neptune", to:"void", type:"v", ctrl:[430,700] },
      { from:"sedna", to:"void", type:"v", ctrl:[180,250] }
    ]
  },
  {
    id: "empyrean",
    label: "Empyrean (Railjack)",
    nodes: [
      { id:"earthp",   name:"Earth Proxima",   x:180, y:400, r:14, fac:"Corpus", open:"", via:"Railjack (Rising Tide quest, after The Archwing)", res:[...EMPYREAN_RES] },
      { id:"saturnp",  name:"Saturn Proxima",  x:350, y:400, r:14, fac:"Corpus", open:"", via:"Saturn Proxima junction on Earth Proxima", res:[...EMPYREAN_RES] },
      { id:"neptunep", name:"Neptune Proxima", x:520, y:400, r:15, fac:"Corpus", open:"", via:"Neptune Proxima junction on Saturn Proxima", res:[...EMPYREAN_RES] },
      { id:"venusp",   name:"Venus Proxima",   x:520, y:570, r:12, fac:"Corpus", open:"", via:"Venus Proxima junction on Neptune Proxima", res:[...EMPYREAN_RES] },
      { id:"plutop",   name:"Pluto Proxima",   x:690, y:400, r:12, fac:"Corpus", open:"", via:"Pluto Proxima junction on Neptune Proxima", res:[...EMPYREAN_RES] },
      { id:"veilp",    name:"Veil Proxima",    x:850, y:400, r:13, fac:"Corpus", open:"", via:"Veil Proxima junction on Pluto Proxima", note:"Sentient anomaly endgame", res:[...EMPYREAN_RES] },
      { id:"uranusp",  name:"Uranus Proxima",  x:690, y:590, r:12, fac:"Corpus", open:"", via:"Jade Shadows: Constellations quest (no junction)", dashed:true, note:"Separate unlock: Jade Shadows: Constellations", res:[...EMPYREAN_RES] }
    ],
    edges: [
      { from:"earthp", to:"saturnp", type:"j" },
      { from:"saturnp", to:"neptunep", type:"j" },
      { from:"neptunep", to:"venusp", type:"j" },
      { from:"neptunep", to:"plutop", type:"j" },
      { from:"plutop", to:"veilp", type:"j" }
    ]
  },
  {
    id: "tau",
    label: "Tau System",
    nodes: [
      { id:"natahgasa", name:"Natahgasa", x:180, y:400, r:12, fac:"FornaxDrowners", open:"Vendor relay", via:"Fornax Alliance Rank 5: Blockbuster", res:[] },
      { id:"perita",    name:"Perita",    x:470, y:400, r:13, fac:"FornaxDrowners", lvl:[70,75], open:"World-Seeder Oasis", via:"Tau quest (Update 45)", res:["Distilled Lashali"] },
      { id:"fornax",    name:"Fornax",    x:760, y:400, r:16, fac:"FornaxDrowners", lvl:[70,75], open:"Lastbloom Lounge · Manifold 90-BF · Elder Rustgarden", via:"Tau quest (Update 45)", res:["Lastbloom Signet","Universal Amniotika","Hydraulystic Fluid","Sentient Vitalizer","Chimeric Distillate","Hive-Drowned Core"] }
    ],
    edges: [
      { from:"fornax", to:"perita", type:"j" },
      { from:"fornax", to:"natahgasa", type:"j" }
    ]
  }
];

export const BY_CHART = Object.fromEntries(CHARTS.map(c => [c.id, c]));
export const ALL_NODES = CHARTS.flatMap(c => c.nodes.map(n => ({ ...n, chart: c.id, chartLabel: c.label })));
export const BY_ID = Object.fromEntries(ALL_NODES.map(n => [n.id, n]));
export const RES_INDEX = {};
ALL_NODES.forEach(n => n.res.forEach(r => { (RES_INDEX[r] = RES_INDEX[r] || []).push(n); }));
export const RES_NAMES = Object.keys(RES_INDEX).sort((a,b) => a.localeCompare(b));

export function levelLabel(n) {
  if (!n.lvl) return null;
  return `${n.lvl[0]}-${n.lvl[1]}`;
}
