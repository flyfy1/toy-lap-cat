// The open More menu's text (shared file, copied into each repo unchanged): every live toy's name, How to play,
// games.integ.life, lab.integ.life. Loads with the menu (MorePanel), so a new toy no longer adds to every toy's main bundle.
// Each toy's own name, which it needs at boot (<title>, GA, og), is name_<id> in its own strings.ts.
import type { LiveId, Locale } from './i18n'

type Panel = Record<`name_${LiveId}`, string> & { about: string; more_games: string; lab: string }

const en: Panel = {
  name_charge: "Charge Burst",
  name_void: "Void Harvest",
  name_smash: "Glass Smash",
  name_pop: "Chain Pop",
  name_knock: "Knock on Wood",
  name_purr: "Lap Cat",
  name_squish: "Squishy Bun",
  name_scratch: "Scratch That",
  name_peel: "Peel Off",
  name_twirl: "Give It a Twirl",
  name_yoink: "Tablecloth Trick",
  name_silk: "Smooth as Silk",
  name_crunch: "Crispy Squish",
  name_pour: "Perfect Pour",
  name_scoop: "The Middle Scoop",
  name_boom: "Light the Fuse",
  about: "How to play",
  more_games: "More games · games.integ.life →",
  lab: "Lab: new experiments →",
}

const zhCN: Panel = {
  name_charge: "蓄力核爆",
  name_void: "黑洞收割",
  name_smash: "暴力碎屏",
  name_pop: "连锁泡泡",
  name_knock: "电子木鱼",
  name_purr: "云撸猫",
  name_squish: "捏捏团子",
  name_scratch: "刮一张",
  name_peel: "撕膜",
  name_twirl: "转圈圈",
  name_yoink: "抽桌布",
  name_silk: "丝滑",
  name_crunch: "脆皮捏捏",
  name_pour: "满上",
  name_scoop: "中间那一勺",
  name_boom: "放一挂",
  about: "玩法说明",
  more_games: "更多游戏 · games.integ.life →",
  lab: "实验室：新玩意儿 →",
}

const es: Panel = {
  name_charge: "Carga Explosiva",
  name_void: "Agujero Negro",
  name_smash: "Rompe el Cristal",
  name_pop: "Burbujas en Cadena",
  name_knock: "Toca Madera",
  name_purr: "Gato Mimoso",
  name_squish: "Bollito Blandito",
  name_scratch: "Rasca y Verás",
  name_peel: "Quita el Plástico",
  name_twirl: "Falda con Vuelo",
  name_yoink: "El Truco del Mantel",
  name_silk: "Pura Seda",
  name_crunch: "Crujiente y Blandito",
  name_pour: "Bien Tirada",
  name_scoop: "La Cucharada del Centro",
  name_boom: "Enciende la Mecha",
  about: "Cómo jugar",
  more_games: "Más juegos · games.integ.life →",
  lab: "Lab: experimentos nuevos →",
}

const fr: Panel = {
  name_charge: "Charge Explosive",
  name_void: "Trou Noir",
  name_smash: "Casse la Vitre",
  name_pop: "Bulles en Chaîne",
  name_knock: "Touche du Bois",
  name_purr: "Chat Câlin",
  name_squish: "Petit Mochi Tout Mou",
  name_scratch: "Grattez Voir",
  name_peel: "Pelez-Moi Ça",
  name_twirl: "La Jupe qui Tourne",
  name_yoink: "Le Coup de la Nappe",
  name_silk: "Tout en Soie",
  name_crunch: "Croustillant Moelleux",
  name_pour: "Faux Col",
  name_scoop: "La Cuillère du Milieu",
  name_boom: "Allume la Mèche",
  about: "Comment jouer",
  more_games: "Plus de jeux · games.integ.life →",
  lab: "Labo : nouvelles expériences →",
}

const ja: Panel = {
  name_charge: "チャージバースト",
  name_void: "ブラックホール",
  name_smash: "ガラス粉砕",
  name_pop: "連鎖バブル",
  name_knock: "電子木魚 ぽくぽく",
  name_purr: "なでなで猫",
  name_squish: "もちもちにぎにぎ",
  name_scratch: "けずってスクラッチ",
  name_peel: "ペリペリ保護フィルム",
  name_twirl: "くるくるスカート",
  name_yoink: "テーブルクロス引き",
  name_silk: "するするシルク",
  name_crunch: "サクサクにぎにぎ",
  name_pour: "とりあえず生",
  name_scoop: "まん中のひとさじ",
  name_boom: "爆竹に火を",
  about: "遊び方",
  more_games: "その他のゲーム · games.integ.life →",
  lab: "ラボ：新しい実験 →",
}


export const PANEL: Record<Locale, Panel> = { en, 'zh-CN': zhCN, es, fr, ja }
