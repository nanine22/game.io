// ============================================================
//  data.js  –  Anime character database & game configuration
// ============================================================

const ANIME_CHARACTERS = [
  {
    id: 1, name: "Naruto Uzumaki", anime: "Naruto",
    gender: "Male", origin: "Japan (Hidden Leaf)", type: "Ninja",
    hair: "Yellow", eyes: "Blue", power: "Chakra / Ninjutsu",
    firstAir: 2002, studio: "Pierrot",
    img: "https://play.google.com/store/apps/details?id=gg.sekai.nnc&hl=th"
  },
  {
    id: 2, name: "Sasuke Uchiha", anime: "Naruto",
    gender: "Male", origin: "Japan (Hidden Leaf)", type: "Ninja",
    hair: "Black", eyes: "Black/Red", power: "Sharingan / Lightning",
    firstAir: 2002, studio: "Pierrot",
    img: "https://naruto.fandom.com/wiki/Sasuke_Uchiha"
  },
  {
    id: 3, name: "Monkey D. Luffy", anime: "One Piece",
    gender: "Male", origin: "East Blue", type: "Pirate",
    hair: "Black", eyes: "Black", power: "Gomu Gomu no Mi",
    firstAir: 1999, studio: "Toei Animation",
    img: "https://3second.co.id/blog/stories/luffy-one-piece"
  },
  {
    id: 4, name: "Roronoa Zoro", anime: "One Piece",
    gender: "Male", origin: "East Blue", type: "Pirate / Swordsman",
    hair: "Green", eyes: "Black", power: "Three Sword Style",
    firstAir: 1999, studio: "Toei Animation",
    img: "https://as.com/meristation/noticias/one-piece-tiene-nuevos-carteles-de-recompensa-y-el-zoro-vs-sanji-se-caldea-n/"
  },
  {
    id: 5, name: "Goku", anime: "Dragon Ball Z",
    gender: "Male", origin: "Planet Vegeta", type: "Saiyan",
    hair: "Black/Yellow", eyes: "Black/Green", power: "Ki / Super Saiyan",
    firstAir: 1989, studio: "Toei Animation",
    img: "https://comicbook.com/anime/news/dragon-ball-super-manga-goku-training-fail/"
  },
  {
    id: 6, name: "Vegeta", anime: "Dragon Ball Z",
    gender: "Male", origin: "Planet Vegeta", type: "Saiyan",
    hair: "Black", eyes: "Black", power: "Ki / Super Saiyan",
    firstAir: 1989, studio: "Toei Animation",
    img: "https://www.otaku-discount.com/blog/dragon-ball-transformation-vegeta-seisme-goku.html"
  },
  {
    id: 7, name: "Ichigo Kurosaki", anime: "Bleach",
    gender: "Male", origin: "Japan (Karakura)", type: "Soul Reaper",
    hair: "Orange", eyes: "Brown", power: "Zanpakuto / Hollow",
    firstAir: 2004, studio: "Pierrot",
    img: "https://comicbook.com/anime/news/bleach-tybw-ichigo-horn-of-salvation-rebirth-of-souls/"
  },
  {
    id: 8, name: "Rukia Kuchiki", anime: "Bleach",
    gender: "Female", origin: "Soul Society", type: "Soul Reaper",
    hair: "Black", eyes: "Violet", power: "Ice Zanpakuto",
    firstAir: 2004, studio: "Pierrot",
    img: "https://bleach.fandom.com/wiki/Rukia_Kuchiki/Anime_Continuity"
  },
  {
    id: 9, name: "Eren Yeager", anime: "Attack on Titan",
    gender: "Male", origin: "Paradis Island", type: "Titan Shifter",
    hair: "Brown", eyes: "Green", power: "Attack / Founding Titan",
    firstAir: 2013, studio: "MAPPA / WIT",
    img: "https://medium.com/@zeliche/eren-yeager-deep-character-analysis-hero-villain-or-victim-of-fate-38e17ab3ab37"
  },
  {
    id: 10, name: "Mikasa Ackerman", anime: "Attack on Titan",
    gender: "Female", origin: "Paradis Island", type: "Soldier",
    hair: "Black", eyes: "Gray", power: "Ackerman Strength",
    firstAir: 2013, studio: "MAPPA / WIT",
    img: "https://www.charactour.com/hub/characters/view/Mikasa-Ackermann.Attack-on-Titan"
  },
  {
    id: 11, name: "Edward Elric", anime: "Fullmetal Alchemist",
    gender: "Male", origin: "Resembool (Amestris)", type: "Alchemist",
    hair: "Yellow/Blonde", eyes: "Gold", power: "Alchemy",
    firstAir: 2003, studio: "Bones",
    img: "https://fma.fandom.com/wiki/Edward_Elric/2003_Anime"
  },
  {
    id: 12, name: "Roy Mustang", anime: "Fullmetal Alchemist",
    gender: "Male", origin: "Amestris", type: "Alchemist / Colonel",
    hair: "Black", eyes: "Black", power: "Flame Alchemy",
    firstAir: 2003, studio: "Bones",
    img: "https://www.cbr.com/fullmetal-alchemist-times-roy-mustang-was-a-jerk/"
  },
  {
    id: 13, name: "Light Yagami", anime: "Death Note",
    gender: "Male", origin: "Japan (Tokyo)", type: "Human / Kira",
    hair: "Brown", eyes: "Brown", power: "Death Note",
    firstAir: 2006, studio: "Madhouse",
    img: "https://near-pure-evil.fandom.com/wiki/Light_Yagami"
  },
  {
    id: 14, name: "L Lawliet", anime: "Death Note",
    gender: "Male", origin: "Unknown", type: "Detective",
    hair: "Black", eyes: "Black", power: "Intellect",
    firstAir: 2006, studio: "Madhouse",
    img: "https://deathnote.neoseeker.com/wiki/L_Lawliet"
  },
  {
    id: 15, name: "Gojo Satoru", anime: "Jujutsu Kaisen",
    gender: "Male", origin: "Japan (Tokyo)", type: "Jujutsu Sorcerer",
    hair: "White", eyes: "Blue (Six Eyes)", power: "Infinity / Six Eyes",
    firstAir: 2020, studio: "MAPPA",
    img: "https://jujutsu-kaisen.fandom.com/wiki/Satoru_Gojo"
  },
  {
    id: 16, name: "Yuji Itadori", anime: "Jujutsu Kaisen",
    gender: "Male", origin: "Japan (Sendai)", type: "Jujutsu Sorcerer",
    hair: "Pink", eyes: "Brown", power: "Divergent Fist / Sukuna",
    firstAir: 2020, studio: "MAPPA",
    img: "https://gamerant.com/who-is-yuji-itadori/"
  },
  {
    id: 17, name: "Tanjiro Kamado", anime: "Demon Slayer",
    gender: "Male", origin: "Japan (Mountain)", type: "Demon Slayer",
    hair: "Black/Red", eyes: "Red", power: "Water / Sun Breathing",
    firstAir: 2019, studio: "ufotable",
    img: "https://4kwallpapers.com/anime/tanjiro-kamado-9324.html"
  },
  {
    id: 18, name: "Nezuko Kamado", anime: "Demon Slayer",
    gender: "Female", origin: "Japan (Mountain)", type: "Demon",
    hair: "Black/Orange", eyes: "Pink", power: "Blood Demon Art",
    firstAir: 2019, studio: "ufotable",
    img: "https://gamerant.com/demon-slayer-nezuko-kamado-cosplay/"
  },
  {
    id: 19, name: "Levi Ackerman", anime: "Attack on Titan",
    gender: "Male", origin: "Underground (Paradis)", type: "Soldier",
    hair: "Black", eyes: "Gray", power: "Ackerman Strength",
    firstAir: 2013, studio: "MAPPA / WIT",
    img: "https://www.reddit.com/r/attackontitan/comments/1dy7rsf/any_thoughts_about_levi_ackerman/"
  },
  {
    id: 20, name: "Kakashi Hatake", anime: "Naruto",
    gender: "Male", origin: "Japan (Hidden Leaf)", type: "Ninja",
    hair: "Silver/White", eyes: "Black/Sharingan", power: "Copy Ninja / Sharingan",
    firstAir: 2002, studio: "Pierrot",
    img: "https://naruto.fandom.com/wiki/Kakashi_Hatake"
  },
  {
    id: 21, name: "Zero Two", anime: "Darling in the FranXX",
    gender: "Female", origin: "Unknown (Klaxosaur)", type: "Hybrid / Pilot",
    hair: "Pink", eyes: "Cyan", power: "Klaxosaur Blood",
    firstAir: 2018, studio: "Trigger / A-1",
    img: "https://wall.alphacoders.com/big.php?i=1369821"
  },
  {
    id: 22, name: "Rem", anime: "Re:Zero",
    gender: "Female", origin: "Demon Village", type: "Oni / Maid",
    hair: "Blue", eyes: "Blue", power: "Demon Horn / Water Magic",
    firstAir: 2016, studio: "White Fox",
    img: "https://rezero.fandom.com/wiki/Rem"
  },
  {
    id: 23, name: "Kirito", anime: "Sword Art Online",
    gender: "Male", origin: "Japan (Tokyo)", type: "Gamer / Swordsman",
    hair: "Black", eyes: "Black", power: "Dual Wield / Aincrad Skills",
    firstAir: 2012, studio: "A-1 Pictures",
    img: "https://www.instagram.com/p/C2xv76IBsxS/"
  },
  {
    id: 24, name: "Asuna Yuuki", anime: "Sword Art Online",
    gender: "Female", origin: "Japan (Saitama)", type: "Gamer / Swordsman",
    hair: "Orange/Chestnut", eyes: "Hazel", power: "Lightning Flash / Fencing",
    firstAir: 2012, studio: "A-1 Pictures",
    img: "https://wall.alphacoders.com/big.php?i=676995"
  },
  {
    id: 25, name: "Spike Spiegel", anime: "Cowboy Bebop",
    gender: "Male", origin: "Mars", type: "Bounty Hunter",
    hair: "Black", eyes: "Brown/Yellow", power: "Jeet Kune Do / Marksmanship",
    firstAir: 1998, studio: "Sunrise",
    img: "https://lucien0maverick.wordpress.com/character-analysis-spike-spiegel/"
  },
  {
    id: 26, name: "Lelouch Lamperouge", anime: "Code Geass",
    gender: "Male", origin: "Britannia", type: "Prince / Rebel",
    hair: "Black", eyes: "Violet (Geass)", power: "Geass / Tactics",
    firstAir: 2006, studio: "Sunrise",
    img: "https://www.cbr.com/code-geass-lelouch-lamperouge-zero-best-quotes/"
  },
  {
    id: 27, name: "Yusuke Urameshi", anime: "Yu Yu Hakusho",
    gender: "Male", origin: "Japan (Tokyo)", type: "Spirit Detective",
    hair: "Black", eyes: "Brown", power: "Spirit Gun / Demon Energy",
    firstAir: 1992, studio: "Pierrot",
    img: "https://near-pure-good-hero.fandom.com/wiki/Yusuke_Urameshi"
  },
  {
    id: 28, name: "Sailor Moon", anime: "Sailor Moon",
    gender: "Female", origin: "Japan (Tokyo)", type: "Magical Girl",
    hair: "Yellow/Blonde", eyes: "Blue", power: "Moon Crystal Power",
    firstAir: 1992, studio: "Toei Animation",
    img: "https://www.viz.com/sailor-moon"
  },
  {
    id: 29, name: "Inuyasha", anime: "Inuyasha",
    gender: "Male", origin: "Feudal Japan", type: "Half-Demon",
    hair: "White/Silver", eyes: "Gold", power: "Tessaiga / Wind Scar",
    firstAir: 2000, studio: "Sunrise",
    img: "https://www.netflix.com/th-en/title/70204995"
  },
  {
    id: 30, name: "Gintoki Sakata", anime: "Gintama",
    gender: "Male", origin: "Japan (Edo)", type: "Samurai",
    hair: "Silver/White", eyes: "Red", power: "Bokken / Yorozuya",
    firstAir: 2006, studio: "Sunrise",
    img: "https://gintama.fandom.com/es/wiki/Sakata_Gintoki"
  }
];

// Properties shown as columns in the guess grid
const COLUMNS = [
  { key: "anime",    label: "Anime",    icon: "📺" },
  { key: "gender",   label: "Gender",   icon: "⚧" },
  { key: "origin",   label: "Origin",   icon: "🌏" },
  { key: "type",     label: "Type",     icon: "⚔️" },
  { key: "hair",     label: "Hair",     icon: "💇" },
  { key: "eyes",     label: "Eyes",     icon: "👁️" },
  { key: "power",    label: "Power",    icon: "✨" },
  { key: "firstAir", label: "First Air",icon: "📅" },
  { key: "studio",   label: "Studio",   icon: "🏢" }
];

const MAX_GUESSES = 8;

// Pick random character for solo mode (used as fallback)
function pickDailyCharacter() {
  const seed = Math.floor(Date.now() / 86400000);
  return ANIME_CHARACTERS[seed % ANIME_CHARACTERS.length];
}
