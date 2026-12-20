// Curated WoW Forever equipment. Percentages use percentage points. Quotes are [unit copper, quantity].
const SNAPSHOT = {"ts": 1797760800, "scanned": 1797762741, "quotes": {"833": [550000, 15], "1168": [4609500, 6], "1169": [309998, 7], "1203": [54000, 33], "1447": [180000, 13], "1713": [399900, 12], "1979": [379999, 8], "2100": [909999, 4], "2244": [999999, 6], "2245": [509900, 27], "2246": [749999, 8], "2802": [29800, 31], "5079": [64500, 19], "7076": [12667, 681], "8146": [490, 1868], "11302": [750000, 4], "12359": [1600, 6835], "12360": [240035, 277], "12361": [113999, 174], "12422": [105400, 33], "12424": [30099, 32], "12425": [49900, 7], "12426": [18000, 16], "12427": [26900, 17], "12428": [39700, 15], "12429": [128800, 26], "12620": [2125900, 2], "12639": [5500000, 3], "12640": [4750000, 9], "12655": [11900, 955], "12717": [1980000, 8], "12800": [44498, 176], "13023": [2500000, 6], "13040": [50000, 11], "13067": [178899, 29], "13070": [99000, 20], "13072": [42000, 20], "13077": [21500, 41], "13089": [250000, 13], "13091": [50092, 33], "13095": [70000, 12], "13138": [72098, 22], "13510": [165498, 276], "14549": [189999, 13], "14551": [119900, 17], "14552": [1499999, 6], "14554": [1849529, 5], "14555": [4399801, 3], "14557": [8136100, 1], "16681": [20000, 127], "16722": [154390, 33], "16723": [20000, 167], "16735": [20300, 105], "16736": [20000, 156], "16737": [20699, 76], "18340": [26599, 15], "18357": [158767, 23], "18413": [399999, 7], "18511": [2290420, 8], "18701": [452500, 4], "19051": [28499, 92], "19257": [1676766, 9], "19267": [2100000, 3], "22384": [6056969, 9], "250589": [44195, 32], "252484": [2124998, 30], "273944": [5379999, 6], "273950": [6000000, 2], "279259": [2150000, 9], "279262": [2300000, 10], "281598": [30000, 8], "282026": [20000, 5], "284262": [50000, 3], "284282": [687600, 3], "287022": [150000, 14], "287024": [299998, 9], "287033": [2000000, 4], "287042": [254999, 9], "287044": [480000, 7], "10258": [69700, 5]}};
const CATALOG = {
  "wrist": [
    {
      "id": 16735,
      "name": "Bracers of Valor",
      "url": "https://www.wowhead.com/forever/item=16735/bracers-of-valor",
      "q": 3,
      "via": "AH",
      "source": "BoE · Blackrock Spire",
      "stats": {
        "armor": 261,
        "str": 7,
        "agi": 3,
        "sta": 14,
        "def": 2
      },
      "note": "Buy these for the first Heroism quest. Wearing three Valor pieces adds 15 Strength before you turn them in.",
      "sprite": 19
    },
    {
      "id": 12936,
      "name": "Battleborn Armbraces",
      "url": "https://www.wowhead.com/forever/item=12936/battleborn-armbraces",
      "q": 3,
      "via": "Dungeon",
      "source": "UBRS · Warchief Rend Blackhand",
      "stats": {
        "armor": 287,
        "hit": 1,
        "crit": 1
      },
      "note": "An offensive pick below the hit cap. The full point of hit and crit costs you all the Stamina in this slot.",
      "sprite": 18
    },
    {
      "id": 280010,
      "name": "Gargantuan Wristguards",
      "url": "https://www.wowhead.com/forever/item=280010/gargantuan-wristguards",
      "q": 3,
      "via": "Dungeon",
      "source": "The Shaper's Terrace · Titanosaur",
      "stats": {
        "armor": 287,
        "sta": 11,
        "hit": 0.8,
        "ap": 20
      },
      "note": "Keep 11 Stamina and 20 attack power while closing a fractional hit gap.",
      "sprite": 17
    },
    {
      "id": 226865,
      "name": "Wristguards of Heroism",
      "url": "https://www.wowhead.com/forever/item=226865/wristguards-of-heroism",
      "q": 3,
      "via": "Quest",
      "source": "Ironforge · An Earnest Proposition",
      "stats": {
        "armor": 296,
        "str": 8,
        "agi": 3,
        "sta": 16,
        "def": 3
      },
      "note": "Bring Deliana Bracers of Valor, 15 Winterspring Blood Samples and 20g. Choose the tank wrists.",
      "sprite": 19
    },
    {
      "id": 19578,
      "name": "Berserker Bracers",
      "url": "https://www.wowhead.com/forever/item=19578/berserker-bracers",
      "q": 4,
      "via": "PvP",
      "source": "Ashenvale · Illiyana Moonblaze",
      "stats": {
        "armor": 323,
        "str": 19,
        "agi": 8,
        "sta": 11
      },
      "note": "Requires Exalted with Silverwing Sentinels. Strong when other slots already cover hit.",
      "unique": true,
      "sprite": 16
    },
    {
      "id": 16722,
      "name": "Lightforge Bracers",
      "url": "https://www.wowhead.com/forever/item=16722/lightforge-bracers",
      "q": 3,
      "via": "AH",
      "source": "BoE · Scholomance",
      "stats": {
        "armor": 261,
        "str": 8,
        "agi": 5,
        "sta": 10
      },
      "note": "Usable plate even on a Warrior. Take these if Valor is overpriced and the upgrade quest can wait.",
      "sprite": 17
    },
    {
      "id": 12425,
      "name": "Imperial Plate Bracers",
      "url": "https://www.wowhead.com/forever/item=12425/imperial-plate-bracers",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 245 · Imperial Plate",
      "stats": {
        "armor": 225,
        "str": 9,
        "sta": 8
      },
      "note": "Pair with the belt for 7 Defense. A third Imperial piece adds 1% hit.",
      "sprite": 20
    },
    {
      "id": 16681,
      "name": "Beaststalker's Bindings",
      "url": "https://www.wowhead.com/forever/item=16681/beaststalkers-bindings",
      "q": 3,
      "via": "AH",
      "source": "BoE · Blackrock Spire",
      "stats": {
        "armor": 148,
        "agi": 15,
        "sta": 8
      },
      "note": "Mail with high Agility. Switching from Valor loses 113 listed armor and 6 Stamina.",
      "sprite": 18
    },
    {
      "id": 250590,
      "name": "Blessed Plate Bracers",
      "url": "https://www.wowhead.com/forever/item=250590/blessed-plate-bracers",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 255 · Blessed Plate",
      "stats": {
        "armor": 237,
        "str": 11,
        "sta": 6
      },
      "note": "A spare 16 Thorium Bars and a Blue Sapphire buy a little more Strength than Imperial Plate.",
      "sprite": 20
    }
  ],
  "hands": [
    {
      "id": 16737,
      "name": "Gauntlets of Valor",
      "url": "https://www.wowhead.com/forever/item=16737/gauntlets-of-valor",
      "q": 3,
      "via": "AH",
      "source": "BoE · Stratholme, Ramstein the Gorger",
      "stats": {
        "armor": 386,
        "str": 17,
        "agi": 3,
        "sta": 10,
        "def": 4
      },
      "note": "Completes the buyable Valor trio. Save these and the belt for Deliana’s second upgrade.",
      "sprite": 29
    },
    {
      "id": 273945,
      "name": "Gauntlets of Glory",
      "url": "https://www.wowhead.com/forever/item=273945/gauntlets-of-glory",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Master Forge",
      "stats": {
        "armor": 427,
        "str": 15,
        "agi": 12,
        "sta": 14,
        "nr": 7,
        "exp": 1.1
      },
      "note": "Buy the BoE or commission a Hyjal glove specialist. The craft uses three raid-sourced Malleable Essences of Nature and your only Artisan's Tier slot.",
      "group": "Artisan's Tier",
      "sprite": 32
    },
    {
      "id": 226861,
      "name": "Gauntlets of Heroism",
      "url": "https://www.wowhead.com/forever/item=226861/gauntlets-of-heroism",
      "q": 4,
      "via": "Quest",
      "source": "Ironforge · Just Compensation",
      "stats": {
        "armor": 393,
        "str": 18,
        "sta": 14,
        "crit": 1
      },
      "note": "Take the Unstoppable set for crit. Use this version if you want to equip a crafted Glory piece elsewhere.",
      "sprite": 29
    },
    {
      "id": 14551,
      "name": "Edgemaster's Handguards",
      "url": "https://www.wowhead.com/forever/item=14551/edgemasters-handguards",
      "q": 4,
      "via": "AH",
      "source": "BoE · World drop, mail",
      "stats": {
        "armor": 201,
        "exp": 1
      },
      "note": "High threat at a steep armor cost and zero Stamina. The extra 1 weapon damage and +1 axe, sword and dagger skills are excluded.",
      "partial": true,
      "sprite": 31
    },
    {
      "id": 12639,
      "name": "Stronghold Gauntlets",
      "url": "https://www.wowhead.com/forever/item=12639/stronghold-gauntlets",
      "q": 4,
      "via": "Craft",
      "source": "Armorsmith 300 · Stronghold Gauntlets",
      "stats": {
        "armor": 441,
        "sta": 18,
        "parry": 1,
        "crit": 1
      },
      "note": "Also grants disarm immunity. The recipe uses 15 Arcanite Bars, so reserve Lionheart’s 12 first.",
      "sprite": 31
    },
    {
      "id": 226870,
      "name": "Handguards of Heroism",
      "url": "https://www.wowhead.com/forever/item=226870/handguards-of-heroism",
      "q": 4,
      "via": "Quest",
      "source": "Ironforge · Just Compensation",
      "stats": {
        "armor": 393,
        "str": 11,
        "sta": 20,
        "dodge": 1,
        "def": 5
      },
      "note": "Trade the Valor belt and gauntlets for Deliana’s Immoveable set. Keep these for hard physical hits.",
      "sprite": 29
    },
    {
      "id": 13072,
      "name": "Stonegrip Gauntlets",
      "url": "https://www.wowhead.com/forever/item=13072/stonegrip-gauntlets",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop, plate",
      "stats": {
        "armor": 392,
        "str": 9,
        "sta": 14,
        "def": 10
      },
      "note": "A substantial Defense boost without completing any quests. No direct hit or expertise.",
      "sprite": 28
    },
    {
      "id": 271940,
      "name": "Theramore Gauntlets",
      "url": "https://www.wowhead.com/forever/item=271940/theramore-gauntlets",
      "q": 4,
      "via": "PvP",
      "source": "The Barrens · Bryanna Embreeze",
      "stats": {
        "armor": 461,
        "str": 27,
        "agi": 11,
        "sta": 15
      },
      "note": "Requires Exalted with Theramore Expeditionary Force. Buy the level 60 version for its Strength and armor.",
      "sprite": 30
    },
    {
      "id": 250589,
      "name": "Imperial Plate Gauntlets",
      "url": "https://www.wowhead.com/forever/item=250589/imperial-plate-gauntlets",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 255 · Imperial Plate",
      "stats": {
        "armor": 339,
        "str": 12,
        "sta": 12
      },
      "note": "A third piece with the matching belt and bracers grants 1% hit on top of the two-piece Defense bonus.",
      "sprite": 31
    }
  ],
  "waist": [
    {
      "id": 16736,
      "name": "Belt of Valor",
      "url": "https://www.wowhead.com/forever/item=16736/belt-of-valor",
      "q": 3,
      "via": "AH",
      "source": "BoE · Stratholme",
      "stats": {
        "armor": 341,
        "str": 14,
        "agi": 7,
        "sta": 12,
        "def": 6
      },
      "note": "Wear with Valor bracers and gloves, then use it in the Heroism upgrade chain.",
      "sprite": 8
    },
    {
      "id": 13142,
      "name": "Brigam Girdle",
      "url": "https://www.wowhead.com/forever/item=13142/brigam-girdle",
      "q": 3,
      "via": "Dungeon",
      "source": "UBRS · General Drakkisath",
      "stats": {
        "armor": 369,
        "str": 14,
        "sta": 18,
        "hit": 1
      },
      "note": "Run through Rend to Drakkisath to target the wrists and belt together. An efficient way to add 1% hit.",
      "sprite": 7
    },
    {
      "id": 276742,
      "name": "Girdle of Extracted Answers",
      "url": "https://www.wowhead.com/forever/item=276742/girdle-of-extracted-answers",
      "q": 3,
      "via": "Dungeon",
      "source": "Alcaz Prison · The Questioner",
      "stats": {
        "armor": 313,
        "str": 12,
        "sta": 15
      },
      "note": "Each block deals about 20–30 physical damage to the attacker. Particularly useful for threat on packs.",
      "sprite": 4
    },
    {
      "id": 272403,
      "name": "Valiant's Waistguard",
      "url": "https://www.wowhead.com/forever/item=272403/valiants-waistguard",
      "q": 4,
      "via": "Other",
      "source": "Booty Bay · Pix Xizzix",
      "stats": {
        "armor": 385,
        "str": 14,
        "agi": 24,
        "sta": 11
      },
      "note": "Costs 100 Tarnished Undermine Reals. High Agility adds crit and dodge once you can drop Brigam’s hit.",
      "sprite": 7
    },
    {
      "id": 16723,
      "name": "Lightforge Belt",
      "url": "https://www.wowhead.com/forever/item=16723/lightforge-belt",
      "q": 3,
      "via": "AH",
      "source": "BoE · Stratholme",
      "stats": {
        "armor": 341,
        "str": 10,
        "sta": 9,
        "hit": 0.5
      },
      "note": "A quick 0.5% hit fix. Warriors can equip it even though the spell power and Intellect are wasted.",
      "sprite": 3
    },
    {
      "id": 19051,
      "name": "Girdle of the Dawn",
      "url": "https://www.wowhead.com/forever/item=19051/girdle-of-the-dawn",
      "q": 3,
      "via": "Craft",
      "source": "Blacksmithing 265 · Argent Dawn",
      "stats": {
        "armor": 341,
        "str": 21,
        "sta": 9
      },
      "note": "The smith needs Honored for the plans. Uses 8 Thorium Bars, 6 Truesilver Bars and a Righteous Orb.",
      "sprite": 3
    },
    {
      "id": 226866,
      "name": "Waistguard of Heroism",
      "url": "https://www.wowhead.com/forever/item=226866/waistguard-of-heroism",
      "q": 3,
      "via": "Quest",
      "source": "Ironforge · Just Compensation",
      "stats": {
        "armor": 380,
        "str": 13,
        "agi": 5,
        "sta": 18,
        "def": 7
      },
      "note": "The Immoveable reward pairs this with Handguards of Heroism. A defensive swap once hit is covered.",
      "sprite": 8
    },
    {
      "id": 12424,
      "name": "Imperial Plate Belt",
      "url": "https://www.wowhead.com/forever/item=12424/imperial-plate-belt",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 240 · Imperial Plate",
      "stats": {
        "armor": 285,
        "str": 12,
        "sta": 11
      },
      "note": "Craft alongside the bracers and gloves to get the three-piece hit bonus.",
      "sprite": 2
    },
    {
      "id": 13077,
      "name": "Girdle of Uther",
      "url": "https://www.wowhead.com/forever/item=13077/girdle-of-uther",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop, plate",
      "stats": {
        "armor": 336,
        "str": 9,
        "agi": 9,
        "sta": 10
      },
      "note": "An interim choice if Valor is scarce. It has no direct hit or Defense.",
      "sprite": 6
    }
  ],
  "neck": [
    {
      "id": 287024,
      "name": "Mark of Captivity",
      "url": "https://www.wowhead.com/forever/item=287024/mark-of-captivity",
      "q": 3,
      "via": "AH",
      "source": "BoE · Alcaz Prison trash",
      "stats": {
        "sta": 11,
        "def": 5,
        "ap": 15
      },
      "note": "A balanced first purchase. Compare the price with Morris and check whether you already earned the Hyjal neck.",
      "sprite": 52
    },
    {
      "id": 275736,
      "name": "Horn of Ve'han",
      "url": "https://www.wowhead.com/forever/item=275736/horn-of-vehan",
      "q": 3,
      "via": "Quest",
      "source": "Mount Hyjal · Work Well Done",
      "stats": {
        "sta": 10,
        "def": 5,
        "hit": 1.3
      },
      "note": "Check your bags if you leveled in Hyjal. This quest chain covers a large hit deficit while retaining Defense.",
      "sprite": 71
    },
    {
      "id": 13091,
      "name": "Medallion of Grand Marshal Morris",
      "url": "https://www.wowhead.com/forever/item=13091/medallion-of-grand-marshal-morris",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "sta": 7,
        "def": 10
      },
      "note": "Use for extra Defense if your other slots already cover hit. It gives up the attack power of Mark of Captivity.",
      "sprite": 55
    },
    {
      "id": 22150,
      "name": "Beads of Ogre Might",
      "url": "https://www.wowhead.com/forever/item=22150/beads-of-ogre-might",
      "q": 3,
      "via": "Quest",
      "source": "Dire Maul · Falrin's Vendetta",
      "stats": {
        "sta": 7,
        "ap": 24,
        "hit": 1
      },
      "note": "An offensive switch if 1% hit is enough. Pick this reward while doing the dungeon set upgrade chain.",
      "sprite": 40
    },
    {
      "id": 19491,
      "name": "Amulet of the Darkmoon",
      "url": "https://www.wowhead.com/forever/item=19491/amulet-of-the-darkmoon",
      "q": 4,
      "via": "Other",
      "source": "Darkmoon Faire · 1,200 tickets",
      "stats": {
        "str": 10,
        "agi": 19,
        "sta": 10
      },
      "note": "A strong all-round target once hit is covered. Exchange tickets with Gelvas Grimegate while the Faire is active.",
      "sprite": 42
    },
    {
      "id": 15411,
      "name": "Mark of Fordring",
      "url": "https://www.wowhead.com/forever/item=15411/mark-of-fordring",
      "q": 3,
      "via": "Quest",
      "source": "Western Plaguelands · In Dreams",
      "stats": {
        "crit": 1,
        "ap": 26
      },
      "note": "Threat option with no Stamina. Choosing it rules out the Ornate Adamantium Breastplate from the same quest.",
      "group": "In Dreams",
      "sprite": 54
    },
    {
      "id": 17044,
      "name": "Will of the Martyr",
      "url": "https://www.wowhead.com/forever/item=17044/will-of-the-martyr",
      "q": 3,
      "via": "Quest",
      "source": "Stratholme · Aurius' Reckoning",
      "stats": {
        "sta": 10,
        "ap": 30
      },
      "note": "A good compromise after capping hit. Complete the Medallion of Faith step first.",
      "sprite": 54
    },
    {
      "id": 11933,
      "name": "Imperial Jewel",
      "url": "https://www.wowhead.com/forever/item=11933/imperial-jewel",
      "q": 3,
      "via": "Dungeon",
      "source": "BRD · Emperor Dagran Thaurissan",
      "stats": {
        "sta": 8,
        "ap": 32
      },
      "note": "Pick this up on Emperor runs for Ironfoe. The extra attack power is useful once your hit needs are met.",
      "sprite": 70
    },
    {
      "id": 13089,
      "name": "Skibi's Pendant",
      "url": "https://www.wowhead.com/forever/item=13089/skibis-pendant",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "str": 5,
        "agi": 13
      },
      "note": "Offensive swap when hit is covered. You trade away Stamina and Defense for Strength and Agility.",
      "sprite": 41
    },
    {
      "id": 281598,
      "name": "Rusthowl's Worn Collar",
      "url": "https://www.wowhead.com/forever/item=281598/rusthowls-worn-collar",
      "q": 2,
      "via": "AH",
      "source": "BoE · Old Rusthowl",
      "stats": {
        "sta": 12
      },
      "note": "Inexpensive health buffer for a fresh 60. The extra 4% movement speed applies only in Mount Hyjal.",
      "sprite": 4
    },
    {
      "id": 18340,
      "name": "Eidolon Talisman",
      "url": "https://www.wowhead.com/forever/item=18340/eidolon-talisman",
      "q": 3,
      "via": "AH",
      "source": "BoE · Dire Maul trash",
      "stats": {
        "sr": 10
      },
      "note": "For predictable Shadow bursts only. Use to absorb up to 1,176 Shadow damage over 30 seconds. Six-minute cooldown.",
      "unique": true,
      "sprite": 58
    }
  ],
  "ring": [
    {
      "id": 2246,
      "name": "Myrmidon's Signet",
      "url": "https://www.wowhead.com/forever/item=2246/myrmidons-signet",
      "q": 4,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "str": 11,
        "agi": 7,
        "sta": 17
      },
      "note": "The strongest immediate health buffer here with useful melee stats. Buy only one.",
      "unique": true,
      "sprite": 45
    },
    {
      "id": 284282,
      "name": "Queen Guard's Royal Seal",
      "url": "https://www.wowhead.com/forever/item=284282/queen-guards-royal-seal",
      "q": 3,
      "via": "AH",
      "source": "BoE · Varo'then's Ghost in Azshara",
      "stats": {
        "str": 11,
        "agi": 8,
        "sta": 6
      },
      "note": "Good offensive stats for a level 45 ring. The main cost compared with Myrmidon's Signet is 11 Stamina.",
      "sprite": 46
    },
    {
      "id": 17713,
      "name": "Blackstone Ring",
      "url": "https://www.wowhead.com/forever/item=17713/blackstone-ring",
      "q": 3,
      "via": "Dungeon",
      "source": "Maraudon · Princess Theradras",
      "stats": {
        "sta": 6,
        "hit": 1,
        "ap": 20
      },
      "note": "Check your bank first. One percent hit makes this a practical substitute while saving Reals or grinding Alterac Valley.",
      "unique": true,
      "sprite": 48
    },
    {
      "id": 272408,
      "name": "Cutthroat's Signet",
      "url": "https://www.wowhead.com/forever/item=272408/cutthroats-signet",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 75 Reals",
      "stats": {
        "agi": 14,
        "sta": 8,
        "hit": 1
      },
      "note": "Spend Tarnished Undermine Reals here if you need hit. If Blackstone Ring covers it, save for Adaptive Combat Assistant.",
      "unique": true,
      "sprite": 43
    },
    {
      "id": 19325,
      "name": "Don Julio's Band",
      "url": "https://www.wowhead.com/forever/item=19325/don-julios-band",
      "q": 4,
      "via": "Rep",
      "source": "Alterac Valley · Stormpike Guard Exalted",
      "stats": {
        "sta": 10,
        "hit": 1,
        "crit": 1,
        "ap": 14
      },
      "note": "Buy from Thanthaldis Snowgleam after the reputation grind. Pair with Cutthroat's Signet for 2% total hit.",
      "unique": true,
      "sprite": 50
    },
    {
      "id": 18701,
      "name": "Innervating Band",
      "url": "https://www.wowhead.com/forever/item=18701/innervating-band",
      "q": 3,
      "via": "AH",
      "source": "BoE · Scholomance trash",
      "stats": {
        "agi": 15,
        "sta": 9
      },
      "note": "A flexible alternative to Queen Guard's Royal Seal if cheaper. Also restores 6 health every 5 seconds.",
      "unique": true,
      "sprite": 49
    },
    {
      "id": 12548,
      "name": "Magni's Will",
      "url": "https://www.wowhead.com/forever/item=12548/magnis-will",
      "q": 3,
      "via": "Quest",
      "source": "BRD · The Princess's Surprise",
      "stats": {
        "str": 7,
        "sta": 8,
        "crit": 1
      },
      "note": "Complete the Alliance rescue chain and spare Princess Moira on your Emperor run. A good swap once hit is covered.",
      "unique": true,
      "sprite": 45
    },
    {
      "id": 11669,
      "name": "Naglering",
      "url": "https://www.wowhead.com/forever/item=11669/naglering",
      "q": 3,
      "via": "Dungeon",
      "source": "BRD · Golem Lord Argelmach",
      "stats": {
        "armor": 60,
        "sta": 10,
        "def": 5
      },
      "note": "Use on physical pulls. The ring also deals 3 Arcane damage back when struck.",
      "unique": true,
      "sprite": 45
    },
    {
      "id": 272409,
      "name": "Ring of Awareness",
      "url": "https://www.wowhead.com/forever/item=272409/ring-of-awareness",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 75 Reals",
      "stats": {
        "str": 8,
        "sta": 10,
        "def": 9
      },
      "note": "A defensive alternative when hit is covered. Uses the same Tarnished Undermine Reals as Cutthroat's Signet.",
      "unique": true,
      "sprite": 43
    },
    {
      "id": 13095,
      "name": "Assault Band",
      "url": "https://www.wowhead.com/forever/item=13095/assault-band",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "sta": 7,
        "ap": 20
      },
      "note": "A budget alternative to Blackstone Ring with the same attack power and one extra Stamina. Loses the hit bonus.",
      "unique": true,
      "sprite": 44
    },
    {
      "id": 1447,
      "name": "Ring of Saviors",
      "url": "https://www.wowhead.com/forever/item=1447/ring-of-saviors",
      "q": 4,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "sta": 15
      },
      "note": "Physical survival swap. Restores 12 health per 5 seconds and grants 300 armor for 20 seconds on a ten-minute cooldown.",
      "unique": true,
      "sprite": 5
    },
    {
      "id": 282026,
      "name": "Unyielding Battle Signet",
      "url": "https://www.wowhead.com/forever/item=282026/unyielding-battle-signet",
      "q": 2,
      "via": "AH",
      "source": "BoE · Magronos the Unyielding",
      "stats": {
        "str": 3,
        "sta": 12
      },
      "note": "Cheap Stamina with a little Strength while farming a hit ring. Skip if it would put you below your hit goal.",
      "sprite": 47
    }
  ],
  "trinket": [
    {
      "id": 14557,
      "name": "The Lion Horn of Stormwind",
      "url": "https://www.wowhead.com/forever/item=14557/the-lion-horn-of-stormwind",
      "q": 4,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "def": 8
      },
      "note": "An expensive defensive stopgap. Incoming hits can give the party 725 armor for 30 seconds. Price the Codex first.",
      "unique": true,
      "sprite": 71
    },
    {
      "id": 833,
      "name": "Lifestone",
      "url": "https://www.wowhead.com/forever/item=833/lifestone",
      "q": 4,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {},
      "note": "Temporary safety button with 15 health per 5 seconds. Use to heal 640–960, scaling up with missing health. Eight-minute cooldown.",
      "unique": true,
      "sprite": 74
    },
    {
      "id": 18466,
      "name": "Royal Seal of Eldre'Thalas",
      "url": "https://www.wowhead.com/forever/item=18466/royal-seal-of-eldrethalas",
      "q": 3,
      "via": "Quest",
      "source": "Dire Maul · Codex of Defense",
      "stats": {
        "bv": 30,
        "nr": 15
      },
      "note": "Buy Codex of Defense on the AH and turn it in to Lorekeeper Kildrath in the library. Block value also boosts Shield Slam.",
      "unique": true,
      "sprite": 57,
      "buy": 18357
    },
    {
      "id": 272437,
      "name": "Adaptive Combat Assistant",
      "url": "https://www.wowhead.com/forever/item=272437/adaptive-combat-assistant",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 125 Reals",
      "stats": {
        "exp": 1.1
      },
      "note": "Reduces dodges and parries. Use for a 450 absorb over 15 seconds. Shares the Undermine trinket limit with Grip Stabilizer.",
      "unique": true,
      "group": "Undermine Trinkets",
      "sprite": 27
    },
    {
      "id": 22321,
      "name": "Heart of Wyrmthalak",
      "url": "https://www.wowhead.com/forever/item=22321/heart-of-wyrmthalak",
      "q": 3,
      "via": "Dungeon",
      "source": "LBRS · Overlord Wyrmthalak",
      "stats": {
        "fr": 13
      },
      "note": "Melee and ranged hits can add 112–168 Fire damage. Triple proc damage against Orcs. Swap out against Fire immunity.",
      "unique": true,
      "sprite": 69
    },
    {
      "id": 13965,
      "name": "Blackhand's Breadth",
      "url": "https://www.wowhead.com/forever/item=13965/blackhands-breadth",
      "q": 3,
      "via": "Quest",
      "source": "UBRS · General Drakkisath's Demise",
      "stats": {
        "crit": 1
      },
      "note": "The offensive reward. Activate for 5% extra crit against your target for 20 seconds. Choosing this excludes Mark of Tyranny.",
      "unique": true,
      "group": "General Drakkisath's Demise",
      "sprite": 59
    },
    {
      "id": 11815,
      "name": "Hand of Justice",
      "url": "https://www.wowhead.com/forever/item=11815/hand-of-justice",
      "q": 3,
      "via": "Dungeon",
      "source": "BRD · Emperor Dagran Thaurissan",
      "stats": {
        "ap": 12
      },
      "note": "A melee hit can trigger an extra attack at 1% baseline, tripled against Dwarves. Farm alongside Ironfoe.",
      "unique": true,
      "sprite": 51
    },
    {
      "id": 13966,
      "name": "Mark of Tyranny",
      "url": "https://www.wowhead.com/forever/item=13966/mark-of-tyranny",
      "q": 3,
      "via": "Quest",
      "source": "UBRS · General Drakkisath's Demise",
      "stats": {
        "dodge": 1
      },
      "note": "Use for 620 extra maximum health for 15 seconds. This defensive reward excludes Blackhand's Breadth.",
      "unique": true,
      "group": "General Drakkisath's Demise",
      "sprite": 56
    },
    {
      "id": 272440,
      "name": "Defender's Grip Stabilizer",
      "url": "https://www.wowhead.com/forever/item=272440/defenders-grip-stabilizer",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 125 Reals",
      "stats": {
        "def": 13
      },
      "note": "Use for 8% extra block chance for 15 seconds. Mutually exclusive with Adaptive Combat Assistant.",
      "unique": true,
      "group": "Undermine Trinkets",
      "sprite": 108
    },
    {
      "id": 2802,
      "name": "Blazing Emblem",
      "url": "https://www.wowhead.com/forever/item=2802/blazing-emblem",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {
        "fr": 15
      },
      "note": "Fire burst swap. Activate before a breath for 33 more Fire resistance and a 581 Fire absorb for 15 seconds. Ten-minute cooldown.",
      "unique": true,
      "sprite": 51
    },
    {
      "id": 1713,
      "name": "Ankh of Life",
      "url": "https://www.wowhead.com/forever/item=1713/ankh-of-life",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {},
      "note": "Instantly heal a friendly target for 810–990 every five minutes. For emergency healing only. Its Spirit adds no direct threat.",
      "unique": true,
      "sprite": 106
    },
    {
      "id": 11302,
      "name": "Uther's Strength",
      "url": "https://www.wowhead.com/forever/item=11302/uthers-strength",
      "q": 3,
      "via": "AH",
      "source": "BoE · World drop",
      "stats": {},
      "note": "Incoming melee hits have a 2% chance to trigger a 216 absorb for 15 seconds. Best against packs. Avoid paying a premium.",
      "unique": true,
      "sprite": 53
    },
    {
      "id": 5079,
      "name": "Cold Basilisk Eye",
      "url": "https://www.wowhead.com/forever/item=5079/cold-basilisk-eye",
      "q": 2,
      "via": "AH",
      "source": "BoE · Cold Eye Basilisk",
      "stats": {
        "frost": 9
      },
      "note": "Frost resistance or pull utility. Slows movement and attacks for 15 seconds on susceptible enemies. Assume boss immunity.",
      "unique": true,
      "sprite": 68
    },
    {
      "id": 19289,
      "name": "Darkmoon Card: Maelstrom",
      "url": "https://www.wowhead.com/forever/item=19289/darkmoon-card-maelstrom",
      "q": 4,
      "via": "Other",
      "source": "Darkmoon Faire · Elementals Deck",
      "stats": {},
      "note": "Buy the deck, then redeem it while the Faire is open. Melee hits can trigger 200–300 Nature damage, doubled against Aquatic enemies.",
      "unique": true,
      "sprite": 73,
      "buy": 19267
    },
    {
      "id": 19287,
      "name": "Darkmoon Card: Heroism",
      "url": "https://www.wowhead.com/forever/item=19287/darkmoon-card-heroism",
      "q": 4,
      "via": "Other",
      "source": "Darkmoon Faire · Warlords Deck",
      "stats": {},
      "note": "Buy the deck, then redeem it at the Faire. Melee damage can heal you for 158–238. Primarily useful while farming solo.",
      "unique": true,
      "sprite": 72,
      "buy": 19257
    }
  ],
  "legs": [
    {
      "id": 22385,
      "name": "Titanic Leggings",
      "q": 4,
      "via": "Craft",
      "source": "Armorsmith 300 · BoE",
      "stats": {
        "armor": 598,
        "str": 30,
        "hit": 2,
        "crit": 1
      },
      "note": "Commission if unlisted. Needs 12 Arcanite, 20 Enchanted Thorium, 10 Essence of Earth and 2 Flask of the Titans. Like Lionheart, it adds no Stamina.",
      "url": "https://www.wowhead.com/forever/item=22385/titanic-leggings",
      "sprite": 76
    },
    {
      "id": 13498,
      "name": "Handcrafted Mastersmith Leggings",
      "q": 3,
      "via": "Dungeon",
      "source": "Upper Blackrock Spire · Goraluk Anvilcrack",
      "stats": {
        "armor": 548,
        "str": 25,
        "sta": 12,
        "exp": 1
      },
      "note": "Ask the group to kill Goraluk. Despite the name, these drop from a boss. Expertise helps your frontal attacks land once you have enough hit.",
      "url": "https://www.wowhead.com/forever/item=13498/handcrafted-mastersmith-leggings",
      "sprite": 76
    },
    {
      "id": 14554,
      "name": "Cloudkeeper Legplates",
      "q": 4,
      "via": "AH",
      "source": "World drop · BoE",
      "stats": {
        "armor": 617,
        "str": 20,
        "agi": 20,
        "sta": 20
      },
      "note": "Activate for 100 extra attack power for 30 seconds on the pull. The 15-minute cooldown limits use on repeated attempts.",
      "url": "https://www.wowhead.com/forever/item=14554/cloudkeeper-legplates",
      "sprite": 76
    },
    {
      "id": 12619,
      "name": "Enchanted Thorium Leggings",
      "q": 3,
      "via": "Craft",
      "source": "Armorsmith 300 · BoE",
      "stats": {
        "armor": 575,
        "str": 20,
        "sta": 21,
        "def": 8
      },
      "note": "Pick these over Titanic if you need more health and defense. Reserve 10 Arcanite Bars and 20 Enchanted Thorium Bars before buying the gems.",
      "url": "https://www.wowhead.com/forever/item=12619/enchanted-thorium-leggings",
      "sprite": 76
    },
    {
      "id": 273944,
      "name": "Legplates of Glory",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Crafted tier · BoE",
      "stats": {
        "armor": 598,
        "str": 22,
        "agi": 15,
        "sta": 23,
        "nr": 9,
        "hit": 0.9
      },
      "note": "Buy the finished pair or commission a smith with 5 raid-sourced Malleable Essences of Nature. Uses the Artisan’s Tier allowance.",
      "url": "https://www.wowhead.com/forever/item=273944/legplates-of-glory",
      "unique": true,
      "group": "Artisan's Tier",
      "sprite": 75
    },
    {
      "id": 226868,
      "name": "Legguards of Heroism",
      "q": 3,
      "via": "Quest",
      "source": "Deliana · Ironforge · Tier 0.5 stage 3",
      "stats": {
        "armor": 601,
        "str": 16,
        "sta": 24,
        "def": 7,
        "bv": 21
      },
      "note": "Upgrade Legplates of Valor through the dungeon set chain. The block value also boosts Shield Slam, particularly useful on a defensive set.",
      "url": "https://www.wowhead.com/forever/item=226868/legguards-of-heroism",
      "sprite": 76
    },
    {
      "id": 22672,
      "name": "Sentinel's Plate Legguards",
      "q": 4,
      "via": "PvP",
      "source": "Warsong Gulch · Silverwing Sentinels Exalted",
      "stats": {
        "armor": 646,
        "str": 28,
        "sta": 27,
        "hit": 1,
        "crit": 1
      },
      "note": "Excellent hit, crit and stamina together if already near Exalted. Starting the reputation grind from scratch delays your first raid.",
      "url": "https://www.wowhead.com/forever/item=22672/sentinels-plate-legguards",
      "sprite": 78
    },
    {
      "id": 279265,
      "name": "Azerothium Legplates",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Master Forge · BoE",
      "stats": {
        "armor": 646,
        "str": 24,
        "agi": 18,
        "sta": 27
      },
      "note": "High armor and stamina when your hit is covered. Check the finished price first as the craft takes 3 raid-sourced Malleable Essences of Nature.",
      "url": "https://www.wowhead.com/forever/item=279265/azerothium-legplates",
      "sprite": 77
    },
    {
      "id": 12429,
      "name": "Imperial Plate Leggings",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 280 · Gadgetzan plans",
      "stats": {
        "armor": 507,
        "str": 18,
        "sta": 18
      },
      "note": "A low-cost starter using 44 Thorium Bars and 2 Star Rubies. Keep your Arcanite for Lionheart while you farm Goraluk.",
      "url": "https://www.wowhead.com/forever/item=12429/imperial-plate-leggings",
      "sprite": 76
    }
  ],
  "feet": [
    {
      "id": 287033,
      "name": "Furbolg Berserker's Boots",
      "q": 3,
      "via": "AH",
      "source": "Blackmaw Hold · Trash drop · BoE",
      "stats": {
        "armor": 417,
        "str": 18,
        "exp": 1
      },
      "note": "Expertise reduces both dodges and parries from the front. Cover the missing stamina elsewhere before using these on hard hitters.",
      "url": "https://www.wowhead.com/forever/item=287033/furbolg-berserkers-boots",
      "sprite": 11
    },
    {
      "id": 13070,
      "name": "Sapphiron's Scale Boots",
      "q": 3,
      "via": "AH",
      "source": "World drop · BoE",
      "stats": {
        "armor": 417,
        "str": 14,
        "agi": 9,
        "sta": 14
      },
      "note": "An immediate plate alternative if Furbolg boots are scarce. You gain stamina and agility at the expense of expertise.",
      "url": "https://www.wowhead.com/forever/item=13070/sapphirons-scale-boots",
      "sprite": 14
    },
    {
      "id": 273951,
      "name": "Sabatons of Glory",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Crafted tier · BoE",
      "stats": {
        "armor": 470,
        "str": 13,
        "sta": 20,
        "nr": 7,
        "def": 8,
        "exp": 0.7
      },
      "note": "Retain expertise and add defense. This version uses the Artisan’s Tier allowance and takes 3 raid-sourced Malleable Essences of Nature.",
      "url": "https://www.wowhead.com/forever/item=273951/sabatons-of-glory",
      "unique": true,
      "group": "Artisan's Tier",
      "sprite": 9
    },
    {
      "id": 226857,
      "name": "Battleboots of Heroism",
      "q": 4,
      "via": "Quest",
      "source": "Deliana · Ironforge · Tier 0.5 stage 3",
      "stats": {
        "armor": 470,
        "str": 20,
        "sta": 20,
        "hit": 1
      },
      "note": "Upgrade Boots of Valor. Select this offensive version if you need a full percentage point of hit and want to keep plate armor.",
      "url": "https://www.wowhead.com/forever/item=226857/battleboots-of-heroism",
      "sprite": 13
    },
    {
      "id": 226871,
      "name": "Sabatons of Heroism",
      "q": 4,
      "via": "Quest",
      "source": "Deliana · Ironforge · Tier 0.5 stage 3",
      "stats": {
        "armor": 470,
        "str": 12,
        "sta": 26,
        "hit": 0.7,
        "def": 3
      },
      "note": "Upgrade Boots of Valor. The tank version adds 6 stamina and 3 defense over Battleboots, at a cost of 8 strength and 0.3% hit.",
      "url": "https://www.wowhead.com/forever/item=226871/sabatons-of-heroism",
      "sprite": 13
    },
    {
      "id": 14616,
      "name": "Bloodmail Boots",
      "q": 3,
      "via": "Dungeon",
      "source": "Scholomance · Rooms before Gandling",
      "stats": {
        "armor": 247,
        "str": 9,
        "agi": 8,
        "sta": 10,
        "hit": 1
      },
      "note": "Try the six minibosses before the final fight. Mail gives you hit here at a substantial armor cost compared with plate.",
      "url": "https://www.wowhead.com/forever/item=14616/bloodmail-boots",
      "sprite": 10
    },
    {
      "id": 13381,
      "name": "Master Cannoneer Boots",
      "q": 3,
      "via": "Dungeon",
      "source": "Stratholme Living · Cannon Master Willey",
      "stats": {
        "armor": 438,
        "str": 10,
        "sta": 21,
        "block": 1
      },
      "note": "Plate with stamina and block chance for frequent small hits. Block chance and Shield Slam’s block value are separate stats.",
      "url": "https://www.wowhead.com/forever/item=13381/master-cannoneer-boots",
      "sprite": 15
    },
    {
      "id": 12426,
      "name": "Imperial Plate Boots",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 270 · Gadgetzan plans",
      "stats": {
        "armor": 386,
        "str": 13,
        "sta": 12
      },
      "note": "Craft with 34 Thorium Bars, a Star Ruby and an Aquamarine. Useful while waiting for Furbolg boots or the Valor upgrade.",
      "url": "https://www.wowhead.com/forever/item=12426/imperial-plate-boots",
      "sprite": 12
    },
    {
      "id": 14549,
      "name": "Boots of Avoidance",
      "q": 4,
      "via": "AH",
      "source": "World drop · BoE",
      "stats": {
        "armor": 360,
        "str": 6,
        "sta": 11,
        "dodge": 1.5
      },
      "note": "An avoidance swap if inexpensive. The low armor and lack of hit or expertise limit their use for boss threat.",
      "url": "https://www.wowhead.com/forever/item=14549/boots-of-avoidance",
      "sprite": 14
    }
  ],
  "back": [
    {
      "id": 287044,
      "name": "Predator's Shroud",
      "q": 3,
      "via": "AH",
      "source": "The Shaper’s Terrace · BoE",
      "stats": {
        "armor": 43,
        "agi": 9,
        "sta": 14,
        "ap": 11
      },
      "note": "A useful mix of attack power, agility and health for first pulls. Check the auction house before farming the dinosaurs yourself.",
      "url": "https://www.wowhead.com/forever/item=287044/predators-shroud",
      "sprite": 64
    },
    {
      "id": 272414,
      "name": "Howler's Furs",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 75 Reals",
      "stats": {
        "armor": 46,
        "sta": 8,
        "hit": 1,
        "ap": 28
      },
      "note": "Spend dungeon currency on this for threat. You gain 28 attack power over Stalwart Cloak but give up 80 armor and 6 stamina.",
      "url": "https://www.wowhead.com/forever/item=272414/howlers-furs",
      "sprite": 62
    },
    {
      "id": 18511,
      "name": "Shifting Cloak",
      "q": 4,
      "via": "Craft",
      "source": "Leatherworking 300 · BoE",
      "stats": {
        "armor": 48,
        "agi": 17,
        "sta": 8,
        "dodge": 1
      },
      "note": "Agility supports melee crit as well as avoidance. Ask a leatherworker for a quote before committing to the 12 Essences of Air.",
      "url": "https://www.wowhead.com/forever/item=18511/shifting-cloak",
      "sprite": 67
    },
    {
      "id": 272415,
      "name": "Stalwart Cloak",
      "q": 3,
      "via": "Reals",
      "source": "Booty Bay · Pix Xizzix · 75 Reals",
      "stats": {
        "armor": 126,
        "sta": 14,
        "hit": 1
      },
      "note": "A tankier alternative to Howler’s Furs with the same hit. The displayed armor includes the extra 80 from its tooltip.",
      "url": "https://www.wowhead.com/forever/item=272415/stalwart-cloak",
      "sprite": 63
    },
    {
      "id": 13340,
      "name": "Cape of the Black Baron",
      "q": 3,
      "via": "Dungeon",
      "source": "Stratholme Undead · Baron Rivendare",
      "stats": {
        "armor": 45,
        "agi": 15,
        "ap": 20
      },
      "note": "Pursue this alongside Legplates of Valor. A strong threat swap when you can give up hit and stamina.",
      "url": "https://www.wowhead.com/forever/item=13340/cape-of-the-black-baron",
      "sprite": 67
    },
    {
      "id": 10258,
      "name": "Adventurer's Cape of the Tiger",
      "q": 2,
      "via": "AH",
      "source": "World drop · Specific random suffix",
      "stats": {
        "armor": 39,
        "agi": 10,
        "str": 10
      },
      "note": "Look for the Tiger roll with 10 agility and 10 strength. Other variants of this green cape have different stats.",
      "url": "https://www.wowhead.com/forever/item=10258/adventurers-cape?bonus=12727",
      "sprite": 61
    },
    {
      "id": 284262,
      "name": "Howling Hide",
      "q": 2,
      "via": "AH",
      "source": "Mezzir the Howler · BoE",
      "stats": {
        "armor": 37,
        "str": 12
      },
      "note": "A temporary threat piece if listed cheaply. Its proc reduces enemy attack power by 60 for 30 seconds. No stamina on this piece.",
      "url": "https://www.wowhead.com/forever/item=284262/howling-hide",
      "sprite": 65
    },
    {
      "id": 18413,
      "name": "Cloak of Warding",
      "q": 3,
      "via": "Craft",
      "source": "Tailoring 280 · BoE",
      "stats": {
        "armor": 214,
        "def": 5
      },
      "note": "A physical mitigation swap for heavy melee damage. The armor total already includes the additional 170 armor.",
      "url": "https://www.wowhead.com/forever/item=18413/cloak-of-warding",
      "sprite": 60
    },
    {
      "id": 13397,
      "name": "Stoneskin Gargoyle Cape",
      "q": 3,
      "via": "Dungeon",
      "source": "Stratholme Undead · Stonespine",
      "stats": {
        "armor": 94,
        "str": 7,
        "agi": 8,
        "sta": 14
      },
      "note": "Check for this rare spawn on Baron runs. It adds armor while keeping both strength and agility.",
      "url": "https://www.wowhead.com/forever/item=13397/stoneskin-gargoyle-cape",
      "sprite": 66
    }
  ],
  "head": [
    {
      "id": 12640,
      "name": "Lionheart Helm",
      "q": 4,
      "via": "Craft",
      "source": "Armorsmith 300 · Plans: Lionheart Helm",
      "stats": {
        "armor": 565,
        "str": 18,
        "hit": 2,
        "crit": 2
      },
      "note": "Strongest threat pick here while you need hit. It has no Stamina. Compare a commission with buying the plans for one craft.",
      "url": "https://www.foreverwiki.net/w/Lionheart_Helm/",
      "sprite": 39
    },
    {
      "id": 22411,
      "name": "Helm of the Executioner",
      "q": 3,
      "via": "Dungeon",
      "source": "Stratholme · Baron Rivendare",
      "stats": {
        "armor": 534,
        "str": 15,
        "sta": 23,
        "hit": 1.5
      },
      "note": "Gain 23 Stamina while keeping most of Lionheart’s hit. A useful swap for heavy boss swings.",
      "url": "https://www.foreverwiki.net/w/Helm_of_the_Executioner/",
      "sprite": 34
    },
    {
      "id": 12620,
      "name": "Enchanted Thorium Helm",
      "q": 3,
      "via": "Craft",
      "source": "Blacksmithing 300 · Enchanted Thorium plans",
      "stats": {
        "armor": 526,
        "str": 12,
        "sta": 25,
        "def": 9
      },
      "note": "A defensive swap that costs six Arcanite Bars. Recheck hit before removing Lionheart.",
      "url": "https://www.foreverwiki.net/w/Enchanted_Thorium_Helm/",
      "sprite": 35
    },
    {
      "id": 20521,
      "name": "Fury Visor",
      "q": 3,
      "via": "Quest",
      "source": "Sunken Temple · Voodoo Feathers",
      "stats": {
        "armor": 445,
        "str": 18,
        "hit": 1,
        "crit": 1
      },
      "note": "A stopgap if you already chose it. Taking the visor costs your Diamond Flask quest reward.",
      "url": "https://www.foreverwiki.net/w/Fury_Visor/",
      "group": "Voodoo Feathers",
      "sprite": 34
    },
    {
      "id": 226869,
      "name": "Faceguard of Heroism",
      "q": 4,
      "via": "Quest",
      "source": "Ironforge · Deliana · Tier 0.5 stage 4",
      "stats": {
        "armor": 556,
        "str": 18,
        "sta": 33,
        "def": 9
      },
      "note": "Choose the Immoveable set after upgrading Valor. Keep this for survival when you can cover hit elsewhere.",
      "url": "https://www.foreverwiki.net/w/Faceguard_of_Heroism/",
      "sprite": 35
    },
    {
      "id": 2245,
      "name": "Helm of Narv",
      "q": 4,
      "via": "AH",
      "source": "Auction House · BoE world drop",
      "stats": {
        "armor": 309,
        "agi": 18,
        "sta": 32,
        "ap": 22
      },
      "note": "Mail with high Stamina and Agility. You give up 256 armor compared with Lionheart before Agility.",
      "url": "https://www.foreverwiki.net/w/Helm_of_Narv/",
      "sprite": 37
    },
    {
      "id": 16731,
      "name": "Helm of Valor",
      "q": 3,
      "via": "Dungeon",
      "source": "Scholomance · Darkmaster Gandling",
      "stats": {
        "armor": 526,
        "str": 15,
        "agi": 9,
        "sta": 27
      },
      "note": "Save for the final Heroism turn-in. Also restores 8 health every five seconds.",
      "url": "https://www.foreverwiki.net/w/Helm_of_Valor/",
      "sprite": 35
    },
    {
      "id": 12427,
      "name": "Imperial Plate Helm",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 270 · Gadgetzan plans",
      "stats": {
        "armor": 456,
        "str": 18,
        "sta": 17
      },
      "note": "A readily crafted bridge. Two Imperial Plate pieces grant 7 Defense and three add 1% hit.",
      "url": "https://www.wowhead.com/forever/item=12427/imperial-plate-helm",
      "sprite": 38
    },
    {
      "id": 12612,
      "name": "Runic Plate Helm",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 280 · Runic Plate plans",
      "stats": {
        "armor": 471,
        "sta": 19,
        "fr": 14,
        "nr": 14
      },
      "note": "A situational fire and nature resistance swap. It sacrifices all of Lionheart’s hit and crit.",
      "url": "https://www.foreverwiki.net/w/Runic_Plate_Helm/",
      "sprite": 36
    }
  ],
  "shoulder": [
    {
      "id": 273950,
      "name": "Pauldrons of Glory",
      "q": 4,
      "via": "Craft",
      "source": "BoE · Hyjal shoulder specialist · Raid materials",
      "stats": {
        "armor": 513,
        "str": 13,
        "sta": 21,
        "nr": 6,
        "exp": 0.9,
        "def": 7
      },
      "note": "Crafted tier available as a BoE. Only one Artisan’s Tier piece can be worn. Buy or commission if you lack the specialization.",
      "url": "https://www.foreverwiki.net/w/Pauldrons_of_Glory/",
      "group": "Artisan's Tier",
      "unique": true,
      "sprite": 91
    },
    {
      "id": 287042,
      "name": "Pauldrons of the Stone Guardian",
      "q": 3,
      "via": "AH",
      "source": "Auction House · BoE plate",
      "stats": {
        "armor": 478,
        "sta": 12,
        "ap": 24,
        "def": 6
      },
      "note": "Solid threat and Defense in a single purchase. Check this listing first if Glory is too expensive.",
      "url": "https://www.foreverwiki.net/w/Pauldrons_of_the_Stone_Guardian/",
      "sprite": 89
    },
    {
      "id": 271959,
      "name": "Theramore Spaulders",
      "q": 4,
      "via": "Rep",
      "source": "Theramore Expeditionary Force · Exalted",
      "stats": {
        "armor": 553,
        "str": 12,
        "sta": 27,
        "crit": 1
      },
      "note": "Buy from Bryanna Embreeze in the Barrens. Plate with crit and high Stamina for bosses. Frees the Artisan’s Tier slot.",
      "url": "https://www.foreverwiki.net/w/Theramore_Spaulders/",
      "sprite": 88
    },
    {
      "id": 226867,
      "name": "Pauldrons of Heroism",
      "q": 3,
      "via": "Quest",
      "source": "Ironforge · Deliana · Tier 0.5 stage 3",
      "stats": {
        "armor": 507,
        "str": 12,
        "agi": 10,
        "sta": 18,
        "def": 5
      },
      "note": "Choose Immoveable at Anthion’s Parting Words. A useful defensive swap with Agility for the Heroism set.",
      "url": "https://www.foreverwiki.net/w/Pauldrons_of_Heroism/",
      "sprite": 90
    },
    {
      "id": 12927,
      "name": "Truestrike Shoulders",
      "q": 3,
      "via": "Dungeon",
      "source": "Upper Blackrock Spire · Pyroguard Emberseer",
      "stats": {
        "armor": 129,
        "sta": 10,
        "hit": 1.5,
        "ap": 24
      },
      "note": "Early boss. Leather gives up 384 armor versus Glory. Reserve for a hit shortfall when damage intake permits.",
      "url": "https://www.foreverwiki.net/w/Truestrike_Shoulders/",
      "sprite": 86
    },
    {
      "id": 287022,
      "name": "Spaulders of Containment",
      "q": 3,
      "via": "AH",
      "source": "Auction House · Alcaz Prison BoE",
      "stats": {
        "armor": 233,
        "str": 10,
        "sta": 15,
        "exp": 1
      },
      "note": "Mail threat swap. Expertise lowers enemy dodges and parries, while missed attacks still need hit.",
      "url": "https://www.foreverwiki.net/w/Spaulders_of_Containment/",
      "sprite": 88
    },
    {
      "id": 14552,
      "name": "Stockade Pauldrons",
      "q": 4,
      "via": "AH",
      "source": "Auction House · BoE world drop",
      "stats": {
        "armor": 472,
        "sta": 20,
        "def": 10
      },
      "note": "A defensive purchase for physical damage. The 12 spell power contributes little to warrior threat.",
      "url": "https://www.foreverwiki.net/w/Stockade_Pauldrons/",
      "sprite": 87
    },
    {
      "id": 16733,
      "name": "Spaulders of Valor",
      "q": 3,
      "via": "Dungeon",
      "source": "Upper Blackrock Spire · Warchief Rend Blackhand",
      "stats": {
        "armor": 470,
        "str": 11,
        "agi": 9,
        "sta": 17,
        "def": 4
      },
      "note": "Keep these for the third Heroism upgrade alongside the Valor boots and legs.",
      "url": "https://www.foreverwiki.net/w/Spaulders_of_Valor/",
      "sprite": 90
    },
    {
      "id": 12428,
      "name": "Imperial Plate Shoulders",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 240 · Gadgetzan plans",
      "stats": {
        "armor": 380,
        "str": 12,
        "sta": 11
      },
      "note": "A practical way to reach two or three Imperial Plate pieces if the auction house is thin.",
      "url": "https://www.wowhead.com/forever/item=12428/imperial-plate-shoulders",
      "sprite": 85
    }
  ],
  "chest": [
    {
      "id": 252484,
      "name": "Timbermaw Tunic",
      "q": 4,
      "via": "Craft",
      "source": "Leatherworking 300 · commission or buy",
      "stats": {
        "armor": 187,
        "str": 33,
        "agi": 18,
        "crit": 1
      },
      "note": "High threat, low protection. This leather chest gives up 470 armor and 26 Stamina versus Enchanted Thorium. Switch to plate for heavy hits.",
      "url": "https://www.foreverwiki.net/w/Timbermaw_Tunic/",
      "sprite": 21
    },
    {
      "id": 12618,
      "name": "Enchanted Thorium Breastplate",
      "q": 3,
      "via": "Craft",
      "source": "Blacksmithing 300 · Enchanted Thorium plans",
      "stats": {
        "armor": 657,
        "str": 12,
        "sta": 26,
        "def": 9
      },
      "note": "A dependable plate purchase for progression. The recipe uses eight Arcanite Bars, so compare with a finished piece.",
      "url": "https://www.foreverwiki.net/w/Enchanted_Thorium_Breastplate/",
      "sprite": 25
    },
    {
      "id": 226862,
      "name": "Breastplate of Heroism",
      "q": 4,
      "via": "Quest",
      "source": "Ironforge · Deliana · Tier 0.5 stage 4",
      "stats": {
        "armor": 684,
        "str": 21,
        "agi": 13,
        "sta": 26,
        "hit": 1
      },
      "note": "Choose the Unstoppable helm and chest set. Regain plate armor and Stamina while adding hit for boss threat.",
      "url": "https://www.foreverwiki.net/w/Breastplate_of_Heroism/",
      "sprite": 22
    },
    {
      "id": 13067,
      "name": "Hydralick Armor",
      "q": 3,
      "via": "AH",
      "source": "Auction House · BoE world drop",
      "stats": {
        "armor": 567,
        "str": 13,
        "agi": 8,
        "sta": 20,
        "fr": 10
      },
      "note": "A single purchase with both offensive stats and Stamina. Useful if Enchanted Thorium would consume your helm budget.",
      "url": "https://www.foreverwiki.net/w/Hydralick_Armor/",
      "sprite": 23
    },
    {
      "id": 15413,
      "name": "Ornate Adamantium Breastplate",
      "q": 3,
      "via": "Quest",
      "source": "Western Plaguelands · In Dreams",
      "stats": {
        "armor": 807,
        "str": 9,
        "sta": 22,
        "def": 10
      },
      "note": "High armor without a rare drop. Choosing this reward means giving up Mark of Fordring.",
      "url": "https://www.foreverwiki.net/w/Ornate_Adamantium_Breastplate/",
      "group": "In Dreams",
      "sprite": 24
    },
    {
      "id": 226872,
      "name": "Chestguard of Heroism",
      "q": 4,
      "via": "Quest",
      "source": "Ironforge · Deliana · Tier 0.5 stage 4",
      "stats": {
        "armor": 684,
        "str": 18,
        "agi": 12,
        "sta": 29,
        "def": 9
      },
      "note": "Choose the Immoveable set. Gives 9 Defense and 3 more Stamina than the offensive Breastplate, at the cost of 1% hit and some stats.",
      "url": "https://www.foreverwiki.net/w/Chestguard_of_Heroism/",
      "sprite": 22
    },
    {
      "id": 12422,
      "name": "Imperial Plate Chest",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 275 · Gadgetzan plans",
      "stats": {
        "armor": 570,
        "str": 18,
        "sta": 17
      },
      "note": "Budget Strength and Stamina with a route to the Imperial Plate two- and three-piece bonuses.",
      "url": "https://www.wowhead.com/forever/item=12422/imperial-plate-chest",
      "sprite": 25
    },
    {
      "id": 16730,
      "name": "Breastplate of Valor",
      "q": 3,
      "via": "Dungeon",
      "source": "Upper Blackrock Spire · General Drakkisath",
      "stats": {
        "armor": 657,
        "str": 15,
        "agi": 10,
        "sta": 24
      },
      "note": "Farm alongside the Valor shoulders and keep this for the last Heroism turn-in.",
      "url": "https://www.foreverwiki.net/w/Breastplate_of_Valor/",
      "sprite": 22
    },
    {
      "id": 12613,
      "name": "Runic Breastplate",
      "q": 2,
      "via": "Craft",
      "source": "Blacksmithing 285 · Runic Breastplate plans",
      "stats": {
        "armor": 588,
        "sta": 18,
        "fr": 15,
        "nr": 15
      },
      "note": "Craft for specific fire or nature damage if needed. No offensive stats.",
      "url": "https://www.foreverwiki.net/w/Runic_Breastplate/",
      "sprite": 26
    }
  ],
  "main": [
    {
      "id": 22384,
      "name": "Persuader",
      "q": 4,
      "via": "Craft",
      "source": "Master Hammersmith 300 · BoE",
      "stats": {
        "dps": 45.71,
        "speed": 2.8,
        "hit": 1,
        "crit": 1
      },
      "note": "Buy the mace or commission a Hammersmith. The hit and crit help establish threat, but swings are slow.",
      "url": "https://www.wowhead.com/forever/item=22384/persuader",
      "unique": true,
      "sprite": 33
    },
    {
      "id": 14555,
      "name": "Alcor's Sunrazor",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 45.38,
        "speed": 1.3,
        "fr": 10
      },
      "note": "Fast dagger for frequent Heroic Strikes when rage is plentiful. Its Fire proc loses value against resistant enemies.",
      "url": "https://www.wowhead.com/forever/item=14555/alcors-sunrazor",
      "sprite": 95
    },
    {
      "id": 279259,
      "name": "Ironwood Blade",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Raid materials · BoE",
      "stats": {
        "dps": 47.29,
        "speed": 2.4,
        "str": 8,
        "sta": 12,
        "hit": 1
      },
      "note": "Buy the finished sword for hit and stamina. Crafting needs a soulbound plan and two Malleable Essences of Nature.",
      "url": "https://www.wowhead.com/forever/item=279259/ironwood-blade",
      "unique": true,
      "sprite": 92
    },
    {
      "id": 13952,
      "name": "Iceblade Hacker",
      "q": 3,
      "via": "Dungeon",
      "source": "Scholomance · Ras Frostwhisper",
      "stats": {
        "dps": 20.33,
        "speed": 2
      },
      "note": "Physical DPS only. Each qualifying melee hit adds 41 Frost damage, plus an occasional Frost burst. Ras also drops Intricately Runed Shield.",
      "url": "https://www.wowhead.com/forever/item=13952/iceblade-hacker",
      "sprite": 0
    },
    {
      "id": 280022,
      "name": "Scaleguard Scimitar",
      "q": 3,
      "via": "Dungeon",
      "source": "Shaper’s Terrace · Direhorn Matriarch",
      "stats": {
        "dps": 41.36,
        "speed": 2.2,
        "sta": 8,
        "ap": 14,
        "bv": 12
      },
      "note": "The block value increases Shield Slam damage. Pair this farm with Thunderhoof for the rifle.",
      "url": "https://www.wowhead.com/forever/item=280022/scaleguard-scimitar",
      "sprite": 94
    },
    {
      "id": 2244,
      "name": "Krol Blade",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 40.89,
        "speed": 2.8,
        "str": 7,
        "sta": 5,
        "crit": 1
      },
      "note": "Keep it if you own it. Avoid a large premium if you still need hit or can farm Scholomance.",
      "url": "https://www.wowhead.com/forever/item=2244/krol-blade",
      "sprite": 93
    },
    {
      "id": 12798,
      "name": "Annihilator",
      "q": 3,
      "via": "Craft",
      "source": "Master Axesmith 300 · BoE",
      "stats": {
        "dps": 41.25,
        "speed": 2.4,
        "ap": 14
      },
      "note": "A proc removes 165 armor per stack, up to three. Coordinate with your raid before paying for the debuff.",
      "url": "https://www.wowhead.com/forever/item=12798/annihilator",
      "unique": true,
      "sprite": 1
    },
    {
      "id": 15806,
      "name": "Mirah's Song",
      "q": 3,
      "via": "Quest",
      "source": "Scholomance · Kirtonos the Herald",
      "stats": {
        "dps": 40,
        "speed": 1.8,
        "str": 9,
        "agi": 9
      },
      "note": "Follow Eva Sarkhoff’s chain and choose this fast sword. It also restores 8 health per 5 seconds.",
      "url": "https://www.wowhead.com/forever/item=15806/mirahs-song",
      "group": "Kirtonos the Herald",
      "sprite": 95
    },
    {
      "id": 11684,
      "name": "Ironfoe",
      "q": 4,
      "via": "Dungeon",
      "source": "Blackrock Depths · Emperor Dagran Thaurissan",
      "stats": {
        "dps": 43.54,
        "speed": 2.4
      },
      "note": "The two-extra-attack proc drives its threat. Treat this rare drop as a long-term bonus and raid with another weapon meanwhile.",
      "url": "https://www.wowhead.com/forever/item=11684/ironfoe",
      "unique": true,
      "sprite": 105
    }
  ],
  "shield": [
    {
      "id": 1169,
      "name": "Blackskull Shield",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "armor": 1895,
        "bv": 30,
        "sta": 5,
        "exp": 1
      },
      "note": "Cuts enemy dodge and parry by 1 percentage point each. Its low stamina and block value call for a sturdier swap on heavy hits.",
      "url": "https://www.wowhead.com/forever/item=1169/blackskull-shield",
      "sprite": 107
    },
    {
      "id": 279262,
      "name": "Evergreen Shield",
      "q": 4,
      "via": "Craft",
      "source": "Blacksmithing 300 · Raid materials · BoE",
      "stats": {
        "armor": 2468,
        "bv": 44,
        "sta": 16,
        "crit": 1
      },
      "note": "Stamina and crit make this useful despite the spell bonuses. Buy the shield or commission a smith with the Barrow Deeps plan.",
      "url": "https://www.wowhead.com/forever/item=279262/evergreen-shield",
      "sprite": 83
    },
    {
      "id": 18696,
      "name": "Intricately Runed Shield",
      "q": 3,
      "via": "Dungeon",
      "source": "Scholomance · Ras Frostwhisper",
      "stats": {
        "armor": 2121,
        "bv": 62,
        "sta": 8
      },
      "note": "39 base block plus 23 bonus block value. The same boss drops Iceblade Hacker.",
      "url": "https://www.wowhead.com/forever/item=18696/intricately-runed-shield",
      "sprite": 80
    },
    {
      "id": 19321,
      "name": "The Immovable Object",
      "q": 4,
      "via": "Rep",
      "source": "Stormpike Guard · Exalted · Alterac Valley",
      "stats": {
        "armor": 2291,
        "bv": 66,
        "sta": 14
      },
      "note": "41 base block plus 25 bonus. A durable boss swap with strong Shield Slams. Earn reputation toward Don Julio’s Band at the same time.",
      "url": "https://www.wowhead.com/forever/item=19321/the-immovable-object",
      "unique": true,
      "sprite": 104
    },
    {
      "id": 280063,
      "name": "Bloodfur Bulwark",
      "q": 3,
      "via": "Dungeon",
      "source": "Blackmaw Hold · Withermaw",
      "stats": {
        "armor": 2057,
        "bv": 53,
        "sta": 10,
        "block": 2
      },
      "note": "38 base block plus 15 bonus, with extra block chance. An alternative while building Stormpike reputation.",
      "url": "https://www.wowhead.com/forever/item=280063/bloodfur-bulwark",
      "sprite": 82
    },
    {
      "id": 1168,
      "name": "Skullflame Shield",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "armor": 2256,
        "bv": 40,
        "fr": 10,
        "sr": 10
      },
      "note": "Life drain and nearby Fire damage can trigger when struck. Best used against packs, especially when farming.",
      "url": "https://www.wowhead.com/forever/item=1168/skullflame-shield",
      "sprite": 79
    },
    {
      "id": 12602,
      "name": "Draconian Deflector",
      "q": 3,
      "via": "Dungeon",
      "source": "Upper Blackrock Spire · General Drakkisath",
      "stats": {
        "armor": 2153,
        "bv": 40,
        "sta": 7,
        "fr": 8,
        "def": 10
      },
      "note": "A defense and Fire resistance swap. Use it when survival is limiting your pull.",
      "url": "https://www.wowhead.com/forever/item=12602/draconian-deflector",
      "sprite": 84
    },
    {
      "id": 1979,
      "name": "Wall of the Dead",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "armor": 1937,
        "bv": 34,
        "sta": 15,
        "str": 11
      },
      "note": "Immediate stamina and Strength. Its occasional 150 armor buff is excluded from static totals.",
      "url": "https://www.wowhead.com/forever/item=1979/wall-of-the-dead",
      "sprite": 80
    },
    {
      "id": 1203,
      "name": "Aegis of Stormwind",
      "q": 3,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "armor": 1867,
        "bv": 33,
        "sta": 15,
        "str": 6
      },
      "note": "Simple stamina fallback if inexpensive. Wall of the Dead gives more Strength and armor at the same stamina.",
      "url": "https://www.wowhead.com/forever/item=1203/aegis-of-stormwind",
      "sprite": 81
    }
  ],
  "ranged": [
    {
      "id": 2100,
      "name": "Precisely Calibrated Boomstick",
      "q": 4,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 27.78,
        "speed": 2.7,
        "agi": 7,
        "crit": 0.5
      },
      "note": "A quick source of direct crit plus Agility. Skip an inflated asking price if you still need hit.",
      "url": "https://www.wowhead.com/forever/item=2100/precisely-calibrated-boomstick",
      "sprite": 102
    },
    {
      "id": 18323,
      "name": "Satyr's Bow",
      "q": 3,
      "via": "Dungeon",
      "source": "Dire Maul East · Zevrim Thornhoof",
      "stats": {
        "dps": 29.79,
        "speed": 2.4,
        "hit": 1,
        "ap": 4
      },
      "note": "Full point of hit for melee and 4 attack power. Another 6 attack power applies only against elementals.",
      "url": "https://www.wowhead.com/forever/item=18323/satyrs-bow",
      "sprite": 96
    },
    {
      "id": 280020,
      "name": "Deep Jungle Rifle",
      "q": 3,
      "via": "Dungeon",
      "source": "Shaper’s Terrace · Thunderhoof",
      "stats": {
        "dps": 32.26,
        "speed": 3.1,
        "sta": 5,
        "ap": 14,
        "hit": 0.5
      },
      "note": "Covers a half-point hit gap without sacrificing stamina. Run this alongside Scaleguard Scimitar.",
      "url": "https://www.wowhead.com/forever/item=280020/deep-jungle-rifle",
      "sprite": 101
    },
    {
      "id": 13023,
      "name": "Eaglehorn Long Bow",
      "q": 3,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 32.22,
        "speed": 1.8,
        "agi": 10,
        "sta": 4
      },
      "note": "Agility and stamina for a quick defensive swap if you already have enough hit.",
      "url": "https://www.wowhead.com/forever/item=13023/eaglehorn-long-bow",
      "sprite": 97
    },
    {
      "id": 12651,
      "name": "Blackcrow",
      "q": 3,
      "via": "Dungeon",
      "source": "Lower Blackrock Spire · Shadow Hunter Vosh’gajin",
      "stats": {
        "dps": 30.31,
        "speed": 3.2,
        "agi": 3,
        "hit": 0.9
      },
      "note": "Nearly a full point of hit. Check the remaining 0.1 percentage point before replacing Satyr’s Bow.",
      "url": "https://www.wowhead.com/forever/item=12651/blackcrow",
      "sprite": 98
    },
    {
      "id": 13040,
      "name": "Heartseeking Crossbow",
      "q": 3,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 28.87,
        "speed": 3.1,
        "agi": 9,
        "sta": 4
      },
      "note": "A close alternative to Eaglehorn. The occasional Shadowbolt affects ranged shots only.",
      "url": "https://www.wowhead.com/forever/item=13040/heartseeking-crossbow",
      "sprite": 98
    },
    {
      "id": 13138,
      "name": "The Silencer",
      "q": 3,
      "via": "AH",
      "source": "World drop · Bind on equip",
      "stats": {
        "dps": 22.32,
        "speed": 2.8,
        "ap": 14
      },
      "note": "Low-level gun with 14 unrestricted attack power. A cheap stopgap if listed below the higher-level options.",
      "url": "https://www.wowhead.com/forever/item=13138/the-silencer",
      "sprite": 103
    },
    {
      "id": 16007,
      "name": "Flawless Arcanite Rifle",
      "q": 3,
      "via": "Craft",
      "source": "Engineering 300 · BoE",
      "stats": {
        "dps": 31.17,
        "speed": 3,
        "sta": 9
      },
      "note": "Crafted stamina option. The 10 ranged attack power does not raise melee threat. Compare prices before spending ten Arcanite Bars.",
      "url": "https://www.wowhead.com/forever/item=16007/flawless-arcanite-rifle",
      "sprite": 100
    },
    {
      "id": 19107,
      "name": "Bloodseeker",
      "q": 3,
      "via": "PvP",
      "source": "Alterac Valley · Hero of the Stormpike",
      "stats": {
        "dps": 32.27,
        "speed": 3.3,
        "str": 8,
        "agi": 7
      },
      "note": "Choose this crossbow after the Alliance victory quest if you have enough hit. It competes with the other quest rewards.",
      "url": "https://www.wowhead.com/forever/item=19107/bloodseeker",
      "group": "Hero of the Stormpike",
      "sprite": 99
    }
  ]
};
