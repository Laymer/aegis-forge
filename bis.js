'use strict';
// Public best-in-slot lists, entered by hand through the refresh-snapshots runbook (section D).
// Nothing is scraped. picks follows SLOTS order. A pick is {name, id} or null when the slot could
// not be read from the page. id is null when the item is not in CATALOG and the page shows no ID.
// Retrieved 20 December 2026. Data only: no DOM, no expressions beyond literals.
const BIS = [
  {key:'icy', name:'Icy Veins', short:'IV', retrieved:'20 December 2026',
    url:'https://www.icy-veins.com/wow-forever/protection-warrior-tank-pve-gear-best-in-slot',
    note:'The page refused automated reads (HTTP 403) on 20 December 2026. No slot is verified yet.',
    picks:[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},
  {key:'wowhead', name:'Wowhead', short:'WH', retrieved:'20 December 2026',
    url:'https://www.wowhead.com/forever/guide/classes/warrior/protection/bis-gear',
    note:'The page (updated 20 December 2026) loaded without its guide body, so no slot is verified yet.',
    picks:[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null]},
  {key:'wfp', name:'WoW Forever Progress', short:'WFP', retrieved:'20 December 2026',
    url:'https://wowforeverprogress.com/en/bis/warrior-protection',
    note:'“WFP Recommended” tab of the BiS planner, updated 20 December 2026. The page names items without IDs. IDs come from an exact name match in this catalogue. The other 12 items are not in the catalogue.',
    picks:[
      {name:'Greathelm of Glory',id:null},
      {name:'Oath of Elune',id:null},
      {name:'Pauldrons of Glory',id:273950},
      {name:'Redoubt Cloak',id:null},
      {name:'Ironoak Breastplate',id:null},
      {name:'Vambraces of Bound Spirit',id:null},
      {name:'Suffocating Gauntlets',id:null},
      {name:'Belt of Fallen Kingdoms',id:null},
      {name:'Legplates of Vigilance',id:null},
      {name:'Sabatons of Glory',id:273951},
      {name:'Ring of Awareness',id:272409},
      {name:"Ezra's Seal of Authenticity",id:null},
      {name:"Defender's Grip Stabilizer",id:272440},
      {name:'Force of Will',id:null},
      {name:'Ironwood Blade',id:279259},
      {name:'Barrow Bastion',id:null},
      {name:'Carapace Spine Crossbow',id:null}
    ]}
];
