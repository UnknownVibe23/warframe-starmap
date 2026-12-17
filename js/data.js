"use strict";

export const FACTION = {
  Grineer:   { color: "#f05545", label: "Grineer" },
  Corpus:    { color: "#4fa8f5", label: "Corpus" },
  Infested:  { color: "#8bc34a", label: "Infested" },
  Corrupted: { color: "#ffd166", label: "Corrupted (Orokin)" },
  Tenno:     { color: "#b39ddb", label: "Tenno" },
  Story:     { color: "#9fb4c7", label: "Story unlock" }
};

export const NODES = [
  { id:"void",      name:"The Void",   x:97,  y:500, r:15, fac:"Corrupted", boss:"", open:"", via:"No junction: branches open automatically from Phobos, Europa, Neptune, Sedna", note:"Argon Crystal decays over time.", res:["Ferrite","Rubedo","Argon Crystal","Control Module"] },
  { id:"dojo",      name:"Clan Dojo",  x:97,  y:690, r:11, fac:"Tenno", boss:"", open:"", via:"Clan menu, no rail", dashed:true, res:[] },
  { id:"europa",    name:"Europa",     x:251, y:500, r:12, fac:"Corpus", boss:"Raptors", open:"", via:"Europa Junction on Jupiter", res:["Morphics","Rubedo","Fieldron Sample","Control Module","Cubic Diodes"] },
  { id:"jupiter",   name:"Jupiter",    x:328, y:500, r:17, fac:"Corpus", boss:"Alad V · Themisto", open:"", via:"Jupiter Junction on Ceres", res:["Salvage","Hexenon","Neural Sensors","Alloy Plate"] },
  { id:"saturn",    name:"Saturn",     x:405, y:690, r:16, fac:"Grineer", boss:"Sargas Ruk · Tethys", open:"", via:"Saturn Junction on Jupiter", res:["Nano Spores","Plastids","Orokin Cell","Detonite Ampule"] },
  { id:"uranus",    name:"Uranus",     x:482, y:750, r:14, fac:"Grineer", boss:"Tyl Regor · Titania", open:"", via:"Uranus Junction on Saturn", res:["Polymer Bundle","Plastids","Gallium","Tellurium"] },
  { id:"mercury",   name:"Mercury",    x:482, y:595, r:14, fac:"Grineer", boss:"Captain Vor · Tolstoj", open:"", via:"Mercury Junction on Venus", res:["Ferrite","Polymer Bundle","Morphics","Detonite Ampule"] },
  { id:"ceres",     name:"Ceres",      x:482, y:405, r:13, fac:"Grineer", boss:"Lt. Lech Kril · Exta", open:"", via:"Ceres Junction on Mars", res:["Alloy Plate","Circuits","Orokin Cell","Carbides"] },
  { id:"sedna",     name:"Sedna",      x:482, y:120, r:12, fac:"Grineer", boss:"Kela De Thaym · Merrow", open:"", via:"Sedna Junction on Eris", res:["Alloy Plate","Rubedo","Salvage","Detonite Ampule"] },
  { id:"venus",     name:"Venus",      x:559, y:640, r:17, fac:"Corpus", boss:"Jackal · Fossa", open:"Orb Vallis · Fortuna", via:"Venus Junction on Earth", res:["Alloy Plate","Polymer Bundle","Circuits","Fieldron Sample"] },
  { id:"deimos",    name:"Deimos",     x:559, y:500, r:12, fac:"Infested", boss:"", open:"Cambion Drift · Necralisk", via:"Deimos Junction on Mars (no tasks)", res:["Nano Spores","Mutagen Sample","Orokin Cell","Neurodes"] },
  { id:"earth",     name:"Earth",      x:636, y:595, r:17, fac:"Grineer", boss:"Councilor Vay Hek", open:"Plains of Eidolon · Cetus", via:"Starting planet (Vor's Prize)", res:["Ferrite","Rubedo","Neurodes","Detonite Ampule"] },
  { id:"mars",      name:"Mars",       x:636, y:405, r:16, fac:"Grineer", boss:"The Sergeant (Nef Anyo) · War", open:"", via:"Mars Junction on Earth", res:["Gallium","Morphics","Salvage","Fieldron Sample"] },
  { id:"phobos",    name:"Phobos",     x:690, y:320, r:11, fac:"Corpus", boss:"", open:"", via:"Phobos Junction on Mars", res:["Rubedo","Morphics","Plastids","Alloy Plate"] },
  { id:"neptune",   name:"Neptune",    x:790, y:595, r:14, fac:"Corpus", boss:"Hyena Pack · Psamathe", open:"", via:"Neptune Junction on Uranus", res:["Nano Spores","Ferrite","Control Module","Fieldron Sample"] },
  { id:"eris",      name:"Eris",       x:790, y:310, r:12, fac:"Infested", boss:"Lephantis · Mutalist Alad V", open:"", via:"Eris Junction on Pluto", res:["Nano Spores","Plastids","Neurodes","Mutagen Sample"] },
  { id:"pluto",     name:"Pluto",      x:867, y:405, r:13, fac:"Corpus", boss:"Ambulas", open:"", via:"Pluto Junction on Neptune", res:["Rubedo","Morphics","Plastids","Alloy Plate","Fieldron Sample"] },
  { id:"zariman",   name:"Zariman",    x:110, y:330, r:11, fac:"Story", quest:true, via:"Late-game story quest", res:[] },
  { id:"duviri",    name:"Duviri",     x:275, y:750, r:11, fac:"Story", quest:true, via:"Duviri Paradox quest or Paradox Path", res:[] },
  { id:"hollvania", name:"Höllvania",  x:590, y:755, r:11, fac:"Story", quest:true, via:"Late-game story quest (1999)", res:[] },
  { id:"lua",       name:"Lua",        x:710, y:690, r:11, fac:"Story", quest:true, via:"Main story quest", res:[] }
];

export const EDGES = [
  { from:"earth", to:"venus", type:"j" },
  { from:"earth", to:"mars", type:"j" },
  { from:"venus", to:"mercury", type:"j" },
  { from:"mars", to:"phobos", type:"j" },
  { from:"mars", to:"ceres", type:"j" },
  { from:"mars", to:"deimos", type:"j" },
  { from:"ceres", to:"jupiter", type:"j" },
  { from:"jupiter", to:"europa", type:"j" },
  { from:"jupiter", to:"saturn", type:"j" },
  { from:"saturn", to:"uranus", type:"j" },
  { from:"uranus", to:"neptune", type:"j" },
  { from:"neptune", to:"pluto", type:"j" },
  { from:"pluto", to:"eris", type:"j" },
  { from:"eris", to:"sedna", type:"j" },
  { from:"phobos", to:"void", type:"v", ctrl:[390,250] },
  { from:"europa", to:"void", type:"v" },
  { from:"neptune", to:"void", type:"v", ctrl:[430,700] },
  { from:"sedna", to:"void", type:"v", ctrl:[180,250] }
];

export const BY_ID = Object.fromEntries(NODES.map(n => [n.id, n]));
export const RES_INDEX = {};
NODES.forEach(n => n.res.forEach(r => { (RES_INDEX[r] = RES_INDEX[r] || []).push(n); }));
export const RES_NAMES = Object.keys(RES_INDEX).sort((a,b) => a.localeCompare(b));
