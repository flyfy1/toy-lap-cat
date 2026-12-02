// The documents as data, the share lines and the share-sheet copy (loaded on demand with the sheet).
// A document: title, two to four rows, a verdict, one line of small print, the call line by the QR.
// knock 功德结算单, smash 事故认定书, squish 谅解书, scratch 兑奖凭证 / 中奖凭证, charge 血压测量单, pop 快递签收单,
// void 失物招领, peel 撕膜证明, purr (its own receipt), stamp 批阅日报, zip 保暖验收单, pour 倒酒技术鉴定书, boom 违规燃放告知单,
// chop 刀工鉴定书, scoop 吃瓜记录, skip 水漂记录, roll 饺子皮鉴定, pan 包浆鉴定书, snip 窗花一张, clack 压力传导报告,
// stack 情绪稳定证明, sweep 值日表, blow 维修记录, fan 降火记录, hop 检讨书, fog 车窗留言, thread 针线活记录,
// split 掰筷子质检报告, knot 解线记录, kick 课间活动记录, sneak 熬夜记录, pack 后备箱装箱单, and the default document a
// toy falls back to before it has data.
import { locale, toyHost, tx, type Locale, type ToyId } from './i18n'
import { MINE, bunQuery, canon, catQuery, encodeWords, hopOut, landing, live, stats, store, type Method, type Peak } from './share'

export interface Look {
  surface: [string, string]
  grain: string
  paper: string
  ink: string
  faint: string
  accent: string
  accent2: string
}
export interface Doc {
  look: Look
  title: string
  seal?: string
  rows: [string, string][]
  /** a note instead of a form (squish): one paragraph where the rows would be */
  body?: string
  /** where the snapshot's centre of interest is, top 0 to bottom 1 (default 0.5) */
  focus?: number
  /** a picture of its own (scratch's unscratched gift ticket), shown whole rather than cropped */
  snap?: HTMLCanvasElement | null
  contain?: boolean
  verdict: string
  small: string
  call: string
  host: string
}

// ---------- copy ----------

const SHEET = {
  en: {
    heading: 'Send it to someone who gets it',
    primary: 'Send to a friend',
    reply: 'Your turn back',
    link: 'Link only',
    save: 'Save image',
    hold: 'Press and hold the picture to send or save',
    shot: 'Cannot save? A screenshot works too',
    copy_image: 'Copy image',
    copy_link: 'Copy link',
    copied: 'Copied. Go and paste it.',
    download: 'Download',
    close: 'Close',
    call: 'Scan to take your turn',
  },
  'zh-CN': {
    heading: '发给一个懂的人',
    primary: '发给朋友',
    reply: '回敬一下',
    link: '只发链接',
    save: '保存图片',
    hold: '长按图片，发给朋友或保存',
    shot: '保存不了？直接截图也行',
    copy_image: '复制图片',
    copy_link: '复制链接',
    copied: '已复制，去粘贴吧',
    download: '下载',
    close: '关闭',
    call: '长按识别，回敬一下',
  },
  es: {
    heading: 'Mándaselo a alguien que lo pille',
    primary: 'Enviar a un amigo',
    reply: 'Ahora te toca a ti',
    link: 'Solo el enlace',
    save: 'Guardar imagen',
    hold: 'Mantén pulsada la imagen para enviarla o guardarla',
    shot: '¿No se guarda? Una captura también vale',
    copy_image: 'Copiar imagen',
    copy_link: 'Copiar enlace',
    copied: 'Copiado. Ahora pégalo.',
    download: 'Descargar',
    close: 'Cerrar',
    call: 'Escanea y te toca a ti',
  },
  fr: {
    heading: 'À envoyer à quelqu’un qui comprendra',
    primary: 'Envoyer à un ami',
    reply: 'À vous de renvoyer',
    link: 'Juste le lien',
    save: 'Enregistrer l’image',
    hold: 'Appuyez longuement sur l’image pour l’envoyer ou l’enregistrer',
    shot: 'Ça ne s’enregistre pas ? Une capture d’écran marche aussi',
    copy_image: 'Copier l’image',
    copy_link: 'Copier le lien',
    copied: 'Copié. Il ne reste qu’à coller.',
    download: 'Télécharger',
    close: 'Fermer',
    call: 'Scannez : à vous de jouer',
  },
  ja: {
    heading: 'わかってくれる人に送ろう',
    primary: '友だちに送る',
    reply: 'お返しする',
    link: 'リンクだけ',
    save: '画像を保存',
    hold: '画像を長押しして送信・保存',
    shot: '保存できない？スクショでもOK',
    copy_image: '画像をコピー',
    copy_link: 'リンクをコピー',
    copied: 'コピーしました。貼りつけてどうぞ。',
    download: 'ダウンロード',
    close: '閉じる',
    call: '読み取って、お返しを',
  },
} satisfies Record<Locale, Record<string, string>>
export const S = SHEET[locale]
export const fileName = (toy: ToyId) => `${toy}-integ-life.png`

/** knock: 功德结算单 / Merit Statement. {n} is today's count, by hand and outsourced together. */
const KNOCK = {
  en: {
    title: 'Merit Statement',
    seal: 'MERIT',
    today: ['Merit today', '+{n}'],
    sticks: ['Incense burned', '{s} sticks'],
    sticks1: ['Incense burned', '1 stick'],
    words: ['Itemised', '“{w}” × {n}'],
    auto: ['Outsourced', '{m}'],
    fast: ['Told to slow down', '{k}'],
    v0: '“Not open for business yet”',
    v1: '“Last-minute believer”',
    v2: '“Casually devout”',
    v3: '“Office bodhisattva”',
    v4: '“Infinite merit (digital only)”',
    small: 'Merit is non-refundable and cannot be exchanged for annual leave.',
    done: 'I knocked through {s} sticks of incense. Merit +{n}. I lit one for you:',
    done1: 'I knocked through a stick of incense. Merit +{n}. I lit one for you:',
    invite: 'Someone lit a stick of incense for you. One knock, merit +1:',
    reply: 'Light one back',
  },
  'zh-CN': {
    title: '功德结算单',
    seal: '功德',
    today: ['今日功德', '+{n}'],
    sticks: ['烧完香', '{s} 炷'],
    sticks1: ['烧完香', '1 炷'],
    words: ['明细', '「{w}」× {n}'],
    auto: ['外包代敲', '{m} 下'],
    fast: ['手速过快被提醒', '{k} 次'],
    v0: '「尚未开张」',
    v1: '「临时抱佛脚」',
    v2: '「佛系打工人」',
    v3: '「工位活菩萨」',
    v4: '「功德无量（仅限电子）」',
    small: '功德不可提现，不可抵扣加班。',
    done: '我敲完了 {s} 炷香，功德 +{n}。给你也点了一炷，敲吧：',
    done1: '我敲完了 1 炷香，功德 +{n}。给你也点了一炷，敲吧：',
    invite: '有人给你点了一炷香。敲一下，功德 +1：',
    reply: '回敬一炷',
  },
  es: {
    title: 'Extracto de méritos',
    seal: 'MÉRITO',
    today: ['Méritos hoy', '+{n}'],
    sticks: ['Incienso quemado', '{s} varitas'],
    sticks1: ['Incienso quemado', '1 varita'],
    words: ['Desglose', '«{w}» × {n}'],
    auto: ['Subcontratado', '{m}'],
    fast: ['Avisos por ir deprisa', '{k}'],
    v0: '«Aún sin abrir al público»',
    v1: '«Creyente de última hora»',
    v2: '«Devoto, pero sin agobios»',
    v3: '«Bodhisattva de oficina»',
    v4: '«Mérito infinito (solo digital)»',
    small: 'Los méritos no se reembolsan ni se canjean por días de vacaciones.',
    done: 'Me he fundido {s} varitas de incienso. Mérito +{n}. Te he encendido una:',
    done1: 'Me he fundido una varita de incienso. Mérito +{n}. Te he encendido otra:',
    invite: 'Alguien te ha encendido una varita de incienso. Un golpe, mérito +1:',
    reply: 'Devuélvele una varita',
  },
  fr: {
    title: 'Relevé de mérites',
    seal: 'MÉRITE',
    today: ['Mérite du jour', '+{n}'],
    sticks: ['Encens brûlé', '{s} bâtons'],
    sticks1: ['Encens brûlé', '1 bâton'],
    words: ['Détail', '« {w} » × {n}'],
    auto: ['Sous-traité', '{m}'],
    fast: ['Rappels : trop vite', '{k}'],
    v0: '« Pas encore ouvert au public »',
    v1: '« Croyant de dernière minute »',
    v2: '« Pieux, mais détendu »',
    v3: '« Bodhisattva de bureau »',
    v4: '« Mérite infini (numérique uniquement) »',
    small: 'Mérite non remboursable, non convertible en jours de congé.',
    done: 'J’ai brûlé {s} bâtons d’encens. Mérite +{n}. J’en ai allumé un pour vous :',
    done1: 'J’ai brûlé un bâton d’encens. Mérite +{n}. J’en ai allumé un pour vous :',
    invite: 'Quelqu’un a allumé un bâton d’encens pour vous. Un coup, mérite +1 :',
    reply: 'Rendre la pareille',
  },
  ja: {
    title: '功徳明細書',
    seal: '功徳',
    today: ['本日の功徳', '+{n}'],
    sticks: ['燃やした線香', '{s} 本'],
    sticks1: ['燃やした線香', '1 本'],
    words: ['内訳', '「{w}」× {n}'],
    auto: ['外注', '{m} 回'],
    fast: ['叩きすぎ注意', '{k} 回'],
    v0: '「まだ開店前」',
    v1: '「駆け込み信心」',
    v2: '「ゆるふわ信者」',
    v3: '「デスクの生き菩薩」',
    v4: '「功徳無量（デジタル限定）」',
    small: '功徳は換金できません。有給休暇にも換えられません。',
    done: '線香 {s} 本ぶん叩きました。功徳 +{n}。あなたの分も一本つけておきました：',
    done1: '線香 1 本ぶん叩きました。功徳 +{n}。あなたの分も一本つけておきました：',
    invite: 'あなたのために線香が一本。ひと叩きで功徳 +1：',
    reply: '一本お返し',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** smash: 事故认定书 / Incident Report. */
const SMASH = {
  en: {
    title: 'Incident Report',
    cause: ['Cause', '“{w}”'],
    damage: ['Damage', '{n} panes of tempered glass'],
    damage1: ['Damage', '1 pane of tempered glass'],
    fault: ['Fault', 'the glass, 100%'],
    verdict: '“Suspect’s mood: much improved”',
    small: 'Not valid for expense claims.',
    done: 'I smashed “{w}”. Much better. I saved you a pane:',
    done0: 'I smashed {n} panes of glass. Much better. I saved you one:',
    invite: 'Someone left you a pane of glass. It says “{w}”:',
    reply: 'Send one back',
  },
  'zh-CN': {
    title: '事故认定书',
    cause: ['事故原因', '「{w}」'],
    damage: ['损失', '钢化玻璃 {n} 块'],
    damage1: ['损失', '钢化玻璃 1 块'],
    fault: ['责任认定', '玻璃全责'],
    verdict: '「当事人情绪：稳定多了」',
    small: '本单不可用于报销。',
    done: '我把「{w}」砸了，舒服了。这块留给你：',
    done0: '我砸了 {n} 块玻璃，舒服了。这块留给你：',
    invite: '有人留了块玻璃给你，上面写着「{w}」：',
    reply: '回敬一块',
  },
  es: {
    title: 'Atestado del siniestro',
    cause: ['Causa', '«{w}»'],
    damage: ['Daños', '{n} lunas de vidrio templado'],
    damage1: ['Daños', '1 luna de vidrio templado'],
    fault: ['Responsable', 'el cristal, 100 %'],
    verdict: '«Estado de ánimo del implicado: mucho mejor»',
    small: 'No válido para notas de gastos.',
    done: 'He reventado «{w}». Mucho mejor. Te he guardado un cristal:',
    done0: 'He reventado {n} cristales. Mucho mejor. Te he guardado uno:',
    invite: 'Alguien te ha dejado un cristal. Pone «{w}»:',
    reply: 'Devuélvele uno',
  },
  fr: {
    title: 'Constat d’incident',
    cause: ['Cause', '« {w} »'],
    damage: ['Dégâts', '{n} vitres en verre trempé'],
    damage1: ['Dégâts', '1 vitre en verre trempé'],
    fault: ['Responsabilité', 'la vitre, à 100 %'],
    verdict: '« Humeur du suspect : bien meilleure »',
    small: 'Non valable pour une note de frais.',
    done: 'J’ai pulvérisé « {w} ». Ça va mieux. Je vous ai gardé une vitre :',
    done0: 'J’ai pulvérisé {n} vitres. Ça va mieux. Je vous en ai gardé une :',
    invite: 'Quelqu’un vous a laissé une vitre. Il y a écrit « {w} » :',
    reply: 'En renvoyer une',
  },
  ja: {
    title: '事故証明書',
    cause: ['事故原因', '「{w}」'],
    damage: ['損害', '強化ガラス {n} 枚'],
    damage1: ['損害', '強化ガラス 1 枚'],
    fault: ['過失割合', 'ガラス 100%'],
    verdict: '「当事者の気分：だいぶ落ち着いた」',
    small: '経費精算には使えません。',
    done: '「{w}」を割りました。すっきり。あなたの分も一枚残しておきました：',
    done0: 'ガラスを {n} 枚割りました。すっきり。あなたの分も一枚：',
    invite: 'あなたにガラスが一枚。「{w}」と書いてあります：',
    reply: '一枚お返し',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** squish: 谅解书 / Letter of Forgiveness. A note, not a form: one paragraph instead of rows. */
const SQUISH = {
  en: {
    title: 'Letter of Forgiveness',
    body: 'I, the bun known as “{name}”, was squeezed {n} times today and flattened {k} times. Having slowly risen, I forgive you.',
    body0: 'I, a bun, was squeezed {n} times today and flattened {k} times. Having slowly risen, I forgive you.',
    verdict: '“Do not let it happen again. (It may happen again.)”',
    small: 'Signed in flour.',
    done: 'I squeezed “{name}” {n} times and it forgave me. Your turn:',
    done0: 'I squeezed a bun {n} times and it forgave me. Your turn:',
    invite: 'Someone handed you “{name}”. Squeeze:',
    reply: 'Send one back',
  },
  'zh-CN': {
    title: '谅解书',
    body: '本团子「{name}」今日被捏 {n} 下，捏扁 {k} 次。经慢慢回弹，现已原谅当事人。',
    body0: '本团子今日被捏 {n} 下，捏扁 {k} 次。经慢慢回弹，现已原谅当事人。',
    verdict: '「下不为例（可以为例）」',
    small: '立书团：按粉印为证。',
    done: '「{name}」被我捏了 {n} 下，它原谅我了。轮到你：',
    done0: '我把团子捏了 {n} 下，它原谅我了。轮到你：',
    invite: '有人把「{name}」交给你了。捏：',
    reply: '回敬一只',
  },
  es: {
    title: 'Carta de perdón',
    body: 'Yo, el bollo llamado «{name}», he sido apretado {n} veces hoy y aplastado {k}. Tras subir despacito, te perdono.',
    body0: 'Yo, un bollo, he sido apretado {n} veces hoy y aplastado {k}. Tras subir despacito, te perdono.',
    verdict: '«Que no se repita. (Puede repetirse.)»',
    small: 'Firmado con harina.',
    done: 'He apretado a «{name}» {n} veces y me ha perdonado. Te toca:',
    done0: 'He apretado un bollo {n} veces y me ha perdonado. Te toca:',
    invite: 'Alguien te ha dejado a «{name}». Apriétalo:',
    reply: 'Devuélvele uno',
  },
  fr: {
    title: 'Lettre de pardon',
    body: 'Moi, la brioche nommée « {name} », j’ai été pressée {n} fois aujourd’hui et aplatie {k} fois. Ayant lentement regonflé, je vous pardonne.',
    body0: 'Moi, une brioche, j’ai été pressée {n} fois aujourd’hui et aplatie {k} fois. Ayant lentement regonflé, je vous pardonne.',
    verdict: '« Que cela ne se reproduise pas. (Cela peut se reproduire.) »',
    small: 'Signé à la farine.',
    done: 'J’ai pressé « {name} » {n} fois et elle m’a pardonné. À vous :',
    done0: 'J’ai pressé une brioche {n} fois et elle m’a pardonné. À vous :',
    invite: 'Quelqu’un vous a confié « {name} ». Pressez :',
    reply: 'En renvoyer une',
  },
  ja: {
    title: '許し状',
    body: '私、団子「{name}」は本日 {n} 回つままれ、{k} 回つぶされました。ゆっくり膨らみ直しましたので、許します。',
    body0: '私、団子は本日 {n} 回つままれ、{k} 回つぶされました。ゆっくり膨らみ直しましたので、許します。',
    verdict: '「二度としないように（してもいい）」',
    small: '粉の手形をもって証とする。',
    done: '「{name}」を {n} 回つまんだら、許してくれました。次はあなた：',
    done0: '団子を {n} 回つまんだら、許してくれました。次はあなた：',
    invite: '「{name}」を託されました。つまんで：',
    reply: '一個お返し',
  },
} satisfies Record<Locale, Record<string, string>>

/** scratch: the gift ticket (sender), 兑奖凭证 (recipient after the reveal), 中奖凭证 (an ordinary win). */
const SCRATCH = {
  en: {
    call_gift: 'Scan to scratch it',
    gift: 'A Scratch Card for You',
    gift_v: '“I wrote the prize myself”',
    claim: 'Prize Claim',
    prize: 'Prize',
    how: 'To claim',
    how_gift: 'send this to whoever wrote it',
    claim_v: '“When do I collect?”',
    small: 'Subject to the writer’s conscience.',
    win: 'Winning Ticket',
    win_v: '“Better odds than my raise”',
    win_small: 'No cash value. No cash at all.',
    how_slack: 'start staring now',
    how_coffee: 'find someone to pay',
    how_nap: 'close your eyes, quietly',
    how_cat: 'open purr.integ.life',
    how_merit: 'knock once on the wood',
    how_dayoff: 'show this to your manager',
    how_paid_break: 'take your phone',
    how_cat_cover: 'brief the cat, then leave',
    how_boss_lunch: 'show this to your boss (at your own risk)',
    done_gift: 'I left you a scratch card. I wrote the prize myself. Scratch it:',
    done_claim: 'I scratched it: “{w}”. When do I collect?',
    done_win: '{n} cards, {k} wins. Better odds than my raise. I left you one:',
    primary: 'Claim it',
    reply: 'Leave one for them',
  },
  'zh-CN': {
    call_gift: '长按识别，刮开它',
    gift: '给你的刮刮卡',
    gift_v: '「奖品是我亲手写的」',
    claim: '兑奖凭证',
    prize: '奖品',
    how: '兑奖方式',
    how_gift: '把这张图发回给出题人',
    claim_v: '「什么时候兑？」',
    small: '最终解释权归写奖品的人。',
    win: '中奖凭证',
    win_v: '「比加薪概率高」',
    win_small: '本券不可兑换现金，也没有现金。',
    how_slack: '现在就发呆',
    how_coffee: '找个人请你',
    how_nap: '闭眼，别出声',
    how_cat: '打开 purr.integ.life',
    how_merit: '敲一下木鱼',
    how_dayoff: '拿给领导看',
    how_paid_break: '带上手机，从容入座',
    how_cat_cover: '把工牌挂在猫脖子上',
    how_boss_lunch: '向领导出示本凭证（后果自负）',
    done_gift: '给你留了张刮刮卡，奖品我亲手写的。刮开：',
    done_claim: '我刮出来了：「{w}」。什么时候兑？',
    done_win: '我刮了 {n} 张，中了 {k} 张，比加薪概率高。给你留了一张：',
    primary: '找 TA 兑奖',
    reply: '也给 TA 留一张',
  },
  es: {
    call_gift: 'Escanea y ráscalo',
    gift: 'Un rasca para ti',
    gift_v: '«El premio lo he escrito yo»',
    claim: 'Resguardo de premio',
    prize: 'Premio',
    how: 'Para cobrar',
    how_gift: 'mándaselo a quien lo escribió',
    claim_v: '«¿Cuándo lo cobro?»',
    small: 'Sujeto a la conciencia de quien lo escribió.',
    win: 'Boleto premiado',
    win_v: '«Más probable que mi aumento»',
    win_small: 'Sin valor en efectivo. Sin efectivo, en general.',
    how_slack: 'empieza a mirar la pared ya',
    how_coffee: 'busca quien invite',
    how_nap: 'cierra los ojos, sin ruido',
    how_cat: 'abre purr.integ.life',
    how_merit: 'da un golpe a la madera',
    how_dayoff: 'enséñaselo a tu jefe',
    how_paid_break: 'llévate el móvil',
    how_cat_cover: 'déjale tu silla al gato',
    how_boss_lunch: 'enséñaselo al jefe (bajo tu responsabilidad)',
    done_gift: 'Te he dejado un rasca. El premio lo he escrito yo. Ráscalo:',
    done_claim: 'Lo he rascado: «{w}». ¿Cuándo lo cobro?',
    done_win: '{n} rascas, {k} premios. Más probable que mi aumento. Te he dejado uno:',
    primary: 'Reclamar el premio',
    reply: 'Dejarle uno a esa persona',
  },
  fr: {
    call_gift: 'Scannez et grattez',
    gift: 'Un ticket à gratter pour vous',
    gift_v: '« Le lot, je l’ai écrit moi-même »',
    claim: 'Bon de retrait',
    prize: 'Lot',
    how: 'Pour le retirer',
    how_gift: 'renvoyez ceci à qui l’a écrit',
    claim_v: '« C’est quand, que je passe le chercher ? »',
    small: 'Sous réserve de la conscience de l’auteur.',
    win: 'Ticket gagnant',
    win_v: '« Plus probable que mon augmentation »',
    win_small: 'Sans valeur monétaire. Sans monnaie du tout.',
    how_slack: 'fixez le mur, dès maintenant',
    how_coffee: 'trouvez qui paie',
    how_nap: 'fermez les yeux, sans bruit',
    how_cat: 'ouvrez purr.integ.life',
    how_merit: 'frappez une fois le bois',
    how_dayoff: 'montrez-le à votre chef',
    how_paid_break: 'prenez votre téléphone',
    how_cat_cover: 'laissez votre chaise au chat',
    how_boss_lunch: 'montrez-le à votre chef (à vos risques)',
    done_gift: 'Je vous ai laissé un ticket à gratter. Le lot, je l’ai écrit moi-même. Grattez :',
    done_claim: 'J’ai gratté : « {w} ». C’est quand, que je passe le chercher ?',
    done_win: '{n} tickets, {k} gagnants. Plus probable que mon augmentation. Je vous en ai laissé un :',
    primary: 'Réclamer le lot',
    reply: 'Lui en laisser un',
  },
  ja: {
    call_gift: '読み取って、削ってみて',
    gift: 'あなた宛てのスクラッチ',
    gift_v: '「賞品は手書きです」',
    claim: '引換証',
    prize: '賞品',
    how: '引換方法',
    how_gift: 'この画像を書いた人に送り返す',
    claim_v: '「いつもらえる？」',
    small: '最終的な解釈は書いた人の良心に委ねます。',
    win: '当選証',
    win_v: '「昇給より当たる」',
    win_small: '換金不可。そもそも現金なし。',
    how_slack: '今すぐぼーっとする',
    how_coffee: 'おごってくれる人を探す',
    how_nap: '目を閉じる。静かに',
    how_cat: 'purr.integ.life を開く',
    how_merit: '木魚をひと叩き',
    how_dayoff: '上司に見せる',
    how_paid_break: 'スマホを持って離席',
    how_cat_cover: '社員証を猫にかける',
    how_boss_lunch: '部長に見せる（自己責任）',
    done_gift: 'スクラッチを一枚置いておきました。賞品は手書きです。削って：',
    done_claim: '削りました：「{w}」。いつもらえる？',
    done_win: '{n} 枚削って {k} 枚当たり。昇給より当たる。あなたにも一枚：',
    primary: '引き換えを頼む',
    reply: 'お返しに一枚置く',
  },
} satisfies Record<Locale, Record<string, string>>
/** the built-in prizes, in the order the game numbers them for the card (data.prize): append-only, scratch's prizes.ts has the same list */
export const PRIZES = 'slack coffee nap cat merit dayoff paid_break skip_meeting last_snack early_night cat_cover not_your_fault lunch_hour no_overtime left_on_read bubble_wrap monday_fuel boss_lunch squishy free_card cat_email void_pass empty_promise glass friday_mode long_weekend raise coffee_for_life early_retirement cat_promotion annual_leave million_merit'.split(' ')

/** charge: 血压单 / Blood Pressure Reading. */
const CHARGE = {
  en: {
    title: 'Blood Pressure Reading',
    who: ['Patient', 'one pufferfish'],
    blew: ['Blew up', '{n} times'],
    blew1: ['Blew up', 'once'],
    pfft: ['Lost it early (pfft)', '{p}'],
    verdict: '“It cracked before you did”',
    small: 'Doctor’s note: mute the work chat.',
    done: 'I made a pufferfish lose it {n} times. It cracked before I did. Try:',
    done1: 'I made a pufferfish lose it. It cracked before I did. Try:',
    invite: 'Hold to make a pufferfish furious. Then let go:',
  },
  'zh-CN': {
    title: '血压测量单',
    who: ['被测者', '河豚'],
    blew: ['气炸', '{n} 次'],
    blew1: ['气炸', '1 次'],
    pfft: ['没憋住（噗）', '{p} 次'],
    verdict: '「它比你先破防」',
    small: '医嘱：少看工作群。',
    done: '我把河豚气炸了 {n} 次，它比我先破防。你试试：',
    done1: '我把河豚气炸了，它比我先破防。你试试：',
    invite: '按住，把河豚气成球。松手试试：',
  },
  es: {
    title: 'Toma de tensión',
    who: ['Paciente', 'un pez globo'],
    blew: ['Explotó', '{n} veces'],
    blew1: ['Explotó', '1 vez'],
    pfft: ['Se desinfló antes (pfff)', '{p}'],
    verdict: '«Se rompió antes que tú»',
    small: 'Indicación médica: silencia el chat del trabajo.',
    done: 'He sacado de quicio a un pez globo {n} veces. Se rompió antes que yo. Prueba:',
    done1: 'He sacado de quicio a un pez globo. Se rompió antes que yo. Prueba:',
    invite: 'Mantén pulsado para enfadar a un pez globo. Luego suelta:',
  },
  fr: {
    title: 'Relevé de tension',
    who: ['Patient', 'un poisson-globe'],
    blew: ['Explosé', '{n} fois'],
    blew1: ['Explosé', '1 fois'],
    pfft: ['Craqué trop tôt (pfft)', '{p}'],
    verdict: '« Il a craqué avant vous »',
    small: 'Prescription : couper le groupe du bureau.',
    done: 'J’ai fait craquer un poisson-globe {n} fois. Il a lâché avant moi. Essayez :',
    done1: 'J’ai fait craquer un poisson-globe. Il a lâché avant moi. Essayez :',
    invite: 'Appuyez pour énerver un poisson-globe. Puis lâchez :',
  },
  ja: {
    title: '血圧測定票',
    who: ['被測定者', 'フグ'],
    blew: ['爆発', '{n} 回'],
    blew1: ['爆発', '1 回'],
    pfft: ['こらえきれず（ぷっ）', '{p} 回'],
    verdict: '「先にキレたのはフグ」',
    small: '医師より：仕事のグループは通知オフに。',
    done: 'フグを {n} 回キレさせました。先に折れたのはフグ。やってみて：',
    done1: 'フグをキレさせました。先に折れたのはフグ。やってみて：',
    invite: '長押しでフグを怒らせて、離してみて：',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** pop: 快递签收单 / Proof of Delivery. */
const POP = {
  en: {
    title: 'Proof of Delivery',
    contents: ['Contents', 'air'],
    qty: ['Quantity', '{n} cells'],
    time: ['Time', '{s} s'],
    note: ['Note', 'one refused. Complaint filed'],
    rival: ['Rival', '{s} s'],
    verdict: '“Signed for by: someone who should be working”',
    small: 'Fragile. No longer applicable.',
    done_dud: 'I popped a whole sheet in {s}s. One bubble refused. Your go:',
    done: 'I popped a whole sheet in {s}s. Not one left. Your go:',
    invite: 'A sheet of bubble wrap that never runs out. Go on:',
  },
  'zh-CN': {
    title: '快递签收单',
    contents: ['内件', '空气'],
    qty: ['数量', '{n} 格'],
    time: ['用时', '{s} 秒'],
    note: ['备注', '一格捏不爆，已投诉'],
    rival: ['对手', '{s} 秒'],
    verdict: '「签收人：手欠本人」',
    small: '易碎品。已全部碎完。',
    done_dud: '我 {s} 秒捏完一整张泡泡纸，有一格死活不爆。你来：',
    done: '我 {s} 秒捏完一整张泡泡纸，一格不剩。你来：',
    invite: '一张捏不完的泡泡纸，来捏：',
  },
  es: {
    title: 'Albarán de entrega',
    contents: ['Contenido', 'aire'],
    qty: ['Cantidad', '{n} burbujas'],
    time: ['Tiempo', '{s} s'],
    note: ['Nota', 'una no explotó. Reclamada'],
    rival: ['Rival', '{s} s'],
    verdict: '«Firmado: alguien que debería estar trabajando»',
    small: 'Frágil. Ya no aplica.',
    done_dud: 'He reventado una hoja entera en {s} s. Una burbuja se resistió. Te toca:',
    done: 'He reventado una hoja entera en {s} s. Ni una en pie. Te toca:',
    invite: 'Una hoja de plástico de burbujas que no se acaba. Venga:',
  },
  fr: {
    title: 'Bon de livraison',
    contents: ['Contenu', 'de l’air'],
    qty: ['Quantité', '{n} bulles'],
    time: ['Durée', '{s} s'],
    note: ['Remarque', 'une a résisté. Réclamée'],
    rival: ['Adversaire', '{s} s'],
    verdict: '« Reçu par : quelqu’un qui devrait travailler »',
    small: 'Fragile. Ne s’applique plus.',
    done_dud: 'J’ai éclaté une feuille entière en {s} s. Une bulle a résisté. À vous :',
    done: 'J’ai éclaté une feuille entière en {s} s. Pas une de reste. À vous :',
    invite: 'Une feuille de papier bulle qui ne finit jamais. Allez-y :',
  },
  ja: {
    title: '配達受領書',
    contents: ['内容物', '空気'],
    qty: ['数量', '{n} 粒'],
    time: ['所要時間', '{s} 秒'],
    note: ['備考', '1 粒割れず、クレーム済み'],
    rival: ['ライバル', '{s} 秒'],
    verdict: '「受取人：仕事中のはずの本人」',
    small: '割れ物注意。すでに全部割れています。',
    done_dud: 'プチプチ 1 枚を {s} 秒で潰しました。1 粒だけ割れず。次どうぞ：',
    done: 'プチプチ 1 枚を {s} 秒で潰しました。1 粒も残さず。次どうぞ：',
    invite: '終わらないプチプチ。どうぞ：',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** void: 失物招领 / Lost Property. Short names for the clutter (the card's own, kept short). */
const VOID = {
  en: {
    title: 'Lost Property',
    time: ['Time', '{s} s'],
    ate: 'Swallowed',
    back: ['Returned', '{item} ×1'],
    v_sock: '“The other one stays”',
    v_back: '“Nothing else is coming back”',
    v_none: '“No returns”',
    small: 'Monday will not be returned.',
    done_sock: 'I swallowed Monday in {s}s. The hole gave one sock back. Beat that:',
    done: 'I swallowed Monday in {s}s, socks and all. Beat that:',
    invite: 'Be a black hole. Swallow Monday:',
    sock: 'socks', receipt: 'receipts', keys: 'keys', charger: 'chargers', bubble: 'unread', email: 'emails', monday: 'Monday',
    r_sock: 'a sock', r_tie: 'a hair tie', r_bud: 'an earbud', r_umbrella: 'an umbrella',
  },
  'zh-CN': {
    title: '失物招领',
    time: ['用时', '{s} 秒'],
    ate: '吞没',
    back: ['已归还', '{item} ×1'],
    v_sock: '「另一只不予归还」',
    v_back: '「其余概不归还」',
    v_none: '「概不归还」',
    small: '周一概不退还。',
    done_sock: '我 {s} 秒把周一吞了，黑洞还了我一只袜子。你能更快吗：',
    done: '我 {s} 秒把周一吞了，连袜子都没剩。你能更快吗：',
    invite: '变成黑洞，把周一吸走：',
    sock: '袜子', receipt: '小票', keys: '钥匙', charger: '充电头', bubble: '未读消息', email: '客户邮件', monday: '周一',
    r_sock: '袜子', r_tie: '发圈', r_bud: '耳机', r_umbrella: '雨伞',
  },
  es: {
    title: 'Objetos perdidos',
    time: ['Tiempo', '{s} s'],
    ate: 'Tragado',
    back: ['Devuelto', '{item} ×1'],
    v_sock: '«El otro se queda»',
    v_back: '«Lo demás no vuelve»',
    v_none: '«No se aceptan devoluciones»',
    small: 'El lunes no se devuelve.',
    done_sock: 'Me he tragado el lunes en {s} s. El agujero me devolvió un calcetín. Supéralo:',
    done: 'Me he tragado el lunes en {s} s, calcetines incluidos. Supéralo:',
    invite: 'Sé un agujero negro. Trágate el lunes:',
    sock: 'calcetines', receipt: 'tiques', keys: 'llaves', charger: 'cargadores', bubble: 'no leídos', email: 'correos', monday: 'lunes',
    r_sock: 'un calcetín', r_tie: 'una goma del pelo', r_bud: 'un auricular', r_umbrella: 'un paraguas',
  },
  fr: {
    title: 'Objets trouvés',
    time: ['Durée', '{s} s'],
    ate: 'Avalé',
    back: ['Rendu', '{item} ×1'],
    v_sock: '« L’autre reste ici »',
    v_back: '« Le reste ne revient pas »',
    v_none: '« Ni repris ni échangé »',
    small: 'Le lundi ne sera pas rendu.',
    done_sock: 'J’ai avalé lundi en {s} s. Le trou m’a rendu une chaussette. Faites mieux :',
    done: 'J’ai avalé lundi en {s} s, chaussettes comprises. Faites mieux :',
    invite: 'Soyez un trou noir. Avalez lundi :',
    sock: 'chaussettes', receipt: 'tickets', keys: 'clés', charger: 'chargeurs', bubble: 'non lus', email: 'mails', monday: 'lundi',
    r_sock: 'une chaussette', r_tie: 'un élastique', r_bud: 'un écouteur', r_umbrella: 'un parapluie',
  },
  ja: {
    title: '落とし物',
    time: ['所要時間', '{s} 秒'],
    ate: '吸い込んだ物',
    back: ['返却', '{item} ×1'],
    v_sock: '「もう片方は返しません」',
    v_back: '「ほかは返しません」',
    v_none: '「返品不可」',
    small: '月曜日は返却できません。',
    done_sock: '{s} 秒で月曜日を吸い込みました。靴下が片方だけ返ってきた。もっと速く：',
    done: '{s} 秒で月曜日を吸い込みました。靴下ごと。もっと速く：',
    invite: 'ブラックホールになって、月曜日を吸い込もう：',
    sock: '靴下', receipt: 'レシート', keys: '鍵', charger: '充電器', bubble: '未読', email: 'メール', monday: '月曜日',
    r_sock: '靴下', r_tie: 'ヘアゴム', r_bud: 'イヤホン', r_umbrella: '傘',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** void's clutter groups and returns, in the order the game numbers them for the card */
export const VOID_ATE = ['sock', 'receipt', 'keys', 'charger', 'bubble', 'email', 'monday'] as const
export const VOID_BACK = ['sock', 'tie', 'bud', 'umbrella'] as const
/** yoink (tablecloth): the props that can break, in the order the card numbers them (`top` = 1 + index) */
export const YOINK_ITEMS = ['cup', 'bowls', 'fish', 'vase', 'thermos', 'heirloom'] as const

/** yoink (tablecloth): 家庭财产损失清单 / Household Damage Report. */
const YOINK = {
  en: {
    title: 'Household Damage Report',
    cloth: ['Tablecloth', 'removed in {s} s'],
    surv: ['Survivors', '{a} of {m}'],
    loss: 'Losses',
    none: 'none',
    more: '{item} and {j} more',
    rival: ['Their table', '{r} broken'],
    small: 'Not valid as an explanation to Mum.',
    cup: 'a tea cup', bowls: 'Mum’s bowl', fish: 'the fish', vase: 'a vase', thermos: 'Grandma’s thermos', heirloom: 'the family heirloom',
    v_heirloom: '“Handed down five generations. Until today.”',
    v_bowls: '“That was a set”',
    v_fish: '“Five-second rule”',
    v_thermos: '“The outside looks fine”',
    v_k: '“They say it is good luck”',
    v_cat: '“The cat did it. It does not count.”',
    v_0: '“Nothing broke. Mum still says no.”',
    done0: 'I pulled the cloth off a table of {m}. Nothing broke. Your turn:',
    donek: 'I pulled the cloth off a table of {m} and broke {k}. See if you can do better:',
    invite: 'There is a tablecloth here with Mum’s bowls on it. Pull it:',
    back: 'Send your table back',
  },
  'zh-CN': {
    title: '家庭财产损失清单',
    cloth: ['桌布', '已抽走，用时 {s} 秒'],
    surv: ['幸存', '{a} / {m} 件'],
    loss: '损失',
    none: '无',
    more: '{item} 等 {k} 件',
    rival: ['对手', '碎了 {r} 件'],
    small: '本清单不可用于向我妈解释。',
    cup: '茶杯', bowls: '我妈的碗', fish: '那条鱼', vase: '花瓶', thermos: '奶奶的暖水瓶', heirloom: '传家宝',
    v_heirloom: '「传了五代，传到今天为止」',
    v_bowls: '「那是成套的」',
    v_fish: '「今年没有余」',
    v_thermos: '「胆碎了，壳是好的」',
    v_k: '「碎碎平安」',
    v_cat: '「猫推的，不算我的」',
    v_0: '「一件没碎。我妈还是不同意。」',
    done0: '我抽了一桌 {m} 件的桌布，一件没碎。你来：',
    donek: '我抽了一桌 {m} 件的桌布，碎了 {k} 件。你能少碎点吗：',
    invite: '这儿有张桌布，上面是我妈的碗。你来抽：',
    back: '把战报甩回去',
  },
  es: {
    title: 'Parte de daños domésticos',
    cloth: ['Mantel', 'retirado en {s} s'],
    surv: ['Supervivientes', '{a} de {m}'],
    loss: 'Bajas',
    none: 'ninguna',
    more: '{item} y {j} más',
    rival: ['Su mesa', '{r} rotos'],
    small: 'No válido como explicación ante mamá.',
    cup: 'una taza de té', bowls: 'el cuenco de mamá', fish: 'el pescado', vase: 'un jarrón', thermos: 'el termo de la abuela', heirloom: 'la reliquia de la familia',
    v_heirloom: '«Cinco generaciones. Hasta hoy.»',
    v_bowls: '«Era un juego completo»',
    v_fish: '«Regla de los cinco segundos»',
    v_thermos: '«Por fuera, como nuevo»',
    v_k: '«Dicen que trae suerte»',
    v_cat: '«Ha sido el gato. No cuenta.»',
    v_0: '«No se ha roto nada. Mamá sigue diciendo que no.»',
    done0: 'He quitado el mantel de una mesa con {m} cosas. No se ha roto nada. Te toca:',
    donek: 'He quitado el mantel de una mesa con {m} cosas y he roto {k}. A ver si lo mejoras:',
    invite: 'Aquí hay un mantel con los cuencos de mamá encima. Tira:',
    back: 'Devuélvele tu mesa',
  },
  fr: {
    title: 'Constat de dégâts domestiques',
    cloth: ['Nappe', 'retirée en {s} s'],
    surv: ['Rescapés', '{a} sur {m}'],
    loss: 'Pertes',
    none: 'aucune',
    more: '{item} et {j} de plus',
    rival: ['Sa table', '{r} de cassés'],
    small: 'Non valable comme explication auprès de maman.',
    cup: 'une tasse à thé', bowls: 'le bol de maman', fish: 'le poisson', vase: 'un vase', thermos: 'le thermos de mamie', heirloom: 'le vase de famille',
    v_heirloom: '« Cinq générations. Jusqu’à aujourd’hui. »',
    v_bowls: '« C’était un service complet »',
    v_fish: '« Règle des cinq secondes »',
    v_thermos: '« L’extérieur est intact »',
    v_k: '« Il paraît que ça porte bonheur »',
    v_cat: '« C’est le chat. Ça ne compte pas. »',
    v_0: '« Rien de cassé. Maman dit toujours non. »',
    done0: 'J’ai retiré la nappe d’une table de {m} pièces. Rien de cassé. À vous :',
    donek: 'J’ai retiré la nappe d’une table de {m} pièces et j’en ai cassé {k}. Faites mieux :',
    invite: 'Il y a une nappe ici, avec les bols de maman dessus. Tirez :',
    back: 'Renvoyez votre table',
  },
  ja: {
    title: '家財損害報告書',
    cloth: ['テーブルクロス', '{s} 秒で引き抜き'],
    surv: ['無事', '{m} 個中 {a} 個'],
    loss: '損害',
    none: 'なし',
    more: '{item} ほか {j} 個',
    rival: ['相手', '{r} 個割った'],
    small: '本書は母への説明には使えません。',
    cup: '湯のみ', bowls: '母の茶碗', fish: '魚', vase: '花瓶', thermos: '祖母の魔法瓶', heirloom: '家宝',
    v_heirloom: '「五代続いた。今日まで」',
    v_bowls: '「揃いだったのに」',
    v_fish: '「3秒ルール」',
    v_thermos: '「外側は無事」',
    v_k: '「厄落としです」',
    v_cat: '「猫がやった。数に入れない」',
    v_0: '「何も割れていない。母はそれでも反対」',
    done0: '{m} 個のせたテーブルからクロスを引き抜いた。ひとつも割れなかった。次はあなた：',
    donek: '{m} 個のせたテーブルからクロスを引き抜いて、{k} 個割った。もっとうまくできる？：',
    invite: 'ここにテーブルクロスがある。上には母の茶碗。引いてみて：',
    back: '結果を送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** yoink: a challenge link's table and the sender's breakage (?b=<set><k>), when this visit is a recipient's */
export function yoinkRival(): { set: number; k: number } | null {
  if (!landing.recipient) return null
  const m = /^([1-6])([0-9])$/.exec(new URLSearchParams(location.search).get('b') || '')
  return m ? { set: Number(m[1]), k: Number(m[2]) } : null
}

/** peel's objects, in the order the game numbers them (peak data `it` and `left`, the link's ?obj=). */
export const PEEL_ITEMS = ['phone', 'steel', 'remote', 'cam', 'watch', 'car', 'micro', 'fridge', 'laptop', 'cabinet'] as const
/** How many of them are built so far: the kinds row's total. */
const PEEL_LIVE = 10
const peelLeft = () => PEEL_ITEMS[store.peak?.data.left ?? 2] ?? 'remote'

/** peel: 撕膜证明 / Certificate of Peeling. */
const PEEL = {
  en: {
    title: 'Certificate of Peeling',
    today: ['Films peeled today', '{n}'],
    one: ['In one pull', '{k}'],
    mum: ['Mum informed', 'no'],
    v_remote: '“The remote was like that when I found it”',
    v_one: '“One pull. No tearing.”',
    v_else: '“Crooked still counts”',
    kinds: ['Kinds', '{d} of {t}'],
    v_cam: '“It was never my shaky hands”',
    v_watch: '“The film always said 10:09”',
    v_car: '“The dealer said it was factory-fitted”',
    v_micro: '“The bit under the trim stays”',
    v_fridge: '“So that is the colour I bought”',
    v_laptop: '“Kept the film. Return window.”',
    v_cabinet: '“Three years on. Brittle.”',
    small: 'Remove before use. No liability after removal.',
    done: 'Peeled {n} films today. Mum does not know. I left you {obj}:',
    done1: 'Peeled one film today. Mum does not know. I left you {obj}:',
    invite: 'There is a film waiting to be peeled. Mum is out:',
  },
  'zh-CN': {
    title: '撕膜证明',
    today: ['今日撕膜', '{n} 张'],
    one: ['一口气撕完', '{k} 张'],
    mum: ['我妈知情', '否'],
    v_remote: '「遥控器的膜不是我撕的」',
    v_one: '「一口气，没断」',
    v_else: '「撕歪了也算」',
    kinds: ['品类', '{d} / {t} 种'],
    v_cam: '「原来不是我手抖」',
    v_watch: '「膜上的时间一直是 10:09」',
    v_car: '「4S 店说是原厂的」',
    v_micro: '「缝里那一圈，就这样吧」',
    v_fridge: '「原来冰箱是这个颜色」',
    v_laptop: '「膜没扔，七天无理由」',
    v_cabinet: '「贴了三年，脆了」',
    small: '撕前请勿使用。撕后概不负责。',
    done: '今天撕了 {n} 张膜，我妈还不知道。{obj}那张留给你：',
    done1: '今天撕了 1 张膜，我妈还不知道。{obj}那张留给你：',
    invite: '有张膜等你撕。你妈不在：',
  },
  es: {
    title: 'Certificado de despegado',
    today: ['Láminas despegadas hoy', '{n}'],
    one: ['De un tirón', '{k}'],
    mum: ['Mamá lo sabe', 'no'],
    v_remote: '«El mando ya estaba así»',
    v_one: '«De un tirón. Sin romperse.»',
    v_else: '«Torcido también cuenta»',
    kinds: ['Tipos', '{d} de {t}'],
    v_cam: '«No era mi pulso»',
    v_watch: '«El plástico siempre marcó las 10:09»',
    v_car: '«En el concesionario dijeron que venía de fábrica»',
    v_micro: '«Lo de debajo del marco se queda»',
    v_fridge: '«Así que ese era el color»',
    v_laptop: '«El plástico, guardado. Por si lo devuelvo.»',
    v_cabinet: '«Tres años puesto. Quebradizo.»',
    small: 'Retirar antes de usar. Sin responsabilidad después.',
    done: 'Hoy he quitado {n} plásticos. Mamá no lo sabe. Te dejo {obj}:',
    done1: 'Hoy he quitado un plástico. Mamá no lo sabe. Te dejo {obj}:',
    invite: 'Hay una lámina esperando a que la despegues. Mamá ha salido:',
  },
  fr: {
    title: 'Certificat de décollage',
    today: ['Films retirés aujourd’hui', '{n}'],
    one: ['D’un seul geste', '{k}'],
    mum: ['Maman au courant', 'non'],
    v_remote: '« La télécommande était déjà nue »',
    v_one: '« D’un geste. Sans déchirer. »',
    v_else: '« De travers, ça compte aussi »',
    kinds: ['Sortes', '{d} sur {t}'],
    v_cam: '« Ce n’était pas moi qui tremblais »',
    v_watch: '« Le film a toujours indiqué 10 h 09 »',
    v_car: '« Le concessionnaire a dit que c’était d’origine »',
    v_micro: '« Le bout sous la baguette reste »',
    v_fridge: '« C’était donc cette couleur-là »',
    v_laptop: '« Film conservé. On ne sait jamais. »',
    v_cabinet: '« Trois ans. Cassant. »',
    small: 'À retirer avant usage. Aucune responsabilité après.',
    done: '{n} films retirés aujourd’hui. Maman ne sait rien. Je vous laisse {obj} :',
    done1: 'Un film retiré aujourd’hui. Maman ne sait rien. Je vous laisse {obj} :',
    invite: 'Un film attend d’être retiré. Maman est sortie :',
  },
  ja: {
    title: 'フィルム剥離証明書',
    today: ['本日はがした枚数', '{n} 枚'],
    one: ['一気にはがした', '{k} 枚'],
    mum: ['母の承知', 'なし'],
    v_remote: '「リモコンのフィルムは最初からなかった」',
    v_one: '「一気に、切れずに」',
    v_else: '「曲がってもはがしたうち」',
    kinds: ['種類', '{d} / {t}'],
    v_cam: '「手ブレじゃなかった」',
    v_watch: '「フィルムはずっと 10:09」',
    v_car: '「ディーラーは純正だと言った」',
    v_micro: '「ふちの下はそのまま」',
    v_fridge: '「こんな色だったのか」',
    v_laptop: '「フィルムは保管。返品に備えて」',
    v_cabinet: '「3年もの。もろい」',
    small: '使用前にはがしてください。はがした後は責任を負いません。',
    done: '今日は {n} 枚はがした。母はまだ知らない。{obj}のぶんは残しておいた：',
    done1: '今日は 1 枚はがした。母はまだ知らない。{obj}のぶんは残しておいた：',
    invite: 'はがされ待ちのフィルムがあります。母は留守です：',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** twirl: 新裙试转单 / Twirl Test Slip, the tailor's slip for the mandatory first twirl. */
const TWIRL = {
  en: {
    title: 'Twirl Test Slip',
    fabric: ['Fabric', '{fabric}'],
    turns: ['In one go', '{t} turns'],
    peak: ['Top speed', '{p} turns a second'],
    bloom: ['Fully open', '{b} s'],
    rival: ['Theirs', '{r} turns'],
    small: 'The shop does not supply travel-sickness pills.',
    v_dz: '“The dress form got dizzy. The skirt is fine.”',
    v_pk: '“It has pockets. Had.”',
    v_mamian: '“Every pleat open”',
    v_tulle: '“The glitter stays for life”',
    v_wr: '“I stopped. The skirt did not.”',
    v_else: '“New skirt. Twirled first, as required.”',
    done: 'I spun a new skirt {t} times in one go. Beat that:',
    invite: 'There is a new skirt here. You know what to do first:',
    back: 'Send your turns back',
    chiffon: 'Chiffon', denim: 'Denim', mamian: 'Mamianqun', tulle: 'Tulle',
  },
  'zh-CN': {
    title: '新裙试转单',
    fabric: ['面料', '{fabric}'],
    turns: ['一口气', '{t} 圈'],
    peak: ['最快', '每秒 {p} 圈'],
    bloom: ['全开', '{b} 秒'],
    rival: ['对手', '{r} 圈'],
    small: '本店不提供晕车药。',
    v_dz: '「人台转晕了，裙子没事」',
    v_pk: '「有口袋，东西全飞了」',
    v_mamian: '「褶子全开」',
    v_tulle: '「亮片会跟我一辈子」',
    v_wr: '「我停了，裙子没停」',
    v_else: '「新裙子，按规定先转了一圈」',
    done: '我把一条新裙子一口气转了 {t} 圈。你来：',
    invite: '这儿有条新裙子。先转一圈，这是规定：',
    back: '把圈数甩回去',
    chiffon: '雪纺', denim: '牛仔', mamian: '马面裙', tulle: '纱裙',
  },
  es: {
    title: 'Ficha de prueba de vuelo',
    fabric: ['Tejido', '{fabric}'],
    turns: ['Del tirón', '{t} vueltas'],
    peak: ['Velocidad máxima', '{p} vueltas por segundo'],
    bloom: ['Abierta del todo', '{b} s'],
    rival: ['La suya', '{r} vueltas'],
    small: 'La casa no facilita pastillas para el mareo.',
    v_dz: '«El maniquí se ha mareado. La falda, perfecta.»',
    v_pk: '«Tiene bolsillos. Lo de dentro ya no.»',
    v_mamian: '«Todos los pliegues abiertos»',
    v_tulle: '«La purpurina es para toda la vida»',
    v_wr: '«Yo paré. La falda, no.»',
    v_else: '«Falda nueva. Primero la vuelta, como mandan las normas.»',
    done: 'He hecho girar una falda nueva {t} vueltas del tirón. Supéralo:',
    invite: 'Aquí hay una falda nueva. Ya sabes qué se hace primero:',
    back: 'Devuélvele tus vueltas',
    chiffon: 'Gasa', denim: 'Vaquera', mamian: 'Mamianqun', tulle: 'Tul',
  },
  fr: {
    title: 'Fiche d’essayage : est-ce qu’elle tourne ?',
    fabric: ['Tissu', '{fabric}'],
    turns: ['D’une traite', '{t} tours'],
    peak: ['Vitesse max.', '{p} tours par seconde'],
    bloom: ['Grande ouverte', '{b} s'],
    rival: ['La sienne', '{r} tours'],
    small: 'La maison ne fournit pas de comprimés contre le mal des transports.',
    v_dz: '« Le mannequin a le tournis. La jupe va très bien. »',
    v_pk: '« Elle a des poches. Elles sont vides. »',
    v_mamian: '« Tous les plis ouverts »',
    v_tulle: '« Les paillettes, c’est pour la vie »',
    v_wr: '« Je me suis arrêté. La jupe, non. »',
    v_else: '« Jupe neuve. D’abord le tour, comme il se doit. »',
    done: 'J’ai fait tourner une jupe neuve {t} fois d’une traite. À vous de faire mieux :',
    invite: 'Il y a une jupe neuve ici. Vous savez ce qu’on fait d’abord :',
    back: 'Renvoyez vos tours',
    chiffon: 'Mousseline', denim: 'Denim', mamian: 'Mamianqun', tulle: 'Tulle',
  },
  ja: {
    title: '試回転票',
    fabric: ['生地', '{fabric}'],
    turns: ['一気に', '{t} 回転'],
    peak: ['最高速', '毎秒 {p} 回'],
    bloom: ['全開', '{b} 秒'],
    rival: ['相手', '{r} 回転'],
    small: '当店に酔い止めの用意はございません。',
    v_dz: '「トルソーは目を回した。スカートは無事」',
    v_pk: '「ポケット付き。中身は飛んでいった」',
    v_mamian: '「ひだ全開」',
    v_tulle: '「ラメは一生もの」',
    v_wr: '「私は止まった。スカートは止まらなかった」',
    v_else: '「新しいスカート。決まりどおり、まず回った」',
    done: '新しいスカートを一気に {t} 回転させた。超えてみて：',
    invite: 'ここに新しいスカートがある。まず何をするかは、わかるよね：',
    back: '回転数を送り返す',
    chiffon: 'シフォン', denim: 'デニム', mamian: '馬面裙', tulle: 'チュール',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** twirl's skirts, in the order the link's `f` numbers them */
export const TWIRL_FABRICS = ['chiffon', 'denim', 'mamian', 'tulle'] as const

/** silk: 请假条 / Leave Request. The reason is a curtain; the approver is the breeze. */
const SILK = {
  en: {
    title: 'Leave Request',
    reason: ['Reason', 'watching a curtain'],
    dur: ['Duration', '{m} min {s} s'],
    outside: 'Outside',
    approved: ['Approved by', 'the breeze'],
    small: 'Takes effect when the curtain closes.',
    views: ['', 'a cat', 'the neighbour', 'rain', 'a sunset', 'the moon'],
    verdicts: ['“Approved. — The breeze”', '“There was a cat behind the curtain the whole time”', '“0.8 seconds of eye contact with the neighbour”', '“The washing is still out”', '“Good sunset. Bad photo.”', '“The moon was up too”'],
    done: 'I took {m} minutes off to watch a curtain. I left a window for you:',
    invite: 'There is a window here with a silk curtain. Give it a pull:',
  },
  'zh-CN': {
    title: '请假条',
    reason: ['事由', '看窗帘飘'],
    dur: ['时长', '{m} 分 {s} 秒'],
    outside: '窗外',
    approved: ['审批', '风'],
    small: '本假条自拉上窗帘起生效。',
    views: ['', '一只猫', '对面邻居', '雨', '晚霞', '月亮'],
    verdicts: ['「同意。——风」', '「窗帘后面一直有猫」', '「和对面对视了 0.8 秒」', '「衣服还在外面」', '「晚霞很好，手机拍不出来」', '「月亮也没睡」'],
    done: '我请了 {m} 分钟假，在看窗帘。给你也留了一扇窗：',
    invite: '这儿有一扇窗，窗帘是真丝的。拉一下：',
  },
  es: {
    title: 'Solicitud de permiso',
    reason: ['Motivo', 'mirar una cortina'],
    dur: ['Duración', '{m} min {s} s'],
    outside: 'Fuera',
    approved: ['Aprobado por', 'la brisa'],
    small: 'Surte efecto al cerrar la cortina.',
    views: ['', 'un gato', 'el vecino', 'lluvia', 'un atardecer', 'la luna'],
    verdicts: ['«Concedido. — La brisa»', '«Había un gato detrás de la cortina todo el rato»', '«0,8 segundos de contacto visual con el vecino»', '«La ropa sigue fuera»', '«Buen atardecer. Mala foto.»', '«La luna tampoco dormía»'],
    done: 'Me he tomado {m} minutos libres para mirar una cortina. Te dejo una ventana:',
    invite: 'Aquí hay una ventana con una cortina de seda. Tira de ella:',
  },
  fr: {
    title: 'Demande de congé',
    reason: ['Motif', 'regarder un rideau'],
    dur: ['Durée', '{m} min {s} s'],
    outside: 'Dehors',
    approved: ['Accordé par', 'la brise'],
    small: 'Prend effet à la fermeture du rideau.',
    views: ['', 'un chat', 'le voisin', 'la pluie', 'un coucher de soleil', 'la lune'],
    verdicts: ['« Accordé. — La brise »', '« Il y avait un chat derrière le rideau depuis le début »', '« 0,8 seconde de regard croisé avec le voisin »', '« Le linge est toujours dehors »', '« Beau coucher de soleil. Photo ratée. »', '« La lune ne dormait pas non plus »'],
    done: "J'ai pris {m} minutes de congé pour regarder un rideau. Je vous laisse une fenêtre :",
    invite: 'Il y a ici une fenêtre avec un rideau de soie. Tirez-le :',
  },
  ja: {
    title: '休暇届',
    reason: ['理由', 'カーテンを眺めるため'],
    dur: ['期間', '{m} 分 {s} 秒'],
    outside: '窓の外',
    approved: ['承認', '風'],
    small: 'カーテンを閉めた時点から有効。',
    views: ['', '猫', '向かいの人', '雨', '夕焼け', '月'],
    verdicts: ['「承認します。——風」', '「カーテンの向こうにずっと猫がいた」', '「向かいの人と 0.8 秒、目が合った」', '「洗濯物はまだ外」', '「夕焼けは良かった。写真はだめ」', '「月も起きていた」'],
    done: 'カーテンを眺めるために {m} 分休んだ。あなたにも窓をひとつ：',
    invite: 'ここに窓がある。カーテンは絹。引いてみて：',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** silk's events, as `view` on the card and `?v=` on the link (0 is none) */
export const SILK_VIEWS = ['none', 'cat', 'neighbour', 'rain', 'sunset', 'moon'] as const

/** pop and void: a recipient answers with their own time */
const TIME_BACK: Record<Locale, string> = { en: 'Send your time back', 'zh-CN': '把成绩甩回去', es: 'Devuélvele tu tiempo', fr: 'Renvoyer votre temps', ja: 'タイムを送り返す' }

/** purr: the receipt is drawn by the toy (receipt.ts); these are its share lines and the recipient's button. */
const PURR = {
  en: {
    done: 'I paid {name}’s cat tax. Rated {r}/5, fell for the belly {t} times. Cover my shift:',
    done0: 'I paid the cat tax. Rated {r}/5, fell for the belly {t} times. Cover my shift:',
    invite: 'There is a cat waiting to be petted. Mind the belly:',
    reply: 'Send the receipt back',
  },
  'zh-CN': {
    done: '{name}的猫税我交了，评分 {r}/5，中计 {t} 次。你来代个班：',
    done0: '猫税我交了，评分 {r}/5，中计 {t} 次。你来代个班：',
    invite: '有只猫等人摸。小心肚皮：',
    reply: '把小票寄回去',
  },
  es: {
    done: 'He pagado el impuesto gatuno de {name}. Nota {r}/5, caí {t} veces en la trampa de la barriga. Cúbreme el turno:',
    done0: 'He pagado el impuesto gatuno. Nota {r}/5, caí {t} veces en la trampa de la barriga. Cúbreme el turno:',
    invite: 'Hay un gato esperando caricias. Ojo con la barriga:',
    reply: 'Devolver el tique',
  },
  fr: {
    done: 'J’ai payé la taxe à chat de {name}. Note {r}/5, tombé {t} fois dans le piège du ventre. Prenez le relais :',
    done0: 'J’ai payé la taxe à chat. Note {r}/5, tombé {t} fois dans le piège du ventre. Prenez le relais :',
    invite: 'Un chat attend des caresses. Attention au ventre :',
    reply: 'Renvoyer le ticket',
  },
  ja: {
    done: '{name}の猫税、払いました。評価 {r}/5、お腹の罠に {t} 回。代わりにシフト入って：',
    done0: '猫税、払いました。評価 {r}/5、お腹の罠に {t} 回。代わりにシフト入って：',
    invite: '撫でられ待ちの猫がいます。お腹に注意：',
    reply: 'レシートを送り返す',
  },
} satisfies Record<Locale, Record<string, string>>

// ---------- batch 3 (2026-12-02): stamp, zip, pour (parked) and boom, chop, scoop (new) ----------

/** stamp: 批阅日报 / Daily Approvals Report. data {n, s seen, o approved, x denied, v: the ?w= memo's verdict, STAMP_VERDICTS index}. */
const STAMP = {
  en: {
    title: 'Daily Approvals Report', seal: 'SEEN',
    seen: ['Seen', '{s}'], ok: ['Approved', '{o}'], no: ['Denied', '{x}'], effect: ['Actual effect', 'none'],
    v_seen: '“All seen. None read.”', v_no: '“Mostly denied. Management material.”', v_ok: '“Approved everything. They will find out.”', v_tie: '“Some of each. It looks like you read them.”',
    decision: 'Decision', req: 'Request', opinion: 'Management says',
    op: ['', 'seen', 'approved', 'denied'],
    dv: ['', '“Seen.”', '“Approved. Keep it quiet.”', '“Denied. No explanation.”'],
  },
  'zh-CN': {
    title: '批阅日报', seal: '已阅',
    seen: ['已阅', '{s} 份'], ok: ['同意', '{o} 份'], no: ['驳回', '{x} 份'], effect: ['实际效力', '无'],
    v_seen: '「全部已阅。一份没看。」', v_no: '「驳回为主。很有领导风范。」', v_ok: '「来者不拒。大家很快就会知道。」', v_tie: '「有批有驳。看着像认真看过。」',
    decision: '批复', req: '申请', opinion: '领导意见',
    op: ['', '已阅', '同意', '驳回'],
    dv: ['', '「已阅。」', '「同意。别声张。」', '「驳回。不解释。」'],
  },
  es: {
    title: 'Informe diario de firmas', seal: 'VISTO',
    seen: ['Visto', '{s}'], ok: ['Aprobado', '{o}'], no: ['Denegado', '{x}'], effect: ['Efecto real', 'ninguno'],
    v_seen: '«Todo visto. Nada leído.»', v_no: '«Sobre todo denegado. Madera de jefe.»', v_ok: '«Todo aprobado. Ya se enterarán.»', v_tie: '«Un poco de todo. Parece que los has leído.»',
    decision: 'Resolución', req: 'Solicitud', opinion: 'La dirección dice',
    op: ['', 'visto', 'aprobado', 'denegado'],
    dv: ['', '«Visto.»', '«Aprobado. Ni una palabra.»', '«Denegado. Sin explicaciones.»'],
  },
  fr: {
    title: 'Rapport de visas du jour', seal: 'VU',
    seen: ['Vu', '{s}'], ok: ['Accordé', '{o}'], no: ['Refusé', '{x}'], effect: ['Effet réel', 'aucun'],
    v_seen: '« Tout vu. Rien lu. »', v_no: '« Surtout des refus. L’étoffe d’un chef. »', v_ok: '« Tout accordé. Ça va se savoir. »', v_tie: '« Un peu de tout. On dirait que vous avez lu. »',
    decision: 'Décision', req: 'Demande', opinion: 'Avis de la direction',
    op: ['', 'vu', 'accordé', 'refusé'],
    dv: ['', '« Vu. »', '« Accordé. Pas un mot. »', '« Refusé. Sans explication. »'],
  },
  ja: {
    title: '決裁日報', seal: '既読',
    seen: ['既読', '{s} 件'], ok: ['承認', '{o} 件'], no: ['却下', '{x} 件'], effect: ['実際の効力', 'なし'],
    v_seen: '「すべて既読。一件も読んでいない」', v_no: '「却下が多め。上司の素質あり」', v_ok: '「全部承認。そのうちみんなにバレる」', v_tie: '「承認も却下も。ちゃんと読んだように見える」',
    decision: '回答', req: '申請', opinion: '上長の意見',
    op: ['', '既読', '承認', '却下'],
    dv: ['', '「既読。」', '「承認。他言無用」', '「却下。説明なし」'],
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** stamp's verdicts as data `v` numbers them (0: no ?w= memo stamped) */
export const STAMP_VERDICTS = ['none', 'seen', 'ok', 'no'] as const

/** zip: 保暖验收单 / Warmth Inspection. data {n runs, f fastest teeth per second, s snags, l layers}. */
const ZIP = {
  en: {
    title: 'Warmth Inspection', seal: 'MUM',
    layers: ['Layers', '{l}, plus 3 heat packs'], runs: ['Zip', 'up and down {n} times'], fast: 'Fastest', snag: ['Caught the lining', '{s} times'],
    v: '“There is a kind of cold called ‘your mum thinks you’re cold’.”', v_snag: '“Caught the lining {s} times. The zip did nothing wrong.”',
    small: 'Long johns not counted.',
  },
  'zh-CN': {
    title: '保暖验收单', seal: '妈妈牌',
    layers: ['层数', '{l} 层，外加 3 片暖宝宝'], runs: ['拉链', '来回 {n} 趟'], fast: '最快', snag: ['夹到里布', '{s} 次'],
    v: '「有一种冷，叫你妈觉得你冷。」', v_snag: '「夹到里布 {s} 次。拉链没有错。」',
    small: '秋裤未计入。',
  },
  es: {
    title: 'Inspección de abrigo', seal: 'MAMÁ',
    layers: ['Capas', '{l}, más 3 parches térmicos'], runs: ['Cremallera', '{n} veces arriba y abajo'], fast: 'Récord', snag: ['Forro pillado', '{s} veces'],
    v: '«Hay un frío que se llama “tu madre cree que tienes frío”.»', v_snag: '«El forro se ha pillado {s} veces. La cremallera no tiene la culpa.»',
    small: 'Leotardos no incluidos.',
  },
  fr: {
    title: 'Contrôle de chaleur', seal: 'MAMAN',
    layers: ['Couches', '{l}, plus 3 chaufferettes'], runs: ['Fermeture', '{n} allers-retours'], fast: 'Record', snag: ['Doublure coincée', '{s} fois'],
    v: '« Il existe un froid qui s’appelle “ta mère trouve que tu as froid”. »', v_snag: '« Doublure coincée {s} fois. La fermeture n’y est pour rien. »',
    small: 'Caleçon long non compté.',
  },
  ja: {
    title: '防寒検査票', seal: '母印',
    layers: ['枚数', '{l} 枚、カイロ 3 枚つき'], runs: ['ファスナー', '{n} 往復'], fast: '最速', snag: ['裏地を噛んだ', '{s} 回'],
    v: '「母が寒いと思えば、寒いのです」', v_snag: '「裏地を {s} 回噛んだ。ファスナーは悪くない」',
    small: 'ももひきは数に入っていません。',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** pour: 倒酒技术鉴定书 / Pour Assessment. data {n glass, k golden, b beer, f foam, v: POUR_VERDICTS index + 1, t top-ups, line 0|1}. */
const POUR = {
  en: {
    title: 'Pour Assessment', seal: '0.0%',
    ratio: ['Beer : foam', '{b} : {f}'], glass: ['Glass', 'no. {n}'], tops: ['Top-ups', '{t}'], line: ['On the line', 'yes'],
    fine: '“Nothing wrong with it. Nothing to say.”', small: 'For stress relief only. The bottle says 0.0%.',
  },
  'zh-CN': {
    title: '倒酒技术鉴定书', seal: '0.0%',
    ratio: ['酒 : 沫', '{b} : {f}'], glass: ['杯次', '第 {n} 杯'], tops: ['续杯', '{t} 次'], line: ['压线', '是'],
    fine: '「不多不少。没什么可说的。」', small: '本单仅供解压。瓶子上写着 0.0%。',
  },
  es: {
    title: 'Evaluación del tirado', seal: '0,0 %',
    ratio: ['Cerveza : espuma', '{b} : {f}'], glass: ['Vaso', 'n.º {n}'], tops: ['Rellenos', '{t}'], line: ['En la línea', 'sí'],
    fine: '«Nada que objetar. Nada que decir.»', small: 'Solo para desestresarse. La botella dice 0,0 %.',
  },
  fr: {
    title: 'Évaluation du service', seal: '0,0 %',
    ratio: ['Bière : mousse', '{b} : {f}'], glass: ['Verre', 'n° {n}'], tops: ['Complété', '{t} fois'], line: ['Pile sur la ligne', 'oui'],
    fine: '« Rien à redire. Rien à dire. »', small: 'Pour se détendre uniquement. La bouteille indique 0,0 %.',
  },
  ja: {
    title: '注ぎ方鑑定書', seal: '0.0%',
    ratio: ['ビール : 泡', '{b} : {f}'], glass: ['杯数', '{n} 杯目'], tops: ['注ぎ足し', '{t} 回'], line: ['ライン', 'ぴったり'],
    fine: '「過不足なし。言うことなし」', small: 'ストレス解消専用。ボトルには 0.0% とあります。',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** pour's verdict ids (GA `verdict`, stats.last); data `v` is the index + 1. The line is the toy's own `pour_<id>` (fine has none). */
export const POUR_VERDICTS = ['golden', 'flat', 'foamy', 'allfoam', 'overflow', 'short', 'table', 'fine'] as const

/** boom: 违规燃放告知单 / Firecracker Violation Notice. data {n bangs, e scooters woken, d duds}. No challenge parameter. */
const BOOM = {
  en: {
    title: 'Firecracker Violation Notice',
    set: ['Set off', '{n} bangs'], woke: ['Scooters woken', '{e}'], duds: ['Duds', '{d} (not picked up)'],
    v: '“Digital. It does not count.”', v500: '“The Management has given up”',
    small: 'This notice does not cancel your New Year.',
    done: 'I set off {n} firecrackers where they are banned. Every scooter woke up. Your turn:',
    invite: 'You can light firecrackers here. They are digital, so nobody can stop you:',
  },
  'zh-CN': {
    title: '违规燃放告知单',
    set: ['燃放', '{n} 响'], woke: ['惊醒电动车', '{e} 辆'], duds: ['哑炮', '{d} 个（没捡）'],
    v: '「电子的，不算」', v500: '「物业已放弃」',
    small: '本单不影响你过年。',
    done: '我在禁放区放了 {n} 响，整排电动车都醒了。你也来一挂：',
    invite: '这儿能放鞭炮。电子的，物业管不着：',
  },
  es: {
    title: 'Aviso de infracción: petardos',
    set: ['Detonados', '{n} petardos'], woke: ['Motos despertadas', '{e}'], duds: ['Fallidos', '{d} (sin recoger)'],
    v: '«Es digital. No cuenta.»', v500: '«La comunidad se ha rendido»',
    small: 'Este aviso no anula tu Año Nuevo.',
    done: 'He tirado {n} petardos donde están prohibidos. Se han despertado todas las motos. Te toca:',
    invite: 'Aquí se pueden tirar petardos. Son digitales, así que nadie te lo puede impedir:',
  },
  fr: {
    title: 'Avis d’infraction : pétards',
    set: ['Tirés', '{n} pétards'], woke: ['Scooters réveillés', '{e}'], duds: ['Ratés', '{d} (pas ramassés)'],
    v: '« C’est numérique. Ça ne compte pas. »', v500: '« Le syndic a abandonné »',
    small: 'Cet avis n’annule pas votre Nouvel An.',
    done: 'J’ai fait péter {n} pétards là où c’est interdit. Tous les scooters se sont réveillés. À vous :',
    invite: 'Ici, on peut lancer des pétards. Ils sont numériques, personne ne peut vous en empêcher :',
  },
  ja: {
    title: '爆竹違反のお知らせ',
    set: ['点火', '{n} 発'], woke: ['起こしたスクーター', '{e} 台'], duds: ['不発', '{d} 個（拾っていない）'],
    v: '「デジタルなので、ノーカウント」', v500: '「管理会社はあきらめました」',
    small: 'このお知らせで、あなたの正月はなくなりません。',
    done: '禁止区域で爆竹を {n} 発鳴らした。スクーターが全部起きた。次はあなた：',
    invite: 'ここでは爆竹が鳴らせます。デジタルなので、誰にも止められません：',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/**
 * chop: 刀工鉴定书 / Knife Skills Certificate. data {veg 1–4 (CHOP_VEG), n slices, mean tenths of a mm, grade 1–5}.
 * `g` is the chef's line per grade (index grade − 1), without "师傅：". `veg` is the vegetable in a sentence, `vegRow` on the card.
 */
const CHOP = {
  en: {
    title: 'Knife Skills Certificate',
    subject: 'Subject', slices: ['Slices', '{n}'], mean: ['Average', '{mean} mm'], rival: ['Their board', '{r} slices'],
    veg: ['one cucumber', 'one carrot', 'one scallion', 'one onion'], vegRow: ['one cucumber', 'one carrot', 'one scallion', 'one onion'],
    g: ['This is for soup, I assume.', 'You call that a slice? That is a block.', 'Home cooking. Edible.', 'Some you can read through. Some would chip a tooth.', 'Thin and even. You may leave the school.'],
    onion: 'Not crying. It is the onion.',
    small: 'Examined by: the chef (gone home)',
    done: 'I cut {veg} into {n} slices, {mean} mm each on average. The chef said: {verdict} Your turn:',
    invite: 'There is a cucumber and a cleaver here. Show the chef:',
    back: 'Send your slices back',
  },
  'zh-CN': {
    title: '刀工鉴定书',
    subject: '食材', slices: ['片数', '{n} 片'], mean: ['平均厚度', '{mean} 毫米'], rival: ['对手', '{r} 片'],
    veg: ['一根黄瓜', '一根胡萝卜', '一根葱', '一个洋葱'], vegRow: ['黄瓜一根', '胡萝卜一根', '葱一根', '洋葱一个'],
    g: ['你这是炖汤用的吧。', '这是片？这是块。', '家常水平。能吃。', '有的透光，有的硌牙。', '薄厚均匀。可以出师了。'],
    onion: '不是哭，是洋葱',
    small: '鉴定人：师傅（已下班）',
    done: '我把{veg}切了 {n} 片，平均 {mean} 毫米。师傅说：{verdict} 你来：',
    invite: '这儿有根黄瓜和一把菜刀。切给师傅看看：',
    back: '把刀工甩回去',
  },
  es: {
    title: 'Certificado de corte',
    subject: 'Ingrediente', slices: ['Rodajas', '{n}'], mean: ['Grosor medio', '{mean} mm'], rival: ['Su tabla', '{r} rodajas'],
    veg: ['un pepino', 'una zanahoria', 'una cebolleta', 'una cebolla'], vegRow: ['un pepino', 'una zanahoria', 'una cebolleta', 'una cebolla'],
    g: ['Esto será para sopa, supongo.', '¿A eso lo llamas rodaja? Eso es un taco.', 'Cocina casera. Se puede comer.', 'Unas se leen al trasluz. Otras rompen un diente.', 'Finas y parejas. Ya puedes dejar la escuela.'],
    onion: 'No lloro. Es la cebolla.',
    small: 'Examinado por: el chef (ya se ha ido a casa)',
    done: 'He cortado {veg} en {n} rodajas, {mean} mm de media. El chef ha dicho: {verdict} Te toca:',
    invite: 'Aquí hay un pepino y un cuchillo de carnicero. Enséñaselo al chef:',
    back: 'Devuélvele tus rodajas',
  },
  fr: {
    title: 'Certificat de taille',
    subject: 'Produit', slices: ['Tranches', '{n}'], mean: ['Épaisseur moyenne', '{mean} mm'], rival: ['Sa planche', '{r} tranches'],
    veg: ['un concombre', 'une carotte', 'un oignon vert', 'un oignon'], vegRow: ['un concombre', 'une carotte', 'un oignon vert', 'un oignon'],
    g: ['C’est pour un bouillon, je suppose.', 'Vous appelez ça une tranche ? C’est un bloc.', 'Cuisine maison. Ça se mange.', 'Certaines laissent lire au travers. D’autres cassent une dent.', 'Fines et régulières. Vous pouvez quitter l’école.'],
    onion: 'Je ne pleure pas. C’est l’oignon.',
    small: 'Examiné par : le chef (rentré chez lui)',
    done: 'J’ai coupé {veg} en {n} tranches, {mean} mm en moyenne. Le chef a dit : {verdict} À vous :',
    invite: 'Il y a ici un concombre et un couperet. Montrez au chef :',
    back: 'Renvoyer vos tranches',
  },
  ja: {
    title: '包丁さばき鑑定書',
    subject: '食材', slices: ['枚数', '{n} 枚'], mean: ['平均の厚さ', '{mean} mm'], rival: ['相手', '{r} 枚'],
    veg: ['きゅうり 1 本', 'にんじん 1 本', 'ねぎ 1 本', '玉ねぎ 1 個'], vegRow: ['きゅうり 1 本', 'にんじん 1 本', 'ねぎ 1 本', '玉ねぎ 1 個'],
    g: ['これはスープ用だな。', 'これが薄切り？ これは塊だ。', '家庭料理だな。食べられる。', '透けるのもあれば、歯が欠けそうなのもある。', '厚さが揃っている。もう独り立ちしていい。'],
    onion: '泣いてない。玉ねぎのせい',
    small: '鑑定人：師匠（もう帰った）',
    done: '{veg}を {n} 枚に切った。平均 {mean} mm。師匠いわく：{verdict} 次はあなた：',
    invite: 'きゅうりと中華包丁がある。師匠に見せてみて：',
    back: '切った結果を送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** chop's vegetables, in the order data `veg` and the link's ?d= number them (1-based) */
export const CHOP_VEG = ['cucumber', 'carrot', 'scallion', 'onion'] as const

/** scoop: 吃瓜记录 / Melon Report. data {n scoops, m 1 if the middle is still there else 0, k seeds}. */
const SCOOP = {
  en: {
    title: 'Melon Report',
    scoops: ['Scoops', '{n}'], mid: 'The middle', saved: 'saved', eaten: 'eaten', seeds: ['Seeds', '{k}'],
    v1: '“I left you the middle”', v0: '“I ate the middle. The edges are yours.”',
    small: 'Ripeness guaranteed.',
    done1: 'I took {n} scoops of this melon and left the middle one for you:',
    done0: 'Half a melon. I ate the middle. The edges are yours:',
    invite: 'Half a watermelon and a spoon. The middle is yours:',
    back: 'Send a melon back',
  },
  'zh-CN': {
    title: '吃瓜记录',
    scoops: ['已挖', '{n} 勺'], mid: '中间那一勺', saved: '留着', eaten: '已吃', seeds: ['吐籽', '{k} 粒'],
    v1: '「中间那勺，留给你了」', v0: '「中间那勺我先吃了。边上的给你。」',
    small: '本瓜保熟。',
    done1: '半个西瓜我挖了 {n} 勺，中间那勺给你留着：',
    done0: '半个西瓜，中间那勺我先吃了。边上的给你留着：',
    invite: '这儿有半个西瓜和一把勺。中间那勺归你：',
    back: '回敬一勺',
  },
  es: {
    title: 'Informe de sandía',
    scoops: ['Cucharadas', '{n}'], mid: 'El centro', saved: 'guardado', eaten: 'comido', seeds: ['Pepitas', '{k}'],
    v1: '«Te he dejado el centro»', v0: '«Me he comido el centro. Los bordes son tuyos.»',
    small: 'Madurez garantizada.',
    done1: 'Me he comido {n} cucharadas de esta sandía y te he guardado la del centro:',
    done0: 'Media sandía. Me he comido el centro. Los bordes son tuyos:',
    invite: 'Media sandía y una cuchara. El centro es tuyo:',
    back: 'Devuélvele una sandía',
  },
  fr: {
    title: 'Rapport pastèque',
    scoops: ['Cuillerées', '{n}'], mid: 'Le milieu', saved: 'gardé', eaten: 'mangé', seeds: ['Pépins', '{k}'],
    v1: '« Je vous ai laissé le milieu »', v0: '« J’ai mangé le milieu. Les bords sont à vous. »',
    small: 'Mûre garantie.',
    done1: 'J’ai pris {n} cuillerées de cette pastèque et je vous ai laissé celle du milieu :',
    done0: 'Une demi-pastèque. J’ai mangé le milieu. Les bords sont à vous :',
    invite: 'Une demi-pastèque et une cuillère. Le milieu est pour vous :',
    back: 'Renvoyer une pastèque',
  },
  ja: {
    title: 'スイカ記録',
    scoops: ['すくった', '{n} さじ'], mid: 'まん中のひとさじ', saved: '残してある', eaten: '食べた', seeds: ['種', '{k} 粒'],
    v1: '「まん中は、あなたに残した」', v0: '「まん中は先に食べた。まわりはあなたに」',
    small: 'このスイカは熟れています。',
    done1: 'スイカを {n} さじすくって、まん中のひとさじはあなたに残した：',
    done0: 'スイカ半分。まん中は先に食べた。まわりはあなたに：',
    invite: 'スイカ半分とスプーンがひとつ。まん中はあなたのもの：',
    back: 'スイカを送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** chop's challenge link: ?d=<veg 1–4><slices, 3 digits>, e.g. ?d=1086 */
export const chopQuery = (veg: number, n: number) => `?d=${veg}${String(Math.max(0, Math.min(999, Math.round(n)))).padStart(3, '0')}`
/** chop: a challenge link's vegetable and the sender's slices (?d=), when this visit is a recipient's; anything not ^[1-4]\d{3}$ is ignored */
export function chopRival(): { veg: number; n: number } | null {
  if (!landing.recipient) return null
  const m = /^([1-4])(\d{3})$/.exec(new URLSearchParams(location.search).get('d') || '')
  return m ? { veg: Number(m[1]), n: Number(m[2]) } : null
}
/** scoop's gift link: ?m=1 (the middle was left for you) or ?m=0 (it was eaten) */
export const scoopQuery = (m: number) => `?m=${m ? 1 : 0}`
/** scoop: the gift a recipient's melon arrives with (1 or 0), or null when absent, not a recipient, or another value */
export function scoopGift(): 0 | 1 | null {
  if (!landing.recipient) return null
  const v = new URLSearchParams(location.search).get('m')
  return v === '1' ? 1 : v === '0' ? 0 : null
}

// batch 4 (2026-12, specs /tmp/agent-tasks/toys-batch4/new-1..3.md section 9): skip, roll, pan

/** skip: 水漂记录 / Skip Log. data {n best skips, s label id 1–12 (0 custom), t throws, f far-shore throws};
 *  the best throw's label text is in stats.last, the player's own labels in stats.words. */
const SKIP = {
  en: {
    title: 'Skip Log',
    stone: 'Stone', skips: ['Skips', '{n}'], thrown: ['Thrown', '{t}'], rival: ['Rival', '{n}'],
    v: ['Could not even skip it', 'Skipped, but only just', 'Skipped more often than attended'], far: 'Skipped clean across the lake',
    small: 'This log is not valid for a refund.',
    done: 'I skipped “{label}” {n} times. Your turn:',
    invite: 'A lake, and a pile of things to skip:',
    back: 'Skip one back',
  },
  'zh-CN': {
    title: '水漂记录',
    stone: '石头', skips: ['水漂', '{n} 个'], thrown: ['扔了', '{t} 块'], rival: ['对手', '{n} 个'],
    v: ['听了个响', '钱没白花，漂了几下', '漂的次数比用的次数多'], far: '对岸都收到了',
    small: '本记录不能用于报销。',
    done: '我把「{label}」打了 {n} 个水漂。你那笔呢：',
    invite: '这儿有个湖，专门用来打水漂：',
    back: '把成绩漂回去',
  },
  es: {
    title: 'Registro de rebotes',
    stone: 'Piedra', skips: ['Rebotes', '{n}'], thrown: ['Lanzadas', '{t}'], rival: ['Rival', '{n}'],
    v: ['Ni un rebote', 'Rebotó, pero por poco', 'Rebotó más veces de las que se usó'], far: 'Cruzó el lago entero',
    small: 'Este registro no da derecho a reembolso.',
    done: 'He hecho rebotar «{label}» {n} veces. Te toca:',
    invite: 'Un lago y un montón de cosas para tirar al agua:',
    back: 'Devuélvele un rebote',
  },
  fr: {
    title: 'Relevé de ricochets',
    stone: 'Caillou', skips: ['Ricochets', '{n}'], thrown: ['Lancés', '{t}'], rival: ['Adversaire', '{n}'],
    v: ['Pas un seul ricochet', 'Des ricochets, mais de justesse', 'Plus de ricochets que de séances'], far: 'Jusqu’à l’autre rive',
    small: 'Ce relevé ne donne droit à aucun remboursement.',
    done: 'J’ai fait ricocher « {label} » {n} fois. À vous :',
    invite: 'Un lac, et une pile de choses à faire ricocher :',
    back: 'Renvoyer un ricochet',
  },
  ja: {
    title: '水切り記録',
    stone: '石', skips: ['水切り', '{n} 回'], thrown: ['投げた', '{t} 個'], rival: ['相手', '{n} 回'],
    v: ['音がしただけ', '無駄ではなかった。少しは跳ねた', '使った回数より跳ねた回数が多い'], far: '向こう岸まで届いた',
    small: 'この記録は返金には使えません。',
    done: '「{label}」を {n} 回跳ねさせた。あなたの番：',
    invite: '湖がひとつ。水に流したいものを投げに：',
    back: '水切りを送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** skip's challenge link: ?j=<label id, 2 digits><skips, 2 digits>, e.g. ?j=0112; a custom label (id 0) also rides as ?w= */
export function skipQuery(label: number, n: number, custom?: string): string {
  const two = (x: number) => String(Math.max(0, Math.min(99, Math.round(x)))).padStart(2, '0')
  const id = label >= 1 && label <= 99 ? label : 0
  return `?${id === 0 && custom ? `w=${encodeWords([custom])}&` : ''}j=${two(id)}${two(n)}`
}
/** skip: a challenge link's label id (0: custom, its text is the ?w= word) and the sender's skips, when this visit is a
 *  recipient's; anything not ^\d{4}$ is ignored. Reads ?j= itself: with a custom label the landing kind is 'words'. */
export function skipRival(): { label: number; n: number } | null {
  if (!landing.recipient) return null
  const m = /^(\d{2})(\d{2})$/.exec(new URLSearchParams(location.search).get('j') || '')
  return m ? { label: Number(m[1]), n: Number(m[2]) } : null
}

/** roll's wrapper classes, in the order data `sh` numbers them (1-based); GA `shape` uses the same ids */
export const ROLL_SHAPES = ['torn', 'round', 'tongue', 'insole', 'map', 'egg', 'tri', 'square'] as const
/** roll: 饺子皮鉴定 / Wrapper Inspection. data {n wrappers, r roundness 0–100, sh class 1–8 (ROLL_SHAPES), st strokes};
 *  the outline code (rollCode) is in stats.last. `mum`: Mum's line per class, in ROLL_SHAPES order (the verdict). */
const ROLL = {
  en: {
    title: 'Wrapper Inspection',
    round: ['Roundness', '{r}%'], strokes: ['Strokes', '{st}'], today: ['Today', 'wrapper {n}'], rival: ['Rival', '{r}%'],
    mum: ['Torn. The filling will escape.', 'Round. Like the machine-made ones.', 'You are making noodles now.', 'That is an insole.', 'It looks like a map. Of nowhere I know.', 'A bit oval. It will hold.', 'A triangle. Is this a samosa?', 'Square. That is a wonton wrapper.'],
    small: 'Inspector: Mum. No appeals.',
    done: 'I rolled a dumpling wrapper, {r}% round. Mum says: {verdict} Your turn:',
    invite: 'Dough and a rolling pin. The filling is your problem:',
    back: 'Send one back',
  },
  'zh-CN': {
    title: '饺子皮鉴定',
    round: ['圆度', '{r}%'], strokes: ['擀了', '{st} 下'], today: ['今日', '第 {n} 张'], rival: ['对手', '{r}%'],
    mum: ['破了。馅会跑。', '圆的。跟机器压的一样。', '你这是擀面条。', '这是鞋垫。', '像张地图。看不出是哪个省。', '有点椭。能包。', '三角的。包粽子吗？', '方的。那是馄饨皮。'],
    small: '鉴定人：我妈。不接受申诉。',
    done: '我擀了张饺子皮，圆度 {r}%。我妈说：{verdict} 你来一张：',
    invite: '这儿有面、有擀面杖。馅你自己想办法：',
    back: '回敬一张',
  },
  es: {
    title: 'Inspección de obleas',
    round: ['Redondez', '{r} %'], strokes: ['Pasadas', '{st}'], today: ['Hoy', 'oblea n.º {n}'], rival: ['Rival', '{r} %'],
    mum: ['Rota. El relleno se va a escapar.', 'Redonda. Como las de máquina.', 'Esto ya son fideos.', 'Eso es una plantilla de zapato.', 'Parece un mapa. De ningún sitio que yo conozca.', 'Un poco ovalada. Aguantará.', 'Un triángulo. ¿Vas a hacer samosas?', 'Cuadrada. Eso es para wonton.'],
    small: 'Inspectora: mamá. Sin apelación.',
    done: 'He estirado una oblea de empanadilla, {r} % redonda. Mamá dice: {verdict} Te toca:',
    invite: 'Masa y un rodillo. El relleno es cosa tuya:',
    back: 'Devuélvele una',
  },
  fr: {
    title: 'Contrôle de la pâte',
    round: ['Rondeur', '{r} %'], strokes: ['Passages', '{st}'], today: ['Aujourd’hui', 'pâte n° {n}'], rival: ['Adversaire', '{r} %'],
    mum: ['Déchirée. La farce va s’échapper.', 'Ronde. Comme celles de la machine.', 'Là, tu fais des nouilles.', 'C’est une semelle.', 'On dirait une carte. D’un pays que je ne connais pas.', 'Un peu ovale. Ça tiendra.', 'Un triangle. Tu fais des samoussas ?', 'Carrée. Ça, c’est pour des wontons.'],
    small: 'Inspectrice : maman. Aucun recours.',
    done: 'J’ai étalé une pâte à raviolis, ronde à {r} %. Maman dit : {verdict} À vous :',
    invite: 'De la pâte et un rouleau. La farce, c’est votre affaire :',
    back: 'Renvoyer une pâte',
  },
  ja: {
    title: '餃子の皮鑑定書',
    round: ['まんまる度', '{r}%'], strokes: ['のばした', '{st} 回'], today: ['今日', '{n} 枚目'], rival: ['相手', '{r}%'],
    mum: ['破れた。具が出ちゃう。', 'まんまる。機械で作ったみたい。', 'これはもう麺だね。', 'これは靴の中敷き。', '地図みたい。どこの県だか。', 'ちょっと楕円。包めるよ。', '三角。ちまきでも作るの？', '四角。それはワンタンの皮。'],
    small: '鑑定人：母。異議は受け付けません。',
    done: '餃子の皮をのばした。まんまる度 {r}%。母いわく：{verdict} 次はあなた：',
    invite: '生地とめん棒があります。具は自分でどうにかして：',
    back: '一枚送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

const ROLL_CODE = /^[4-9a-z]{16}\d{2}$/
/** roll's outline code (18 characters, the toy writes it to stats.last): 16 radii in mm at 16 even angles from angle 0,
 *  each round(r / 2.3) clamped to 4–35 as one base-36 digit, then the sender's roundness, 00–99 */
export const rollCode = (radii: number[], round: number) =>
  radii.slice(0, 16).map((r) => Math.max(4, Math.min(35, Math.round(r / 2.3))).toString(36)).join('') +
  String(Math.max(0, Math.min(99, Math.round(round)))).padStart(2, '0')
/** roll's gift link: ?o=<rollCode> */
export const rollQuery = (code: string) => (ROLL_CODE.test(code) ? `?o=${code}` : '')
/** roll: the wrapper a recipient's board arrives with (16 radii in mm, the sender's roundness); anything not ^[4-9a-z]{16}\d{2}$ is ignored */
export function rollGift(): { radii: number[]; r: number } | null {
  if (!landing.recipient) return null
  const o = new URLSearchParams(location.search).get('o') || ''
  if (!ROLL_CODE.test(o)) return null
  return { radii: [...o.slice(0, 16)].map((c) => parseInt(c, 36) * 2.3), r: Number(o.slice(16)) }
}

/** pan's finishes, in the order data `g` numbers them (0–3) */
export const PAN_STAGES = ['raw', 'coloured', 'glazed', 'jade'] as const
/** pan: 包浆鉴定书 / Patina Certificate. data {d whole days (laps), g stage 0–3, c chips, r real days since the first visit}.
 *  `yd` / `dd`: the age with and without whole years (365 laps to a year). */
const PAN = {
  en: {
    title: 'Patina Certificate',
    age: 'Polished', yd: '{y} yr {d} d', dd: '{d} d', finish: 'Finish', stages: ['Raw', 'Coloured', 'Glazed', 'Jade'], lc: ['raw', 'coloured', 'glazed', 'jade'], chips: ['Chips', '{c}'],
    v: ['Bought this morning', 'Getting somewhere', 'The old men in the park would nod', 'An heirloom'],
    small: 'Real time together: {r} days. Not a valuation.',
    done: 'My walnuts are {age} in and {finish}. Yours are still raw:',
    invite: 'A pair of walnuts. One lap counts as a day:',
    back: 'Send your years back',
  },
  'zh-CN': {
    title: '包浆鉴定书',
    age: '盘龄', yd: '{y} 年 {d} 天', dd: '{d} 天', finish: '成色', stages: ['白茬', '上色', '挂瓷', '玉化'], lc: ['白茬', '上色了', '挂瓷了', '玉化了'], chips: ['磕碰', '{c} 处'],
    v: ['刚买的，别装', '有点意思了', '公园大爷看了都点头', '传家'],
    small: '实际相识 {r} 天。本证书不代表市场价。',
    done: '我这对核桃盘了 {age}，{finish}。你那对还是白茬：',
    invite: '这儿有对核桃，盘一圈算一天：',
    back: '把盘龄甩回去',
  },
  es: {
    title: 'Certificado de pátina',
    age: 'Pulidas', yd: '{y} a {d} d', dd: '{d} d', finish: 'Acabado', stages: ['Crudas', 'Con color', 'Vidriadas', 'Jade'], lc: ['crudas', 'con color', 'vidriadas', 'como jade'], chips: ['Golpes', '{c}'],
    v: ['Compradas esta mañana', 'Van tomando forma', 'Los abuelos del parque asentirían', 'Una herencia'],
    small: 'Tiempo juntos: {r} días. No es una tasación.',
    done: 'Mis nueces llevan {age} y están {finish}. Las tuyas siguen crudas:',
    invite: 'Un par de nueces. Cada vuelta cuenta como un día:',
    back: 'Devuélvele tus años',
  },
  fr: {
    title: 'Certificat de patine',
    age: 'Polies', yd: '{y} an(s) {d} j', dd: '{d} j', finish: 'Finition', stages: ['Brutes', 'Colorées', 'Glacées', 'Jade'], lc: ['brutes', 'colorées', 'glacées', 'comme du jade'], chips: ['Éclats', '{c}'],
    v: ['Achetées ce matin', 'Ça vient', 'Les anciens du parc approuveraient', 'Un héritage'],
    small: 'Temps passé ensemble : {r} jours. Ceci n’est pas une estimation.',
    done: 'Mes noix en sont à {age}, {finish}. Les vôtres sont encore brutes :',
    invite: 'Une paire de noix. Un tour compte pour un jour :',
    back: 'Renvoyer vos années',
  },
  ja: {
    title: 'くるみ鑑定書',
    age: '回した日数', yd: '{y} 年 {d} 日', dd: '{d} 日', finish: '仕上がり', stages: ['白木', '色づき', '艶', '翡翠'], lc: ['白木', '色づいた', '艶が出た', '翡翠のよう'], chips: ['傷', '{c} か所'],
    v: ['今朝買ったでしょ', 'いい感じになってきた', '公園のおじいさんもうなずく', '家宝'],
    small: '実際の付き合い：{r} 日。市場価値の鑑定ではありません。',
    done: 'うちのくるみは {age}、{finish}。あなたのはまだ白木：',
    invite: 'くるみがひと組。一周で一日：',
    back: '年数を送り返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>
/** pan's age in this locale's words ("1 yr 37 d", or "37 d" under a year) */
const panAge = (days: number) => {
  const T = PAN[locale]
  const d = Math.max(0, Math.floor(days))
  return d >= 365 ? fill(T.yd, { y: Math.floor(d / 365), d: d % 365 }) : fill(T.dd, { d })
}

/** pan's link: ?y=<whole days, 1–5 digits> */
export const panQuery = (days: number) => `?y=${Math.max(0, Math.min(99999, Math.floor(days)))}`
/** pan: the sender's whole days (?y=), when this visit is a recipient's; anything not ^\d{1,5}$ is ignored */
export function panRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,5}$/.exec(new URLSearchParams(location.search).get('y') || '')
  return m ? Number(m[0]) : null
}

// batch 5 (2026-12, specs /tmp/agent-tasks/toys-batch5/new-1.md and new-3.md section 9): snip, clack

/** snip: 窗花一张 / One Window Flower. data {n flowers, c cuts, h holes, g percent removed 0–100, st 1 whole | 4 | 8,
 *  fr 1 when the upper pane is a friend's (?x=)}; the cut code (snipCode) is in stats.last. `left` is the paper left
 *  (100 - g); `apart` is the verdict for st 4 or 8 (it wins over `fr`), `fr` the verdict under a friend's flower. */
const SNIP = {
  en: {
    title: 'One Window Flower',
    cuts: ['Cuts', '{c}'], holes: ['Holes', '{h}'], left: ['Paper left', '{left}%'],
    v: 'The one above is Grandma’s.', apart: 'It came apart in {st}. Grandma said nothing.',
    fr: 'The one above is a friend’s. Yours is under it.',
    small: 'Sweep up your own scraps.',
    done: 'I cut a window flower: {c} cuts, {h} holes. I put one on your window too:',
    invite: 'Red paper, already folded, scissors beside it:',
    back: 'Cut one back',
  },
  'zh-CN': {
    title: '窗花一张',
    cuts: ['剪了', '{c} 刀'], holes: ['洞', '{h} 个'], left: ['纸还剩', '{left}%'],
    v: '上面那张是姥姥剪的。', apart: '散成了 {st} 片。姥姥没说话。',
    fr: '上面那张是朋友剪的。下面是你回的。',
    small: '纸屑请自己扫。',
    done: '我剪了张窗花，{c} 刀，{h} 个洞。给你窗上也贴了一张：',
    invite: '一张红纸，折好了，剪刀在旁边：',
    back: '回一张',
  },
  es: {
    title: 'Una flor de ventana',
    cuts: ['Cortes', '{c}'], holes: ['Agujeros', '{h}'], left: ['Papel restante', '{left} %'],
    v: 'La de arriba es de la abuela.', apart: 'Se deshizo en {st} trozos. La abuela no dijo nada.',
    fr: 'La de arriba es de un amigo. La de abajo es la que le devuelves.',
    small: 'Los recortes los barres tú.',
    done: 'He recortado una flor de ventana: {c} cortes, {h} agujeros. También te he pegado una en tu ventana:',
    invite: 'Papel rojo ya doblado, y las tijeras al lado:',
    back: 'Devuélvele una flor',
  },
  fr: {
    title: 'Une fleur de fenêtre',
    cuts: ['Coups de ciseaux', '{c}'], holes: ['Trous', '{h}'], left: ['Papier restant', '{left} %'],
    v: 'Celle du dessus, c’est celle de Mamie.', apart: 'Elle s’est défaite en {st} morceaux. Mamie n’a rien dit.',
    fr: 'Celle du dessus, c’est celle d’un ami. Celle du dessous, c’est votre réponse.',
    small: 'Les chutes, vous les balayez vous-même.',
    done: 'J’ai découpé une fleur de fenêtre : {c} coups de ciseaux, {h} trous. J’en ai collé une sur votre fenêtre aussi :',
    invite: 'Du papier rouge déjà plié, les ciseaux à côté :',
    back: 'Renvoyer une fleur',
  },
  ja: {
    title: '切り紙一枚',
    cuts: ['切った', '{c} 回'], holes: ['穴', '{h} 個'], left: ['紙の残り', '{left}%'],
    v: '上のはおばあちゃんが切ったもの。', apart: '{st} 枚にばらけた。おばあちゃんは何も言わなかった。',
    fr: '上のは友だちが切ったもの。下のはあなたの返事。',
    small: '紙くずは自分で掃いてください。',
    done: '切り紙を作った。{c} 回切って、穴が {h} 個。あなたの窓にも一枚貼っておいた：',
    invite: '折った赤い紙と、横にはさみ：',
    back: '一枚切って返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

const SNIP_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const SNIP_CODE = /^[A-Za-z0-9_-]{4,28}(\.[A-Za-z0-9_-]{4,28}){0,5}$/
const snipValid = (code: string) => SNIP_CODE.test(code) && code.split('.').every((s) => s.length % 2 === 0)
/** snip's cut code (at most 173 characters; the toy writes it to stats.last at the peak): up to 6 polylines in wedge px
 *  (origin M, x toward K, y toward C, 0–300), each already simplified to at most 14 points; a point is two base64url
 *  characters, x then y, each round(v / 300 * 63) clamped to 0–63; polylines are joined with '.'. One-point cuts are dropped. */
export const snipCode = (cuts: [number, number][][]) => {
  const q = (v: number) => SNIP_B64[Math.max(0, Math.min(63, Math.round((v / 300) * 63)))]
  return cuts.map((c) => c.slice(0, 14).map(([x, y]) => q(x) + q(y)).join('')).filter((s) => s.length >= 4).slice(0, 6).join('.')
}
/** snip's gift link: ?x=<snipCode> */
export const snipQuery = (code: string) => (snipValid(code) ? `?x=${code}` : '')
/** snip: the friend's cuts (polylines in wedge px) a recipient's upper pane is cut from; anything not matching
 *  ^[A-Za-z0-9_-]{4,28}(\.[A-Za-z0-9_-]{4,28}){0,5}$ (or with an odd-length cut) is ignored. Extending the ends and the
 *  10% rule are the toy's (spec section 9). */
export function snipGift(): [number, number][][] | null {
  if (!landing.recipient) return null
  const x = new URLSearchParams(location.search).get('x') || ''
  if (!snipValid(x)) return null
  const v = (ch: string) => (SNIP_B64.indexOf(ch) * 300) / 63
  return x.split('.').map((s) => {
    const pts: [number, number][] = []
    for (let i = 0; i < s.length; i += 2) pts.push([v(s[i]), v(s[i + 1])])
    return pts
  })
}

/** clack: 压力传导报告 / Pressure Transfer Report. data {h hits, c clacks, s stage 0–4, k most balls pulled at once};
 *  the player's own five note labels (left to right) are in stats.words. `notes`: the default labels; `next`: the labels
 *  that replace the last note at stages 1–4. {a} is the first label in force, {e} the last. */
const CLACK = {
  en: {
    title: 'Pressure Transfer Report',
    applied: ['Applied by', '{a}'], middle: ['Absorbed by the middle', '0%'], recv: ['Received by', '{e}, {h} times'],
    v: 'The three in the middle confirm: it was passed on.', v_ai: 'The AI says: received.',
    small: 'This report is not valid for a workplace injury claim.',
    done: 'I took {h} hits on behalf of {a}. The middle absorbed 0%. And at yours:',
    invite: 'A Newton’s cradle with the org chart stuck on it:',
    back: 'Put our names on it',
    notes: ['Boss', 'VP', 'Dir.', 'Mgr', 'Me'], next: ['New', 'Intern', 'Temp', 'AI'],
  },
  'zh-CN': {
    title: '压力传导报告',
    applied: ['发力', '{a}'], middle: ['中层吸收', '0%'], recv: ['承受', '{e}，{h} 次'],
    v: '中间三位表示：已转达。', v_ai: 'AI 表示：收到。',
    small: '本报告不能用于工伤认定。',
    done: '我替{a}挨了 {h} 下，中层吸收 0%。你们公司呢：',
    invite: '一个牛顿摆，上面贴着组织架构：',
    back: '换成我们公司的',
    notes: ['老板', '总监', '经理', '组长', '我'], next: ['新来的', '实习生', '外包', 'AI'],
  },
  es: {
    title: 'Informe de transmisión de presión',
    applied: ['Aplicada por', '{a}'], middle: ['Absorbida por los mandos medios', '0 %'], recv: ['Recibida por', '{e}, {h} veces'],
    v: 'Los tres del medio confirman: se ha transmitido.', v_ai: 'La IA dice: recibido.',
    small: 'Este informe no sirve para reclamar un accidente laboral.',
    done: 'He encajado {h} golpes en nombre de {a}. Los mandos medios absorbieron el 0 %. Y en tu empresa:',
    invite: 'Un péndulo de Newton con el organigrama pegado:',
    back: 'Pon nuestros nombres',
    notes: ['Jefe', 'Dir.', 'Ger.', 'Líder', 'Yo'], next: ['Nuevo', 'Junior', 'Ext.', 'IA'],
  },
  fr: {
    title: 'Rapport de transmission de pression',
    applied: ['Appliquée par', '{a}'], middle: ['Absorbée par les cadres', '0 %'], recv: ['Reçue par', '{e}, {h} fois'],
    v: 'Les trois du milieu confirment : c’est transmis.', v_ai: 'L’IA dit : bien reçu.',
    small: 'Ce rapport ne vaut pas déclaration d’accident du travail.',
    done: 'J’ai encaissé {h} coups pour {a}. Les cadres ont absorbé 0 %. Et chez vous :',
    invite: 'Un pendule de Newton avec l’organigramme collé dessus :',
    back: 'Mettre nos noms',
    notes: ['PDG', 'Dir.', 'Resp.', 'Chef', 'Moi'], next: ['Nouv.', 'Stag.', 'Presta', 'IA'],
  },
  ja: {
    title: '圧力伝達報告書',
    applied: ['発端', '{a}'], middle: ['中間層の吸収', '0%'], recv: ['受け止めた人', '{e}、{h} 回'],
    v: '中間の三人いわく、伝達済みです。', v_ai: 'AI いわく、承知しました。',
    small: 'この報告書は労災認定には使えません。',
    done: '{a}の代わりに {h} 回くらった。中間層の吸収 0%。あなたの会社は：',
    invite: '組織図を貼ったニュートンのゆりかご：',
    back: 'うちの会社の名前にする',
    notes: ['社長', '部長', '課長', '係長', '私'], next: ['新人', '研修生', '派遣', 'AI'],
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** clack's first and last labels in force: the player's own (stats.words, left to right) or the defaults; from stage 1
 *  the last note is the stage's replacement, whatever was typed */
const clackEnds = (p: Record<string, number> | null) => {
  const T = CLACK[locale]
  const s = Math.max(0, Math.min(T.next.length, Math.floor(p?.s ?? 0)))
  return { a: stats.words?.[0] || T.notes[0], e: s ? T.next[s - 1] : stats.words?.[4] || T.notes[4], s }
}
/** clack's score part: h=<hits, 0–9999> (no '?': the link builder joins it after ?w= or alone) */
export const clackQuery = (hits: number) => `h=${Math.max(0, Math.min(9999, Math.floor(hits)))}`
/** clack: the sender's hits (?h=), when this visit is a recipient's; anything not ^\d{1,4}$ is ignored. Reads ?h= itself:
 *  with ?w= names the landing kind is 'words'. */
export function clackRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,4}$/.exec(new URLSearchParams(location.search).get('h') || '')
  return m ? Number(m[0]) : null
}

// batch 6 (2026-12, specs /tmp/agent-tasks/toys-batch6/new-1.md, new-2.md, new-3.md section 9): stack, sweep, blow

/** stack: 情绪稳定证明 / Certificate of Calm. data {n best height, f fallen, y yawns}; the player's own labels are in
 *  stats.words (they ride the shared ?w= branch of the link). Rows are [label, value]; `v_yawn` once it has yawned. */
const STACK = {
  en: {
    title: 'Certificate of Calm',
    carried: ['Carried on head', '{n}'], dropped: ['Dropped', '{f}'], reaction: ['Reaction', 'none'],
    v: 'It has no objection.', v_yawn: 'It yawned.',
    small: 'This certificate does not apply to humans.',
    done: 'I put {n} things on a capybara’s head. It did not mind. Add yours:',
    invite: 'A capybara with a flat head, and a bucket of mandarins:',
    back: 'Put mine on too',
  },
  'zh-CN': {
    title: '情绪稳定证明',
    carried: ['头顶承重', '{n} 个'], dropped: ['掉落', '{f} 个'], reaction: ['反应', '无'],
    v: '它没有意见。', v_yawn: '它打了个哈欠。',
    small: '本证明不适用于人类。',
    done: '我往卡皮巴拉头上放了 {n} 件事，它没意见。你的也放上来：',
    invite: '一只卡皮巴拉，头是平的，旁边一桶橘子：',
    back: '把我的事也放上去',
  },
  es: {
    title: 'Certificado de calma',
    carried: ['Carga en la cabeza', '{n}'], dropped: ['Caídas', '{f}'], reaction: ['Reacción', 'ninguna'],
    v: 'No tiene ninguna objeción.', v_yawn: 'Bostezó.',
    small: 'Este certificado no se aplica a humanos.',
    done: 'Le he puesto {n} cosas en la cabeza a un capibara. No le importó. Pon las tuyas:',
    invite: 'Un capibara de cabeza plana y un cubo de mandarinas:',
    back: 'Pon también las mías',
  },
  fr: {
    title: 'Certificat de calme',
    carried: ['Porté sur la tête', '{n}'], dropped: ['Tombés', '{f}'], reaction: ['Réaction', 'aucune'],
    v: 'Il n’a aucune objection.', v_yawn: 'Il a bâillé.',
    small: 'Ce certificat ne s’applique pas aux humains.',
    done: 'J’ai posé {n} choses sur la tête d’un capybara. Ça ne l’a pas dérangé. Posez les vôtres :',
    invite: 'Un capybara à la tête plate, et un seau de mandarines :',
    back: 'Poser les miennes aussi',
  },
  ja: {
    title: '情緒安定証明書',
    carried: ['頭上の積載', '{n} 個'], dropped: ['落下', '{f} 個'], reaction: ['反応', 'なし'],
    v: '異議なし。', v_yawn: 'あくびをした。',
    small: '本証明書は人間には適用されません。',
    done: 'カピバラの頭に {n} 件のせた。気にしていない。あなたのもどうぞ：',
    invite: '頭の平らなカピバラと、みかんがひと桶：',
    back: '私の分ものせる',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** stack's score part: e=<best height, 0–99> (no '?': the link builder joins it after ?w= or alone) */
export const stackQuery = (best: number) => `e=${Math.max(0, Math.min(99, Math.floor(best)))}`
/** stack: the sender's best height (?e=), when this visit is a recipient's; anything not ^\d{1,2}$ is ignored. Reads ?e=
 *  itself: with ?w= labels the landing kind is 'words'. */
export function stackRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,2}$/.exec(new URLSearchParams(location.search).get('e') || '')
  return m ? Number(m[0]) : null
}

/** sweep: 值日表 / Chore Chart. data {p pieces in the pan, u under the sofa, r rooms done, l pushes at the line}.
 *  `v_none` and `done0` when nothing went under the sofa (u = 0). */
const SWEEP = {
  en: {
    title: 'Chore Chart',
    pan: ['Into the pan', '{p}'], under: ['Under the sofa', '{u} (not counted)'], line: ['The line at the dustpan', 'still there'],
    v: 'If you cannot see it, it is clean.', v_none: 'Nothing under the sofa. Suspicious.',
    small: 'Next on the rota: please check under the sofa.',
    done: 'I swept up {p} seed shells. Another {u} are under the sofa. They are yours now:',
    done0: 'I swept up {p} seed shells. Under the sofa: clean. Suspicious. Your turn on the rota:',
    invite: 'A floor of seed shells, a broom, a dustpan:',
    back: 'Sweep them back',
  },
  'zh-CN': {
    title: '值日表',
    pan: ['扫进簸箕', '{p} 片'], under: ['沙发底下', '{u} 片（不算）'], line: ['簸箕前那条线', '还在'],
    v: '看不见就是干净。', v_none: '沙发底下一片没有。不像真的。',
    small: '下一位值日生请查看沙发底下。',
    done: '我扫了 {p} 片瓜子壳，另有 {u} 片在沙发底下。现在归你：',
    done0: '我扫了 {p} 片瓜子壳。沙发底下：干净。可疑。下一位值日生：',
    invite: '一地瓜子壳，一把笤帚，一个簸箕：',
    back: '扫回去',
  },
  es: {
    title: 'Turnos de limpieza',
    pan: ['Al recogedor', '{p}'], under: ['Bajo el sofá', '{u} (no cuentan)'], line: ['La raya ante el recogedor', 'sigue ahí'],
    v: 'Si no se ve, está limpio.', v_none: 'Nada bajo el sofá. Sospechoso.',
    small: 'Siguiente turno: mira debajo del sofá.',
    done: 'He barrido {p} cáscaras de pipa. Hay otras {u} bajo el sofá. Ahora son tuyas:',
    done0: 'He barrido {p} cáscaras de pipa. Bajo el sofá: limpio. Sospechoso. Te toca a ti:',
    invite: 'Un suelo de cáscaras de pipa, una escoba y un recogedor:',
    back: 'Barrérselas de vuelta',
  },
  fr: {
    title: 'Tableau des corvées',
    pan: ['Dans la pelle', '{p}'], under: ['Sous le canapé', '{u} (hors compte)'], line: ['La ligne devant la pelle', 'toujours là'],
    v: 'Ce qu’on ne voit pas est propre.', v_none: 'Rien sous le canapé. Suspect.',
    small: 'Prochain de corvée : regarder sous le canapé.',
    done: 'J’ai balayé {p} coques de graines. Il en reste {u} sous le canapé. Elles sont à vous :',
    done0: 'J’ai balayé {p} coques de graines. Sous le canapé : propre. Suspect. À vous la corvée :',
    invite: 'Un sol couvert de coques de graines, un balai, une pelle :',
    back: 'Les renvoyer d’un coup de balai',
  },
  ja: {
    title: '掃除当番表',
    pan: ['ちりとりへ', '{p} 個'], under: ['ソファの下', '{u} 個（数えない）'], line: ['ちりとりの前の線', 'まだある'],
    v: '見えなければきれい。', v_none: 'ソファの下にひとつもない。あやしい。',
    small: '次の当番はソファの下を確認してください。',
    done: '種の殻を {p} 個掃いた。あと {u} 個はソファの下。もうあなたのもの：',
    done0: '種の殻を {p} 個掃いた。ソファの下：きれい。あやしい。次の当番はあなた：',
    invite: '床一面の種の殻、ほうき、ちりとり：',
    back: '掃き返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** sweep's link: ?u=<pieces under the sofa, 0–999> */
export const sweepQuery = (under: number) => `?u=${Math.max(0, Math.min(999, Math.floor(under)))}`
/** sweep: the sender's pieces under the sofa (?u=), when this visit is a recipient's; anything not ^\d{1,3}$ is ignored.
 *  The cap of 200 pieces in the recipient's room is the toy's (spec section 9). */
export function sweepRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('u') || '')
  return m ? Number(m[0]) : null
}

/** blow: 维修记录 / Repair Log. data {b breaths, c cartridges fixed, s slaps}; a typed lender's name is the toy's own state
 *  (stats.name) and rides as ?n= (blowQuery). The host is cart.integ.life (toyHost). */
const BLOW = {
  en: {
    title: 'Repair Log',
    fault: ['Fault', 'garbled picture'], treat: ['Treatment', '{b} breaths, {s} slaps'], result: ['Result', '{c} fixed'],
    v: 'Cause of repair: unknown.',
    small: 'The manual: do not blow on the contacts.',
    done: '{b} breaths, {c} cartridges fixed. I am lending you this one. I want it back:',
    invite: 'A cartridge that will not start, and a console gone yellow:',
    back: 'Fix it and lend one back',
  },
  'zh-CN': {
    title: '维修记录',
    fault: ['故障', '花屏'], treat: ['处理', '吹了 {b} 口，拍了 {s} 下'], result: ['结果', '修好 {c} 盘'],
    v: '原理不明。',
    small: '说明书：请勿用嘴吹。',
    done: '我吹了 {b} 口，修好了 {c} 盘卡。这盘借你，记得还：',
    invite: '一盘花屏的卡带，一台发黄的游戏机：',
    back: '吹好了还回去',
  },
  es: {
    title: 'Registro de reparación',
    fault: ['Avería', 'imagen corrupta'], treat: ['Tratamiento', '{b} soplidos, {s} golpes'], result: ['Resultado', '{c} arreglados'],
    v: 'Causa de la reparación: desconocida.',
    small: 'El manual: no soplar sobre los contactos.',
    done: '{b} soplidos, {c} cartuchos arreglados. Te presto este. Lo quiero de vuelta:',
    invite: 'Un cartucho que no arranca y una consola amarillenta:',
    back: 'Arréglalo y presta uno',
  },
  fr: {
    title: 'Fiche de réparation',
    fault: ['Panne', 'image brouillée'], treat: ['Traitement', '{b} souffles, {s} claques'], result: ['Résultat', '{c} réparées'],
    v: 'Cause de la réparation : inconnue.',
    small: 'Le manuel : ne pas souffler sur les contacts.',
    done: '{b} souffles, {c} cartouches réparées. Je vous prête celle-ci. Je veux la récupérer :',
    invite: 'Une cartouche qui ne démarre pas, et une console jaunie :',
    back: 'Réparer et en prêter une',
  },
  ja: {
    title: '修理記録',
    fault: ['故障', '画面化け'], treat: ['処置', '{b} 回吹いて、{s} 回たたいた'], result: ['結果', '{c} 本直った'],
    v: '原理は不明。',
    small: '取扱説明書：端子に息を吹きかけないでください。',
    done: '{b} 回吹いて、{c} 本直した。これ貸すから、ちゃんと返して：',
    invite: '映らないカセットと、黄ばんだゲーム機：',
    back: '直して貸し返す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** blow's lender name: control characters and <> removed, trimmed, then cut to a width of 8, where a CJK / kana / Hangul /
 *  fullwidth character counts 2 and anything else 1 (so 4 CJK or 8 Latin characters). */
export function blowName(raw: string | null | undefined): string {
  const s = (raw || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim()
  let w = 0
  let out = ''
  for (const ch of s) {
    w += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦\u{20000}-\u{3FFFD}]/u.test(ch) ? 2 : 1
    if (w > 8) break
    out += ch
  }
  return out.trim()
}
/** blow's link: ?n=<name> when a name was typed (cut by blowName), otherwise '' (the plain link) */
export const blowQuery = (name: string) => {
  const n = blowName(name)
  return n ? `?n=${encodeURIComponent(n)}` : ''
}
/** blow: the lender's name (?n=, cut by blowName), when this visit is a recipient's; '' when absent or empty */
export function blowLender(): string {
  if (!landing.recipient) return ''
  return blowName(new URLSearchParams(location.search).get('n'))
}

// batch 7 (2026-12, specs /tmp/agent-tasks/toys-batch7/new-1.md, new-2.md, new-3.md section 9): fan, hop, fog

/** fan: 降火记录 / Cooling Record. data {c tags cleared, o opens, s slaps}; the player's own leaf words are in stats.words
 *  (one entry; they ride the shared ?w= branch of the link, and are the verdict when typed on this device). */
const FAN = {
  en: {
    title: 'Cooling Record',
    fanned: ['Questions fanned away', '{c}'], opened: ['Fan opened', '{o}'], temper: ['Temper', 'down'],
    v: 'Keep cool.',
    small: 'This fan accepts no liability for relatives.',
    done: 'I fanned away {c} questions. Borrow the fan; the words can be changed:',
    invite: 'A folding fan. Open it and it says KEEP COOL:',
    back: 'Let me fan too',
  },
  'zh-CN': {
    title: '降火记录',
    fanned: ['扇走问题', '{c} 个'], opened: ['开扇', '{o} 次'], temper: ['火气', '已降'],
    v: '莫生气。',
    small: '本扇不对亲戚负责。',
    done: '我扇走了 {c} 个问题。扇子借你，上面的字可以改：',
    invite: '一把折扇，打开写着「莫生气」：',
    back: '我也扇一下',
  },
  es: {
    title: 'Registro de calma',
    fanned: ['Preguntas abanicadas', '{c}'], opened: ['Aperturas del abanico', '{o}'], temper: ['Enfado', 'a la baja'],
    v: 'Con calma.',
    small: 'Este abanico no se hace responsable de los parientes.',
    done: 'Me he quitado de encima {c} preguntas a golpe de abanico. Te lo presto; las palabras se pueden cambiar:',
    invite: 'Un abanico plegable. Ábrelo y dice CON CALMA:',
    back: 'Déjame abanicar',
  },
  fr: {
    title: 'Relevé de calme',
    fanned: ['Questions éventées', '{c}'], opened: ['Éventail ouvert', '{o} fois'], temper: ['Colère', 'en baisse'],
    v: 'Zen, zen.',
    small: 'Cet éventail décline toute responsabilité envers la famille.',
    done: 'J’ai chassé {c} questions d’un coup d’éventail. Je vous le prête ; les mots se changent :',
    invite: 'Un éventail pliant. Ouvert, il dit ZEN, ZEN :',
    back: 'Moi aussi, j’évente',
  },
  ja: {
    title: '鎮火記録',
    fanned: ['あおいで飛ばした質問', '{c} 件'], opened: ['扇子を開いた', '{o} 回'], temper: ['怒り', '鎮火済み'],
    v: '怒らない。',
    small: '本扇子は親戚について一切責任を負いません。',
    done: '親戚の質問を {c} 件あおいで飛ばした。扇子を貸すね、字は書き換えられる：',
    invite: '折りたたみの扇子。開くと「怒らない」：',
    back: '私もあおぐ',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** hop: 检讨书 / Letter of Apology. data {l times over the line, f falls, b longest run in hops}; `v_fall` once it has
 *  fallen off the far edge (f > 0). */
const HOP = {
  en: {
    title: 'Letter of Apology',
    over: ['Over the line', '{l}'], taken: ['Confiscated', '{f}'], best: ['Longest run', '{b} hops'],
    v: 'It will not happen again.', v_fall: 'It will not happen again. Except at six and a half turns.',
    small: 'Parent’s signature: ________',
    done: 'My frog crossed the desk line {l} times. How many turns to stop on it:',
    invite: 'A tin frog, a school desk and a chalk line down the middle:',
    back: 'Let me wind it',
  },
  'zh-CN': {
    title: '检讨书',
    over: ['过线', '{l} 次'], taken: ['被没收', '{f} 次'], best: ['最远', '{b} 下'],
    v: '保证不再犯。', v_fall: '保证不再犯。上满六圈半那次除外。',
    small: '家长签字：________',
    done: '我的青蛙过了三八线 {l} 次。你上几圈能压线：',
    invite: '一只铁皮青蛙，一张课桌，一条三八线：',
    back: '我也上一圈',
  },
  es: {
    title: 'Carta de disculpa',
    over: ['Veces que pasó la raya', '{l}'], taken: ['Requisas', '{f}'], best: ['Carrera más larga', '{b} saltos'],
    v: 'No volverá a pasar.', v_fall: 'No volverá a pasar. Salvo con seis vueltas y media.',
    small: 'Firma del padre o la madre: ________',
    done: 'Mi rana pasó la raya del pupitre {l} veces. A ver con cuántas vueltas se para justo encima:',
    invite: 'Una rana de hojalata, un pupitre y una raya de tiza en medio:',
    back: 'Déjame darle cuerda',
  },
  fr: {
    title: 'Lettre d’excuses',
    over: ['Ligne franchie', '{l} fois'], taken: ['Confisquée', '{f} fois'], best: ['Plus longue course', '{b} sauts'],
    v: 'Ça ne se reproduira plus.', v_fall: 'Ça ne se reproduira plus. Sauf à six tours et demi.',
    small: 'Signature des parents : ________',
    done: 'Ma grenouille a franchi la ligne du pupitre {l} fois. Combien de tours pour qu’elle s’arrête pile dessus :',
    invite: 'Une grenouille en fer-blanc, un pupitre et une ligne à la craie au milieu :',
    back: 'La remonter à mon tour',
  },
  ja: {
    title: '反省文',
    over: ['線を越えた', '{l} 回'], taken: ['没収', '{f} 回'], best: ['最長', '{b} 跳び'],
    v: 'もう二度としません。', v_fall: 'もう二度としません。六回半巻いたときを除いて。',
    small: '保護者のサイン：________',
    done: 'ブリキのカエルが机の真ん中の線を {l} 回越えた。何回巻けば線の上で止まるか：',
    invite: 'ブリキのカエルと、学校の机と、真ん中にチョークの線：',
    back: '私も巻く',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** hop's link: ?l=<times over the line, 0–999> */
export const hopQuery = (line: number) => `?l=${Math.max(0, Math.min(999, Math.floor(line)))}`
/** hop: the sender's times over the line (?l=), when this visit is a recipient's; anything not ^\d{1,3}$ is ignored. */
export function hopRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('l') || '')
  return m ? Number(m[0]) : null
}

/** fog: 车窗留言 / Note on a Bus Window. data {s strokes, h stop signs read (of 5), d drips that reached the bottom}; the
 *  words from the text box are in stats.words (they ride the shared ?w= branch of the link). `done0` when no words are
 *  set, by the same test as the link, so the line never promises words the link does not carry. */
const FOG = {
  en: {
    title: 'Note on a Bus Window',
    strokes: ['Strokes', '{s}'], drips: ['Drops that reached the bottom', '{d}'], signs: ['Stop signs read', '{h} / 5'],
    v: 'Glass remembers.',
    small: 'Writing fades in about forty seconds.',
    done: 'I drew this on a fogged bus window. There are words on the glass for you:',
    done0: 'I drew this on a fogged bus window. The fog is back; your turn:',
    invite: 'A fogged-up bus window you can write on with a finger:',
    back: 'Let me wipe too',
  },
  'zh-CN': {
    title: '车窗留言',
    strokes: ['擦了', '{s} 笔'], drips: ['流到底的水', '{d} 滴'], signs: ['看清的站牌', '{h} / 5'],
    v: '玻璃记得。',
    small: '字迹约四十秒后消失。',
    done: '我在起雾的车窗上画了这个。玻璃上有字留给你：',
    done0: '我在起雾的车窗上画了这个。雾已经回来了，你再擦：',
    invite: '一块起雾的公交车窗，可以用手指写字：',
    back: '我也擦一块',
  },
  es: {
    title: 'Nota en la ventanilla',
    strokes: ['Trazos', '{s}'], drips: ['Gotas que llegaron abajo', '{d}'], signs: ['Paradas leídas', '{h} / 5'],
    v: 'El cristal se acuerda.',
    small: 'Lo escrito se borra en unos cuarenta segundos.',
    done: 'Dibujé esto en la ventanilla empañada del autobús. En el cristal hay palabras para ti:',
    done0: 'Dibujé esto en la ventanilla empañada del autobús. El vaho ha vuelto; te toca:',
    invite: 'Una ventanilla de autobús empañada en la que se escribe con el dedo:',
    back: 'Déjame limpiar también',
  },
  fr: {
    title: 'Mot sur une vitre de bus',
    strokes: ['Traits', '{s}'], drips: ['Gouttes arrivées en bas', '{d}'], signs: ['Arrêts lus', '{h} / 5'],
    v: 'Le verre se souvient.',
    small: 'L’écriture s’efface en une quarantaine de secondes.',
    done: 'J’ai dessiné ça sur une vitre de bus embuée. Il y a des mots pour vous sur le verre :',
    done0: 'J’ai dessiné ça sur une vitre de bus embuée. La buée est revenue ; à vous :',
    invite: 'Une vitre de bus embuée, sur laquelle on écrit du doigt :',
    back: 'Moi aussi, j’essuie',
  },
  ja: {
    title: 'バスの窓の伝言',
    strokes: ['なぞった', '{s} 筆'], drips: ['下まで流れたしずく', '{d} 滴'], signs: ['読めた停留所', '{h} / 5'],
    v: 'ガラスは覚えている。',
    small: '文字は約四十秒で消えます。',
    done: 'くもったバスの窓にこれを描いた。ガラスにあなたへの言葉がある：',
    done0: 'くもったバスの窓にこれを描いた。くもりが戻ったから、次はあなた：',
    invite: '指で字が書ける、くもったバスの窓：',
    back: '私もふく',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

// batch 8 (2026-12, specs /tmp/agent-tasks/toys-batch8/new-1.md, new-2.md, new-3.md section 9): thread, split, knot

/** thread: 针线活记录 / Needlework Record. data {n needles threaded, f rims (frayed ends), o first-try passes}. */
const THREAD = {
  en: {
    title: 'Needlework Record',
    threaded: ['Needles threaded', '{n}'], first: ['First try', '{o}'], frayed: ['Frayed ends', '{f}'],
    v: 'Young eyes. I knew it.',
    small: 'Grandma’s glasses are on her head.',
    done: 'I threaded {n} needles for Grandma. She says one more:',
    invite: 'Grandma says your eyes are young. Thread this:',
    back: 'Let me try one',
  },
  'zh-CN': {
    title: '针线活记录',
    threaded: ['穿针', '{n} 根'], first: ['一次就过', '{o} 根'], frayed: ['线头开花', '{f} 次'],
    v: '还是年轻人眼神好。',
    small: '奶奶的老花镜在她头上。',
    done: '我替奶奶穿了 {n} 根针。她说还差一根：',
    invite: '奶奶说你眼神好。来穿个针：',
    back: '我也穿一根',
  },
  es: {
    title: 'Registro de costura',
    threaded: ['Agujas enhebradas', '{n}'], first: ['A la primera', '{o}'], frayed: ['Puntas deshilachadas', '{f}'],
    v: 'Vista joven. Lo sabía.',
    small: 'Las gafas de la abuela están en su cabeza.',
    done: 'He enhebrado {n} agujas para la abuela. Dice que falta una:',
    invite: 'La abuela dice que tienes buena vista. Enhebra esta:',
    back: 'Déjame enhebrar una',
  },
  fr: {
    title: 'Relevé de couture',
    threaded: ['Aiguilles enfilées', '{n}'], first: ['Du premier coup', '{o}'], frayed: ['Bouts effilochés', '{f}'],
    v: 'Les jeunes yeux. Je le savais.',
    small: 'Les lunettes de mamie sont sur sa tête.',
    done: 'J’ai enfilé {n} aiguilles pour mamie. Elle dit qu’il en manque une :',
    invite: 'Mamie dit que vous avez de bons yeux. Enfilez celle-ci :',
    back: 'À moi d’en enfiler une',
  },
  ja: {
    title: '針仕事の記録',
    threaded: ['糸を通した針', '{n} 本'], first: ['一回で通った', '{o} 本'], frayed: ['糸先がほつれた', '{f} 回'],
    v: 'やっぱり若い人は目がいい。',
    small: 'おばあちゃんの老眼鏡は頭の上。',
    done: 'おばあちゃんの代わりに針を {n} 本通した。あと一本だって：',
    invite: 'おばあちゃんが『目がいいね』って。この針に糸を通して：',
    back: '私も一本通す',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** thread's link: ?q=<needles threaded, 0–999> */
export const threadQuery = (n: number) => `?q=${Math.max(0, Math.min(999, Math.floor(n)))}`
/** thread: the sender's needles threaded (?q=), when this visit is a recipient's; anything not ^\d{1,3}$ is ignored. */
export function threadRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('q') || '')
  return m ? Number(m[0]) : null
}

/** split: 掰筷子质检报告 / Chopstick Inspection Report. data {n pairs, p clean pairs, b beheaded pairs, s best run of clean
 *  pairs}. `v0` and `done0` when no pair came out clean (p = 0). */
const SPLIT = {
  en: {
    title: 'Chopstick Inspection Report',
    pairs: ['Pairs split', '{n}'], perfect: ['Perfect', '{p}'], beheaded: ['Beheaded', '{b}'],
    v: 'Perfect. Nobody saw.', v0: 'One fat, one thin.',
    small: 'The order came with one pair.',
    done: 'I split {p} perfect pairs out of {n}. Your turn:',
    done0: 'I split {n} pairs and not one came out even. Your turn:',
    invite: 'One pair of disposable chopsticks. See if you can split it clean:',
    back: 'Let me split one',
  },
  'zh-CN': {
    title: '掰筷子质检报告',
    pairs: ['掰了', '{n} 双'], perfect: ['完美', '{p} 双'], beheaded: ['断头', '{b} 双'],
    v: '完美。没人看见。', v0: '一根胖，一根瘦。',
    small: '外卖只送了一双。',
    done: '我掰出了 {p} 双完美的筷子，一共掰了 {n} 双。你来：',
    done0: '我掰了 {n} 双筷子，没有一双是齐的。你来：',
    invite: '一双一次性筷子。看你能不能掰齐：',
    back: '我也掰一双',
  },
  es: {
    title: 'Informe de calidad: palillos',
    pairs: ['Pares separados', '{n}'], perfect: ['Perfectos', '{p}'], beheaded: ['Descabezados', '{b}'],
    v: 'Perfecto. Nadie lo vio.', v0: 'Uno gordo, uno flaco.',
    small: 'El pedido trajo un solo par.',
    done: 'He separado {p} pares perfectos de {n}. Te toca:',
    done0: 'He separado {n} pares de palillos y ni uno salió parejo. Te toca:',
    invite: 'Un par de palillos desechables. A ver si los separas limpios:',
    back: 'Déjame separar un par',
  },
  fr: {
    title: 'Rapport d’inspection : baguettes',
    pairs: ['Paires séparées', '{n}'], perfect: ['Parfaites', '{p}'], beheaded: ['Décapitées', '{b}'],
    v: 'Parfait. Personne n’a vu.', v0: 'Une grosse, une maigre.',
    small: 'La commande n’avait qu’une paire.',
    done: 'J’ai séparé {p} paires parfaites sur {n}. À vous :',
    done0: 'J’ai séparé {n} paires de baguettes, pas une seule bien droite. À vous :',
    invite: 'Une paire de baguettes jetables. Voyons si vous la séparez net :',
    back: 'À moi d’en séparer une',
  },
  ja: {
    title: '割り箸検品報告書',
    pairs: ['割った', '{n} 膳'], perfect: ['完璧', '{p} 膳'], beheaded: ['頭が取れた', '{b} 膳'],
    v: '完璧。誰も見ていない。', v0: '片方太くて、片方細い。',
    small: '出前の箸は一膳だけ。',
    done: '割り箸を {n} 膳割って、完璧なのは {p} 膳。次はあなた：',
    done0: '割り箸を {n} 膳割って、きれいに割れたのはゼロ。次はあなた：',
    invite: '割り箸が一膳。きれいに割れるかな：',
    back: '私も一膳割る',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** split's link: ?a=<best run of clean pairs, 0–99>; the link builder sends it only when the run is at least 1 */
export const splitQuery = (s: number) => `?a=${Math.max(0, Math.min(99, Math.floor(s)))}`
/** split: the sender's best clean run (?a=), when this visit is a recipient's; anything not ^\d{1,2}$ is ignored. */
export function splitRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,2}$/.exec(new URLSearchParams(location.search).get('a') || '')
  return m ? Number(m[0]) : null
}

/** knot: 解线记录 / Untangling Record. data {n solves, m moves on the last level, p its par, x its starting crossings,
 *  lv its level 1–5, seed its seed 1–9999}; lv and seed are only for the link (same tangle), never on the card. */
const KNOT = {
  en: {
    title: 'Untangling Record',
    undone: ['Tangles undone', '{n}'], crossed: ['This one', '{x} crossings'], moves: ['Moves', '{m} (par {p})'],
    v: 'Three seconds in a pocket. Tangled again.',
    small: 'Not one song heard.',
    done: 'I undid this tangle in {m} moves. Same tangle, your turn:',
    invite: 'A tangle of earphones. Undo it:',
    back: 'Let me undo one',
  },
  'zh-CN': {
    title: '解线记录',
    undone: ['解开', '{n} 团'], crossed: ['这一团', '缠了 {x} 处'], moves: ['用了', '{m} 下（最多该 {p} 下）'],
    v: '放进口袋三秒。又缠上了。',
    small: '一首歌没听。',
    done: '这团耳机线我 {m} 下解开。同一团给你：',
    invite: '一团耳机线。解开它：',
    back: '我也解一团',
  },
  es: {
    title: 'Registro de desenredos',
    undone: ['Enredos deshechos', '{n}'], crossed: ['Este', '{x} cruces'], moves: ['Movimientos', '{m} (par {p})'],
    v: 'Tres segundos en el bolsillo. Otra vez enredado.',
    small: 'Ni una canción escuchada.',
    done: 'Deshice este enredo en {m} movimientos. El mismo enredo, te toca:',
    invite: 'Un enredo de auriculares. Deshazlo:',
    back: 'Déjame deshacer uno',
  },
  fr: {
    title: 'Relevé de démêlage',
    undone: ['Nœuds défaits', '{n}'], crossed: ['Celui-ci', '{x} croisements'], moves: ['Coups', '{m} (par {p})'],
    v: 'Trois secondes dans la poche. Encore emmêlé.',
    small: 'Pas une chanson écoutée.',
    done: 'J’ai démêlé ce nœud en {m} coups. Le même nœud, à vous :',
    invite: 'Des écouteurs emmêlés. Démêlez-les :',
    back: 'À moi d’en démêler un',
  },
  ja: {
    title: 'ほどき記録',
    undone: ['ほどいた', '{n} 回'], crossed: ['今回の絡まり', '{x} か所'], moves: ['手数', '{m} 手（目安 {p} 手）'],
    v: 'ポケットに三秒。また絡まった。',
    small: '一曲も聴いていない。',
    done: 'このイヤホンの絡まりを {m} 手でほどいた。同じ絡まりをどうぞ：',
    invite: '絡まったイヤホン。ほどいて：',
    back: '私もほどく',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** knot's link: ?z=<level 1–5>-<seed 0–9999>-<moves 0–999>, the same tangle for the recipient */
export const knotQuery = (lv: number, seed: number, m: number) =>
  `?z=${Math.max(1, Math.min(5, Math.floor(lv)))}-${Math.max(0, Math.min(9999, Math.floor(seed)))}-${Math.max(0, Math.min(999, Math.floor(m)))}`
/** knot: the sender's level, seed and moves (?z=), when this visit is a recipient's; anything not
 *  ^[1-5]-\d{1,4}-\d{1,3}$ is ignored. */
export function knotRival(): { lv: number; seed: number; m: number } | null {
  if (!landing.recipient) return null
  const m = /^([1-5])-(\d{1,4})-(\d{1,3})$/.exec(new URLSearchParams(location.search).get('z') || '')
  return m ? { lv: Number(m[1]), seed: Number(m[2]), m: Number(m[3]) } : null
}

// batch 9 (2026-12, specs /tmp/agent-tasks/toys-batch9/new-1.md, new-2.md, new-3.md section 9): kick, sneak, pack

/** kick: 课间活动记录 / Break-time Record. data {n best count in a row, f shuttlecocks on the door frame, d drops}. */
const KICK = {
  en: {
    title: 'Break-time Record',
    best: ['Most in a row', '{n}'], frame: ['On the door frame', '{f}'], drops: ['Drops', '{d}'],
    v: 'The shuttlecock is fine.',
    small: 'The break is ten minutes.',
    done: 'I kept it up for {n} kicks. Your turn:',
    invite: 'Ten minutes between classes. Keep it up:',
    back: 'Let me try',
  },
  'zh-CN': {
    title: '课间活动记录',
    best: ['最多连踢', '{n} 个'], frame: ['踢上门框', '{f} 个'], drops: ['掉地上', '{d} 次'],
    v: '毽子没问题。',
    small: '课间只有十分钟。',
    done: '我一口气踢了 {n} 个毽子。你试试：',
    invite: '课间十分钟，踢个毽子：',
    back: '我也踢',
  },
  es: {
    title: 'Registro del recreo',
    best: ['Seguidos, como máximo', '{n}'], frame: ['En el marco de la puerta', '{f}'], drops: ['Al suelo', '{d}'],
    v: 'El volante está bien.',
    small: 'El recreo dura diez minutos.',
    done: 'He dado {n} toques seguidos sin que caiga. Te toca:',
    invite: 'Diez minutos de recreo. Que no caiga:',
    back: 'Déjame probar',
  },
  fr: {
    title: 'Relevé de récré',
    best: ['Record d’affilée', '{n}'], frame: ['Sur le cadre de la porte', '{f}'], drops: ['Tombés', '{d}'],
    v: 'Le volant n’a rien.',
    small: 'La récré dure dix minutes.',
    done: 'J’ai tenu {n} coups sans le laisser tomber. À vous :',
    invite: 'Dix minutes de récré. Sans le laisser tomber :',
    back: 'À moi d’essayer',
  },
  ja: {
    title: '休み時間の記録',
    best: ['最高連続', '{n} 回'], frame: ['ドア枠の上', '{f} 個'], drops: ['落とした', '{d} 回'],
    v: '羽根は悪くない。',
    small: '休み時間は十分だけ。',
    done: '羽根を {n} 回続けてけった。やってみて：',
    invite: '十分間の休み時間。羽根を落とさないで：',
    back: '私もける',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** kick's link: ?i=<best count in a row, 0–999> */
export const kickQuery = (n: number) => `?i=${Math.max(0, Math.min(999, Math.floor(n)))}`
/** kick: the sender's best count (?i=), when this visit is a recipient's; anything not ^\d{1,3}$ is ignored. */
export function kickRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('i') || '')
  return m ? Number(m[0]) : null
}

/** sneak: 熬夜记录 / Late-night Record. data {t minutes after 23:00 reached (0–420), n chapters, c catches, e 1 on New
 *  Year's Eve}. `{time}` is HH:MM (sneakTime). Verdicts: v at dawn (t = 420), v0 before it (caught out), v_eve on New
 *  Year's Eve. Lines: done at dawn, done0 before it; New Year's Eve has no door, so it takes the invite line and the
 *  plain link (no ?zz=). */
const SNEAK = {
  en: {
    title: 'Late-night Record',
    until: ['Read until', '{time}'], chapters: ['Chapters', '{n}'], caught: ['Caught', '{c}'],
    v: 'You have not slept.', v0: 'The door stays open.', v_eve: 'Nobody checked. Fell asleep anyway.',
    small: 'Just one chapter.',
    done: 'I read under the quilt until 6 a.m. Mum never knew:',
    done0: 'I read under the quilt until {time}. Then the door opened:',
    invite: 'It is eleven. Just one chapter:',
    back: 'One chapter for me',
  },
  'zh-CN': {
    title: '熬夜记录',
    until: ['看到', '{time}'], chapters: ['看了', '{n} 章'], caught: ['被抓', '{c} 次'],
    v: '你一夜没睡。', v0: '门开着睡。', v_eve: '没人管，自己睡着了。',
    small: '就看一章。',
    done: '我在被窝里看到了早上六点，妈没发现：',
    done0: '我在被窝里看到了 {time}，然后门开了：',
    invite: '十一点了。就看一章：',
    back: '我也看一章',
  },
  es: {
    title: 'Registro de trasnoche',
    until: ['Leído hasta', '{time}'], chapters: ['Capítulos', '{n}'], caught: ['Pillado', '{c} veces'],
    v: 'No has dormido.', v0: 'La puerta se queda abierta.', v_eve: 'Nadie vigilaba. Te dormiste igual.',
    small: 'Solo un capítulo.',
    done: 'Leí bajo el edredón hasta las seis de la mañana. Mamá ni se enteró:',
    done0: 'Leí bajo el edredón hasta las {time}. Luego se abrió la puerta:',
    invite: 'Son las once. Solo un capítulo:',
    back: 'Un capítulo para mí',
  },
  fr: {
    title: 'Relevé de nuit blanche',
    until: ['Lu jusqu’à', '{time}'], chapters: ['Chapitres', '{n}'], caught: ['Pris', '{c} fois'],
    v: 'Pas dormi de la nuit.', v0: 'La porte reste ouverte.', v_eve: 'Personne n’a vérifié. Endormi quand même.',
    small: 'Juste un chapitre.',
    done: 'J’ai lu sous la couette jusqu’à 6 h. Maman n’a rien vu :',
    done0: 'J’ai lu sous la couette jusqu’à {time}. Puis la porte s’est ouverte :',
    invite: 'Il est 23 h. Juste un chapitre :',
    back: 'Un chapitre pour moi',
  },
  ja: {
    title: '夜ふかしの記録',
    until: ['読んだ時刻', '{time}'], chapters: ['読んだ章', '{n} 章'], caught: ['見つかった', '{c} 回'],
    v: '一睡もしていない。', v0: 'ドアは開けたまま寝なさい。', v_eve: '誰も見に来ない。なのに自分で寝てしまった。',
    small: 'あと一章だけ。',
    done: '布団の中で朝六時まで読んだ。母は気づかなかった：',
    done0: '布団の中で {time} まで読んだ。そこでドアが開いた：',
    invite: '十一時。あと一章だけ：',
    back: '私も一章だけ',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** sneak: 23:00 + t minutes as HH:MM, in every language (t clamped to 0–420, so 23:00 to 06:00). */
export const sneakTime = (t: number) => {
  const m = (23 * 60 + Math.max(0, Math.min(420, Math.floor(t)))) % (24 * 60)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
/** sneak's link: ?zz=<minutes after 23:00 reached, 0–420> */
export const sneakQuery = (t: number) => `?zz=${Math.max(0, Math.min(420, Math.floor(t)))}`
/** sneak: the sender's time reached (?zz=, minutes after 23:00), when this visit is a recipient's; anything not
 *  ^\d{1,3}$ or over 420 is ignored. */
export function sneakRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('zz') || '')
  return m && Number(m[0]) <= 420 ? Number(m[0]) : null
}
/** sneak: a night with something to tell (a chapter or a catch; t may be 0 after three early catches), not New Year's Eve */
const sneakTold = (p: Record<string, number> | undefined) => !!p && !p.e && (!!p.n || !!p.c) && p.t !== undefined

/** pack: 后备箱装箱单 / Boot Packing List. data {n things in the boot (2–8), m moves, h hints}. The chicken row, v, done
 *  and the ?bx= link only when n = 8 (v0 and done0 before). */
const PACK = {
  en: {
    title: 'Boot Packing List',
    packed: ['Packed', '{n} things'], moves: ['Moves', '{m}'], chicken: ['Chicken', 'alive'],
    v: 'The back seat is still empty.', v0: 'Wait. There is more.',
    small: 'Our own. You cannot buy this.',
    done: 'I got eight things into the boot in {m} moves. Mum says the back seat is empty:',
    done0: '{n} things in the boot. Mum has brought one more:',
    invite: 'Mum says it will fit. You try:',
    back: 'Let me pack',
  },
  'zh-CN': {
    title: '后备箱装箱单',
    packed: ['装下', '{n} 样'], moves: ['挪了', '{m} 步'], chicken: ['鸡', '活的'],
    v: '后座还能放。', v0: '等等，还有。',
    small: '自家的，外面买不到。',
    done: '我用 {m} 步把八样东西塞进了后备箱。妈说后座还能放：',
    done0: '后备箱装了 {n} 样。妈又拿来一样：',
    invite: '妈说塞得下。你来：',
    back: '我也装一次',
  },
  es: {
    title: 'Lista de carga del maletero',
    packed: ['Cargado', '{n} cosas'], moves: ['Movimientos', '{m}'], chicken: ['Gallina', 'viva'],
    v: 'El asiento de atrás sigue vacío.', v0: 'Espera. Hay más.',
    small: 'De casa. Esto no se compra.',
    done: 'Metí ocho cosas en el maletero en {m} movimientos. Mamá dice que el asiento de atrás está vacío:',
    done0: '{n} cosas en el maletero. Mamá trae una más:',
    invite: 'Mamá dice que cabe. Prueba tú:',
    back: 'Déjame cargar',
  },
  fr: {
    title: 'Liste de chargement du coffre',
    packed: ['Chargé', '{n} choses'], moves: ['Coups', '{m}'], chicken: ['Poule', 'vivante'],
    v: 'La banquette arrière est encore vide.', v0: 'Attends. Il y en a encore.',
    small: 'Fait maison. Ça ne s’achète pas.',
    done: 'J’ai casé huit choses dans le coffre en {m} coups. Maman dit que la banquette est vide :',
    done0: '{n} choses dans le coffre. Maman en apporte une de plus :',
    invite: 'Maman dit que ça rentre. À vous :',
    back: 'À moi de charger',
  },
  ja: {
    title: 'トランク積み込み表',
    packed: ['積んだ', '{n} 品'], moves: ['動かした', '{m} 手'], chicken: ['ニワトリ', '生きてる'],
    v: '後ろの席もまだ空いてる。', v0: '待って、まだある。',
    small: '自家製。お店では買えない。',
    done: '{m} 手で八つの荷物をトランクに詰めた。母は後ろの席もまだ空いてるって：',
    done0: 'トランクに {n} 品。母がまた一つ持ってきた：',
    invite: '母は入るって。やってみて：',
    back: '私も積む',
  },
} satisfies Record<Locale, Record<string, string | string[]>>

/** pack's link: ?bx=<moves for all eight, 0–999>; the link builder sends it only when n = 8 */
export const packQuery = (m: number) => `?bx=${Math.max(0, Math.min(999, Math.floor(m)))}`
/** pack: the sender's moves for all eight (?bx=), when this visit is a recipient's; anything not ^\d{1,3}$ is ignored. */
export function packRival(): number | null {
  if (!landing.recipient) return null
  const m = /^\d{1,3}$/.exec(new URLSearchParams(location.search).get('bx') || '')
  return m ? Number(m[0]) : null
}

// ---------- looks (the toy's own surface and paper) ----------

const DARK: Look = { surface: ['#1b1b22', '#0c0c12'], grain: 'rgba(255,255,255,0.025)', paper: '#F7F4EC', ink: '#22201C', faint: 'rgba(34,32,28,0.5)', accent: '#22201C', accent2: 'rgba(34,32,28,0.35)' }
const LOOKS: Partial<Record<ToyId, Look>> = {
  knock: { surface: ['#2a1a10', '#120b06'], grain: 'rgba(255,214,160,0.035)', paper: '#FBF3E2', ink: '#3A1A0C', faint: 'rgba(58,26,12,0.5)', accent: '#9E1B1B', accent2: '#C9A24A' },
  charge: { surface: ['#0d2a3a', '#05121b'], grain: 'rgba(160,220,255,0.03)', paper: '#F4F7F8', ink: '#1D2A30', faint: 'rgba(29,42,48,0.5)', accent: '#C0392B', accent2: 'rgba(29,42,48,0.3)' },
  void: DARK,
  smash: { ...DARK, accent: '#B3261E' },
  pop: { surface: ['#C9A77A', '#A8835A'], grain: 'rgba(90,60,30,0.08)', paper: '#FFFDF7', ink: '#1E1E1E', faint: 'rgba(30,30,30,0.5)', accent: '#1E1E1E', accent2: 'rgba(30,30,30,0.3)' },
  purr: { surface: ['#E4CFB6', '#D6BD9F'], grain: 'rgba(120,84,56,0.08)', paper: '#FFFCF5', ink: '#3B2E24', faint: 'rgba(59,46,36,0.5)', accent: '#3B2E24', accent2: 'rgba(59,46,36,0.3)' },
  squish: { surface: ['#FBE1E6', '#F1CDD4'], grain: 'rgba(160,90,100,0.06)', paper: '#FFFBF3', ink: '#5A3B2A', faint: 'rgba(90,59,42,0.5)', accent: '#6B4A2E', accent2: 'rgba(107,74,46,0.3)' },
  scratch: { surface: ['#1d4a38', '#0f2a20'], grain: 'rgba(255,255,255,0.03)', paper: '#FFF8E7', ink: '#2A2418', faint: 'rgba(42,36,24,0.5)', accent: '#8A6A12', accent2: 'rgba(138,106,18,0.4)' },
  twirl: { surface: ['#EFE6DA', '#E2D5C3'], grain: 'rgba(110,80,50,0.05)', paper: '#FFFDF9', ink: '#3A2F2A', faint: 'rgba(58,47,42,0.5)', accent: '#D9728A', accent2: 'rgba(217,114,138,0.35)' },
  yoink: { surface: ['#E9DCC8', '#D9C6AA'], grain: 'rgba(90,60,30,0.05)', paper: '#FFFDF7', ink: '#3A1E14', faint: 'rgba(58,30,20,0.5)', accent: '#B3261E', accent2: 'rgba(179,38,30,0.35)' },
  silk: { surface: ['#F3EADB', '#E6D8C2'], grain: 'rgba(120,95,60,0.05)', paper: '#FFFDF8', ink: '#3B3A32', faint: 'rgba(59,58,50,0.5)', accent: '#7A9A6E', accent2: 'rgba(122,154,110,0.35)' },
  peel: { surface: ['#ECE7DF', '#DCD5CA'], grain: 'rgba(80,70,60,0.05)', paper: '#FFFFFF', ink: '#26302A', faint: 'rgba(38,48,42,0.5)', accent: '#2E7D32', accent2: 'rgba(46,125,50,0.35)' },
  stamp: { surface: ['#4A2F1E', '#2A1A10'], grain: 'rgba(255,226,170,0.035)', paper: '#FBFAF5', ink: '#2B2A28', faint: 'rgba(43,42,40,0.5)', accent: '#C8281E', accent2: 'rgba(39,64,139,0.4)' },
  zip: { surface: ['#D8432F', '#9E2A1E'], grain: 'rgba(255,255,255,0.04)', paper: '#FFFDF6', ink: '#3A1E14', faint: 'rgba(58,30,20,0.5)', accent: '#B5351F', accent2: 'rgba(181,53,31,0.35)' },
  pour: { surface: ['#2A1D14', '#14110E'], grain: 'rgba(255,214,150,0.035)', paper: '#FFF8E7', ink: '#3A2618', faint: 'rgba(58,38,24,0.5)', accent: '#C8281E', accent2: '#F5B92E' },
  boom: { surface: ['#2A2F3D', '#1B2233'], grain: 'rgba(255,255,255,0.04)', paper: '#FFFDF8', ink: '#1E1A18', faint: 'rgba(30,26,24,0.5)', accent: '#C8201C', accent2: 'rgba(200,32,28,0.35)' },
  chop: { surface: ['#E4C28E', '#C99B5E'], grain: 'rgba(80,50,20,0.06)', paper: '#FFFDF6', ink: '#2E2418', faint: 'rgba(46,36,24,0.5)', accent: '#2F6B2B', accent2: 'rgba(47,107,43,0.35)' },
  scoop: { surface: ['#E3D3A6', '#CDBA86'], grain: 'rgba(90,70,20,0.06)', paper: '#FFFDF7', ink: '#3A1418', faint: 'rgba(58,20,24,0.5)', accent: '#D21F36', accent2: 'rgba(31,91,46,0.4)' },
  skip: { surface: ['#2B3A67', '#141B34'], grain: 'rgba(255,255,255,0.03)', paper: '#F7F4EC', ink: '#1B2233', faint: 'rgba(27,34,51,0.5)', accent: '#D9772B', accent2: 'rgba(217,119,43,0.35)' },
  roll: { surface: ['#D6AC6E', '#B98A4C'], grain: 'rgba(255,255,255,0.07)', paper: '#FFFDF6', ink: '#3A2A18', faint: 'rgba(58,42,24,0.5)', accent: '#B3261E', accent2: 'rgba(58,42,24,0.3)' },
  pan: { surface: ['#8E9092', '#6E7073'], grain: 'rgba(255,255,255,0.05)', paper: '#FBF3E2', ink: '#3A1A0C', faint: 'rgba(58,26,12,0.5)', accent: '#8E3A1E', accent2: '#C9A24A' },
  snip: { surface: ['#C8161D', '#8E0F14'], grain: 'rgba(255,255,255,0.05)', paper: '#FFFDF6', ink: '#3A1410', faint: 'rgba(58,20,16,0.5)', accent: '#C8161D', accent2: 'rgba(201,162,74,0.5)' },
  clack: { surface: ['#2F3840', '#1B2127'], grain: 'rgba(255,255,255,0.03)', paper: '#FFF9D6', ink: '#22262B', faint: 'rgba(34,38,43,0.5)', accent: '#D9372B', accent2: 'rgba(34,38,43,0.3)' },
  stack: { surface: ['#3C4A60', '#232C3B'], grain: 'rgba(255,255,255,0.03)', paper: '#FBF6EA', ink: '#2B1C10', faint: 'rgba(43,28,16,0.5)', accent: '#E07A12', accent2: 'rgba(43,28,16,0.3)' },
  sweep: { surface: ['#8E9A8C', '#6F7A6E'], grain: 'rgba(255,255,255,0.04)', paper: '#FBF6EA', ink: '#2B2A28', faint: 'rgba(43,42,40,0.5)', accent: '#B3261E', accent2: 'rgba(43,42,40,0.3)' },
  blow: { surface: ['#2A2830', '#131218'], grain: 'rgba(255,255,255,0.03)', paper: '#F1EAD6', ink: '#2B2620', faint: 'rgba(43,38,32,0.5)', accent: '#8E1F24', accent2: '#C9A24A' },
  fan: { surface: ['#3A4038', '#262B25'], grain: 'rgba(255,255,255,0.03)', paper: '#F3EAD6', ink: '#1E1A16', faint: 'rgba(30,26,22,0.5)', accent: '#B5281C', accent2: 'rgba(30,26,22,0.3)' },
  hop: { surface: ['#C49A5A', '#8F6A3A'], grain: 'rgba(60,40,10,0.05)', paper: '#FBF7EA', ink: '#23324F', faint: 'rgba(35,50,79,0.5)', accent: '#C0392B', accent2: 'rgba(35,50,79,0.3)' },
  fog: { surface: ['#1B2740', '#0E1420'], grain: 'rgba(255,255,255,0.03)', paper: '#E9EEF2', ink: '#1A2230', faint: 'rgba(26,34,48,0.5)', accent: '#C8452E', accent2: 'rgba(26,34,48,0.3)' },
  thread: { surface: ['#4A3526', '#2E2018'], grain: 'rgba(255,255,255,0.03)', paper: '#FFF8EA', ink: '#3A2A1C', faint: 'rgba(58,42,28,0.5)', accent: '#A3221B', accent2: 'rgba(58,42,28,0.3)' },
  split: { surface: ['#D8D9D6', '#C2C4C0'], grain: 'rgba(0,0,0,0.03)', paper: '#FFFFFF', ink: '#22262B', faint: 'rgba(34,38,43,0.5)', accent: '#B5281C', accent2: 'rgba(34,38,43,0.3)' },
  knot: { surface: ['#8C939A', '#6E757C'], grain: 'rgba(255,255,255,0.04)', paper: '#F7F7F4', ink: '#22262B', faint: 'rgba(34,38,43,0.5)', accent: '#F08A24', accent2: 'rgba(34,38,43,0.3)' },
  kick: { surface: ['#E9E3D2', '#5F8E6A'], grain: 'rgba(0,0,0,0.03)', paper: '#FBF8EE', ink: '#2B2A28', faint: 'rgba(43,42,40,0.5)', accent: '#D2307A', accent2: 'rgba(43,42,40,0.3)' },
  sneak: { surface: ['#141A28', '#0D111B'], grain: 'rgba(255,255,255,0.02)', paper: '#FFF8EA', ink: '#3A2A1C', faint: 'rgba(58,42,28,0.5)', accent: '#A3221B', accent2: 'rgba(58,42,28,0.3)' },
  pack: { surface: ['#DAD7CE', '#A39C8E'], grain: 'rgba(0,0,0,0.03)', paper: '#FFF8EA', ink: '#3A2A1C', faint: 'rgba(58,42,28,0.5)', accent: '#A3221B', accent2: 'rgba(58,42,28,0.3)' },
}
const look = (toy: ToyId) => LOOKS[toy] ?? LOOKS.purr!

// ---------- the link and the author ----------


/** base64url of the UTF-8 text: scratch's prize travels as `g` so the address does not spoil it */
export const b64u = (s: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

/** The five toys with something to send have a /g/ page: same app, a link preview that says so. */
const GIFT_PAGE: ToyId[] = ['knock', 'smash', 'scratch', 'squish', 'purr']

export function shareUrl(toy: ToyId, method?: Method): string {
  let q = ''
  if (toy === 'scratch' && stats.words?.length) q = `?g=${b64u(stats.words.join(','))}`
  // fan (its leaf words) and fog (the words on the glass) carry theirs here too; without words, the plain link
  else if ((toy === 'smash' || toy === 'knock' || toy === 'stamp' || toy === 'clack' || toy === 'stack' || toy === 'fan' || toy === 'fog') && stats.words?.length) q = `?w=${encodeWords(stats.words)}`
  else if (toy === 'purr') q = catQuery(stats.name || '', stats.coat || '')
  // blow: the lender's typed name (stats.name), as purr and squish carry theirs; the plain link without one
  else if (toy === 'blow') q = blowQuery(stats.name || '')
  else if (toy === 'squish') q = bunQuery(stats.name || '', stats.skin || '')
  // pop and void carry the sender's time as a challenge; a peel link starts on the object left for the recipient
  else if ((toy === 'pop' || toy === 'void') && store.done && store.peak?.data.s) q = `?t=${store.peak.data.s}`
  else if (toy === 'peel') q = `?obj=${peelLeft()}`
  // twirl carries the sender's turns as a challenge, and the skirt
  else if (toy === 'twirl' && store.done && (store.peak?.data.t ?? 0) >= 5) q = `?k=${Math.min(999, store.peak!.data.t)}&f=${store.peak!.data.f ?? 0}`
  // yoink: the table and the sender's breakage, two digits
  else if (toy === 'yoink' && store.done && store.peak?.data.set) q = `?b=${store.peak.data.set}${Math.min(9, store.peak.data.k ?? 0)}`
  // silk: the sender's view, so the recipient's first open plays it
  else if (toy === 'silk' && store.done && (store.peak?.data.view ?? 0) > 0) q = `?v=${store.peak!.data.view}`
  // chop: the vegetable and the sender's slices, as a challenge; scoop: whether the middle was left
  else if (toy === 'chop' && store.done && store.peak?.data.veg && store.peak.data.n) q = chopQuery(store.peak.data.veg, store.peak.data.n)
  else if (toy === 'scoop' && store.done && store.peak && store.peak.data.m !== undefined) q = scoopQuery(store.peak.data.m)
  // skip: the label and the sender's skips as ?j= (a custom label also rides as ?w=, with &j=); before a peak, the
  // player's own labels as ?w= alone. skip is not in the shared ?w= branch above, so it never takes that one.
  else if (toy === 'skip' && store.done && store.peak?.data.n) q = skipQuery(store.peak.data.s ?? 0, store.peak.data.n, store.peak.data.s ? undefined : stats.last)
  else if (toy === 'skip' && stats.words?.length) q = `?w=${encodeWords(stats.words)}`
  // roll: the wrapper's outline and roundness (stats.last, 18 characters); pan: the sender's whole days
  else if (toy === 'roll' && store.done && stats.last) q = rollQuery(stats.last)
  else if (toy === 'pan' && store.done && store.peak?.data.d) q = panQuery(store.peak.data.d)
  // snip: the cut code (stats.last, at most 173 characters)
  else if (toy === 'snip' && store.done && stats.last) q = snipQuery(stats.last)
  // clack: its names ride the shared ?w= branch above; the sender's hits follow as &h= (or ?h= alone)
  // sweep: the sender's pieces under the sofa
  else if (toy === 'sweep' && store.done && store.peak?.data.u) q = sweepQuery(store.peak.data.u)
  // hop: the sender's times over the line (none: the plain link)
  else if (toy === 'hop' && store.done && store.peak?.data.l) q = hopQuery(store.peak.data.l)
  // thread: needles threaded; split: the best clean run, only from 1 (else the plain link); knot: the level, seed and
  // moves of the last solve, so the recipient gets the same tangle
  else if (toy === 'thread' && store.done && store.peak?.data.n) q = threadQuery(store.peak.data.n)
  else if (toy === 'split' && store.done && (store.peak?.data.s ?? 0) >= 1) q = splitQuery(store.peak!.data.s)
  else if (toy === 'knot' && store.done && store.peak?.data.lv && store.peak.data.seed !== undefined && store.peak.data.m) q = knotQuery(store.peak.data.lv, store.peak.data.seed, store.peak.data.m)
  // kick: the best count in a row; sneak: the time reached (t may be 0; not on New Year's Eve, sneakTold); pack: the
  // moves, only once all eight are in
  else if (toy === 'kick' && store.done && store.peak?.data.n) q = kickQuery(store.peak.data.n)
  else if (toy === 'sneak' && store.done && sneakTold(store.peak?.data)) q = sneakQuery(store.peak!.data.t)
  else if (toy === 'pack' && store.done && store.peak?.data.n === 8 && store.peak.data.m !== undefined) q = packQuery(store.peak.data.m)
  if (toy === 'clack' && store.done && store.peak?.data.h) q += `${q ? '&' : '?'}${clackQuery(store.peak.data.h)}`
  // stack: its labels ride the shared ?w= branch above; the sender's best height follows as &e= (or ?e= alone)
  if (toy === 'stack' && store.done && store.peak?.data.n) q += `${q ? '&' : '?'}${stackQuery(store.peak.data.n)}`
  const base = `https://${toyHost(toy)}/${q && GIFT_PAGE.includes(toy) ? 'g/' : ''}`
  if (method) q += `${q ? '&' : '?'}r=${method}${hopOut()}`
  return base + q
}


/** The words / name in the address bar were written on this device (so they may go on a card). */
export function authored(): boolean {
  try {
    const c = canon(location.search)
    return !!c && c === (localStorage.getItem(MINE) || '')
  } catch {
    return false
  }
}


// ---------- share text: done form once the peak was reached in this visit, invite form otherwise ----------

const strip = (s: string) => s.replace(/^\p{Extended_Pictographic}️?\s*/u, '')
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))

export function shareText(toy: ToyId): string {
  const n = stats.n ?? 0
  const k = stats.k ?? 0
  const mine = authored()
  const words = stats.words?.length ? stats.words.join(', ') : ''
  switch (toy) {
    case 'knock': {
      const K = KNOCK[locale]
      const p = store.peak?.data
      if (!store.done || !p) return K.invite
      return fill(p.sticks === 1 ? K.done1 : K.done, { s: p.sticks, n: p.today })
    }
    case 'smash': {
      const T = SMASH[locale]
      if (mine && words) return fill(store.done ? T.done : T.invite, { w: words })
      return store.done && n ? fill(T.done0, { n }) : tx('share_smash')
    }
    case 'scratch': {
      const T = SCRATCH[locale]
      const g = store.peak?.data.gift
      if (mine && words) return T.done_gift
      if (store.done && g && stats.words?.[g - 1]) return fill(T.done_claim, { w: stats.words[g - 1] })
      return n && k ? fill(T.done_win, { n, k }) : n ? tx('share_scratch_stat', { n, k }) : tx('share_scratch')
    }
    case 'stamp':
      return mine && words ? tx('share_stamp_words') : n ? tx('share_stamp_stat', { n, k }) : tx('share_stamp')
    case 'purr': {
      const T = PURR[locale]
      const p = store.peak?.data
      if (store.done && p) return fill(stats.name ? T.done : T.done0, { name: stats.name || '', r: (p.rating_x10 ?? 0) / 10, t: p.traps ?? 0 })
      return mine && stats.name ? tx('share_purr_name', { name: stats.name }) : T.invite
    }
    case 'squish': {
      const T = SQUISH[locale]
      if (store.done && n) return fill(stats.name ? T.done : T.done0, { name: stats.name || '', n })
      return mine && stats.name ? fill(T.invite, { name: stats.name }) : tx('share_squish')
    }
    case 'charge': {
      const T = CHARGE[locale]
      return store.done && n ? fill(n === 1 ? T.done1 : T.done, { n }) : T.invite
    }
    case 'pop': {
      const T = POP[locale]
      const p = store.peak?.data
      return store.done && p?.s ? fill(p.dud ? T.done_dud : T.done, { s: p.s }) : T.invite
    }
    case 'void': {
      const T = VOID[locale]
      const p = store.peak?.data
      return store.done && p?.s ? fill(p.back === 1 ? T.done_sock : T.done, { s: p.s }) : T.invite
    }
    case 'peel': {
      const T = PEEL[locale]
      return store.done && n ? fill(n === 1 ? T.done1 : T.done, { n, obj: tx(`peel_name_${peelLeft()}`) }) : T.invite
    }
    case 'twirl': {
      const T = TWIRL[locale]
      const p = store.peak?.data
      return store.done && p?.t ? fill(T.done, { t: p.t }) : T.invite
    }
    case 'yoink': {
      const T = YOINK[locale]
      const p = store.peak?.data
      if (!store.done || !p?.m) return T.invite
      return fill(p.k ? T.donek : T.done0, { m: p.m, k: p.k })
    }
    case 'silk': {
      const T = SILK[locale]
      const p = store.peak?.data
      return store.done && p ? fill(T.done, { m: Math.max(1, Math.floor((p.sec ?? 0) / 60)) }) : T.invite
    }
    case 'pour':
      return !n ? tx('share_pour') : stats.last === 'golden' ? tx('share_pour_golden', { n }) : tx('share_pour_stat', { n, k })
    case 'boom': {
      const T = BOOM[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(T.done, { n: p.n }) : T.invite
    }
    case 'chop': {
      const T = CHOP[locale]
      const p = store.peak?.data
      if (!store.done || !p?.n) return T.invite
      return fill(T.done, { veg: T.veg[(p.veg ?? 1) - 1] ?? T.veg[0], n: p.n, mean: ((p.mean ?? 0) / 10).toFixed(1), verdict: chopVerdict(p) })
    }
    case 'scoop': {
      const T = SCOOP[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(p.m ? T.done1 : T.done0, { n: p.n }) : T.invite
    }
    case 'skip': {
      const T = SKIP[locale]
      const p = store.peak?.data
      return store.done && p?.n && stats.last ? fill(T.done, { label: stats.last, n: p.n }) : T.invite
    }
    case 'roll': {
      const T = ROLL[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(T.done, { r: p.r ?? 0, verdict: rollVerdict(p) }) : T.invite
    }
    case 'pan': {
      const T = PAN[locale]
      const p = store.peak?.data
      return store.done && p?.d ? fill(T.done, { age: panAge(p.d), finish: T.lc[panStage(p)] }) : T.invite
    }
    case 'snip': {
      const T = SNIP[locale]
      const p = store.peak?.data
      return store.done && p?.c ? fill(T.done, { c: p.c, h: p.h ?? 0 }) : T.invite
    }
    case 'clack': {
      const T = CLACK[locale]
      const p = store.peak?.data
      return store.done && p?.h ? fill(T.done, { a: clackEnds(p).a, h: p.h }) : T.invite
    }
    case 'stack': {
      const T = STACK[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(T.done, { n: p.n }) : T.invite
    }
    case 'sweep': {
      const T = SWEEP[locale]
      const p = store.peak?.data
      // nothing under the sofa: its own line (not "another 0 are under the sofa")
      return store.done && (p?.p || p?.u) ? fill(p.u ? T.done : T.done0, { p: p.p ?? 0, u: p.u ?? 0 }) : T.invite
    }
    case 'blow': {
      const T = BLOW[locale]
      const p = store.peak?.data
      return store.done && p?.c ? fill(T.done, { b: p.b ?? 0, c: p.c }) : T.invite
    }
    case 'fan': {
      const T = FAN[locale]
      const p = store.peak?.data
      return store.done && p?.c ? fill(T.done, { c: p.c }) : T.invite
    }
    case 'hop': {
      const T = HOP[locale]
      const p = store.peak?.data
      // a peak with nothing over the line yet (a first stop on it, a flip) keeps the invite, not "0 times"
      return store.done && p?.l ? fill(T.done, { l: p.l }) : T.invite
    }
    case 'fog': {
      const T = FOG[locale]
      const p = store.peak?.data
      // words or not: the same test as the ?w= link
      return store.done && (p?.s || p?.h) ? (stats.words?.length ? T.done : T.done0) : T.invite
    }
    case 'thread': {
      const T = THREAD[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(T.done, { n: p.n }) : T.invite
    }
    case 'split': {
      const T = SPLIT[locale]
      const p = store.peak?.data
      // no clean pair yet: its own line (not "0 perfect pairs")
      return store.done && p?.n ? fill(p.p ? T.done : T.done0, { n: p.n, p: p.p ?? 0 }) : T.invite
    }
    case 'knot': {
      const T = KNOT[locale]
      const p = store.peak?.data
      // the same test as the ?z= link, so the line never promises a tangle the link does not carry
      return store.done && p?.lv && p.seed !== undefined && p.m ? fill(T.done, { m: p.m }) : T.invite
    }
    case 'kick': {
      const T = KICK[locale]
      const p = store.peak?.data
      return store.done && p?.n ? fill(T.done, { n: p.n }) : T.invite
    }
    case 'sneak': {
      const T = SNEAK[locale]
      const p = store.peak?.data
      // the same test as the ?zz= link: dawn, or the time the door opened; New Year's Eve keeps the invite
      return store.done && sneakTold(p) ? fill(p!.t >= 420 ? T.done : T.done0, { time: sneakTime(p!.t) }) : T.invite
    }
    case 'pack': {
      const T = PACK[locale]
      const p = store.peak?.data
      // all eight: the moves (the same test as the ?bx= link); fewer: how many, and Mum brings one more
      return store.done && p?.n ? (p.n === 8 && p.m !== undefined ? fill(T.done, { m: p.m }) : fill(T.done0, { n: p.n })) : T.invite
    }
    default:
      return (n && tx(`share_${toy}_stat`, { n })) || tx(`share_${toy}`)
  }
}

/** The label on the sheet's primary button: a recipient answers back (scratch: claims the prize). */
export function primaryLabel(toy: ToyId) {
  if (!landing.recipient) return S.primary
  if (toy === 'scratch' && store.peak?.data.gift) return SCRATCH[locale].primary
  if ((toy === 'pop' || toy === 'void') && store.done && store.peak?.data.s) return TIME_BACK[locale]
  if (toy === 'twirl' && store.done && (store.peak?.data.t ?? 0) >= 5) return TWIRL[locale].back
  if (toy === 'yoink' && store.done && yoinkRival()) return YOINK[locale].back
  if (toy === 'chop' && store.done && chopRival()) return CHOP[locale].back
  if (toy === 'scoop' && store.done && scoopGift() !== null) return SCOOP[locale].back
  if (toy === 'skip' && store.done && skipRival()) return SKIP[locale].back
  if (toy === 'roll' && store.done && rollGift()) return ROLL[locale].back
  if (toy === 'pan' && store.done && panRival() !== null) return PAN[locale].back
  if (toy === 'snip' && store.done && snipGift()) return SNIP[locale].back
  if (toy === 'clack' && store.done && (clackRival() !== null || landing.kind === 'words')) return CLACK[locale].back
  if (toy === 'stack' && store.done && (stackRival() !== null || landing.kind === 'words')) return STACK[locale].back
  if (toy === 'sweep' && store.done && sweepRival() !== null) return SWEEP[locale].back
  if (toy === 'blow' && store.done && blowLender()) return BLOW[locale].back
  if (toy === 'fan' && store.done && landing.kind === 'words') return FAN[locale].back
  if (toy === 'hop' && store.done && hopRival() !== null) return HOP[locale].back
  if (toy === 'fog' && store.done && landing.kind === 'words') return FOG[locale].back
  if (toy === 'thread' && store.done && threadRival() !== null) return THREAD[locale].back
  if (toy === 'split' && store.done && splitRival() !== null) return SPLIT[locale].back
  if (toy === 'knot' && store.done && knotRival()) return KNOT[locale].back
  if (toy === 'kick' && store.done && kickRival() !== null) return KICK[locale].back
  if (toy === 'sneak' && store.done && sneakRival() !== null) return SNEAK[locale].back
  if (toy === 'pack' && store.done && packRival() !== null) return PACK[locale].back
  return toy === 'purr' ? PURR[locale].reply : S.reply
}

/** A recipient's answer: their own words / name, typed into the toy's box (live.reply). Empty when there is none. */
export function replyLabel(toy: ToyId): string {
  if (!landing.recipient || !live.reply || authored()) return ''
  const T = { knock: KNOCK, smash: SMASH, squish: SQUISH, scratch: SCRATCH } as Partial<Record<ToyId, Record<Locale, { reply: string }>>>
  return T[toy]?.[locale].reply ?? S.reply
}
/** On scratch the answer comes second (claiming the prize comes first); elsewhere it is the main button. */
export const replyFirst = (toy: ToyId) => toy !== 'scratch'

/** Numbers that ride along on share_done (never user text). */
export const shareExtra = (toy: ToyId): Record<string, number> =>
  toy === 'knock' && stats.n
    ? { total: stats.n }
    : toy === 'squish' && stats.n
      ? { squeezes: stats.n }
      : toy === 'scratch'
        ? { cards: stats.n ?? 0, wins: stats.k ?? 0 }
        : toy === 'peel' && stats.n
          ? { peels: stats.n, kinds: store.peak?.data.d ?? 0 }
          : toy === 'pour'
            ? { total: stats.n ?? 0, golden: stats.k ?? 0 }
            : toy === 'stamp'
              ? { total: stats.n ?? 0, denied: stats.k ?? 0 }
              : toy === 'zip' && stats.n
                ? { total: stats.n }
                : toy === 'twirl' && store.peak
                  ? { turns: store.peak.data.t ?? 0, peak: store.peak.data.p ?? 0, f: store.peak.data.f ?? 0 }
                : toy === 'yoink'
                  ? { pulls: stats.n ?? 0, perfects: stats.k ?? 0, set: store.peak?.data.set ?? 0 }
                : toy === 'silk' && store.peak
                  ? { sec: store.peak.data.sec ?? 0, opens: store.peak.data.opens ?? 0 }
                : toy === 'purr' && store.peak
                  ? { traps: store.peak.data.traps ?? 0, rating_x10: store.peak.data.rating_x10 ?? 0 }
                  : {}

// ---------- the documents ----------

function knockDoc(p: Record<string, number> | null): Doc {
  const K = KNOCK[locale]
  const today = p?.today ?? 0
  const sticks = p?.sticks ?? 0
  const rows: [string, string][] = []
  if (today) rows.push([K.today[0], fill(K.today[1], { n: today })])
  if (sticks) rows.push(sticks === 1 ? [K.sticks1[0], K.sticks1[1]] : [K.sticks[0], fill(K.sticks[1], { s: sticks })])
  // the itemised line shows words only when they were typed on this device, never a sender's words
  const w = stats.words?.length && authored() ? stats.words.slice(0, 2).join('、') : ''
  if (w && p?.wordKnocks) rows.push([K.words[0], fill(K.words[1], { w: w.length > 14 ? w.slice(0, 13) + '…' : w, n: p.wordKnocks })])
  if (p?.auto) rows.push([K.auto[0], fill(K.auto[1], { m: p.auto })])
  if (p?.fast) rows.push([K.fast[0], fill(K.fast[1], { k: p.fast })])
  const verdict = !today ? K.v0 : today < 108 ? K.v1 : today < 324 ? K.v2 : today < 1080 ? K.v3 : K.v4
  return { look: look('knock'), title: K.title, seal: K.seal, rows: rows.slice(0, 4), focus: 0.5, verdict, small: K.small, call: S.call, host: 'knock.integ.life' }
}

const quote = (w: string) => (w.length > 14 ? w.slice(0, 13) + '…' : w)

/** smash: the word on the card only when it was typed on this device (a recipient's card leaves it out). */
function smashDoc(p: Record<string, number> | null): Doc {
  const T = SMASH[locale]
  const n = p?.panes ?? stats.n ?? 0
  const rows: [string, string][] = []
  const w = stats.words?.length && authored() ? stats.words[0] : ''
  if (w) rows.push([T.cause[0], fill(T.cause[1], { w: quote(w) })])
  if (n) rows.push(n === 1 ? [T.damage1[0], T.damage1[1]] : [T.damage[0], fill(T.damage[1], { n })])
  rows.push([T.fault[0], T.fault[1]])
  return { look: look('smash'), title: T.title, rows, focus: 0.5, verdict: T.verdict, small: T.small, call: S.call, host: 'smash.integ.life' }
}

function squishDoc(p: Record<string, number> | null): Doc {
  const T = SQUISH[locale]
  const v = { name: quote(stats.name || ''), n: p?.n ?? stats.n ?? 0, k: p?.k ?? stats.k ?? 0 }
  return { look: look('squish'), title: T.title, rows: [], body: fill(stats.name ? T.body : T.body0, v), focus: 0.55, verdict: T.verdict, small: T.small, call: S.call, host: 'squish.integ.life' }
}

/** scratch: the sender's unscratched gift ticket, the recipient's 兑奖凭证, or an ordinary 中奖凭证. */
function scratchDoc(p: Record<string, number> | null): Doc | null {
  const T = SCRATCH[locale]
  const base = { look: look('scratch'), focus: 0.5, contain: true, call: S.call, host: 'scratch.integ.life' }
  if (stats.words?.length && authored()) return { ...base, call: T.call_gift, title: T.gift, rows: [], snap: live.ticket?.() ?? null, verdict: T.gift_v, small: T.small }
  const g = p?.gift && stats.words?.[p.gift - 1]
  // gl: which of the claim lines (2 to 4 are the toy's own text, loaded with its prize pool)
  if (g) return { ...base, title: T.claim, rows: [[T.prize, quotes().join(quote(g))], [T.how, tx(`scratch_how_gift_${p.gl}`) || T.how_gift]], verdict: T.claim_v, small: T.small }
  // the prize pool (text and claim lines from the toy's own strings); v the timed line, r 2 rare, 3 jackpot
  const id = p?.prize ? PRIZES[p.prize - 1] : undefined
  if (!id || !p) return null
  const v = p.v ? '_alt' : ''
  const prize = tx(`scratch_prize_${id}${v}`) || tx(`scratch_prize_${id}`)
  const how = tx(`scratch_how_${id}${v}`) || (T as Record<string, string>)[`how_${id}`] || tx(`scratch_how_${id}`)
  const verdict = (p.r === 3 && tx('scratch_win_v_jackpot')) || (p.r === 2 && tx('scratch_win_v_rare')) || T.win_v
  const small = (p.r === 3 && tx('scratch_win_small_jackpot')) || T.win_small
  // the built-in line is the toy's own (at most 52 characters, it fits the row): not shortened like a friend's words
  const rows: [string, string][] = [[T.prize, prize]]
  if (how) rows.push([T.how, how])
  return { ...base, title: T.win, rows, verdict, small }
}


/**
 * A challenge link's time (pop, void: `t`, seconds), rounded to 0.1; 0 when absent, not a recipient, or not a
 * sane number. pop's and void's App.tsx read it the same way for the tag (kept there, out of every main bundle).
 */
export function rivalTime(): number {
  if (!landing.recipient) return 0
  const v = Number(new URLSearchParams(location.search).get('t'))
  return v > 0 && v < 3600 ? Math.round(v * 10) / 10 : 0
}

function chargeDoc(p: Record<string, number> | null): Doc {
  const T = CHARGE[locale]
  const n = p?.n ?? stats.n ?? 0
  const rows: [string, string][] = [[T.who[0], T.who[1]]]
  if (n) rows.push(n === 1 ? [T.blew1[0], T.blew1[1]] : [T.blew[0], fill(T.blew[1], { n })])
  if (p?.p) rows.push([T.pfft[0], fill(T.pfft[1], { p: p.p })])
  return { look: look('charge'), title: T.title, rows, focus: 0.45, verdict: T.verdict, small: T.small, call: S.call, host: 'charge.integ.life' }
}

function popDoc(p: Record<string, number> | null): Doc {
  const T = POP[locale]
  const rows: [string, string][] = [[T.contents[0], T.contents[1]]]
  if (p?.cells) rows.push([T.qty[0], fill(T.qty[1], { n: p.cells })])
  if (p?.s) rows.push([T.time[0], fill(T.time[1], { s: p.s })])
  const r = rivalTime()
  if (r) rows.push([T.rival[0], fill(T.rival[1], { s: r })])
  if (p?.dud) rows.push([T.note[0], T.note[1]])
  // four rows at most: with a rival and a dud, the contents (air) gives way
  return { look: look('pop'), title: T.title, rows: rows.length > 4 ? rows.slice(1) : rows, focus: p?.fy ?? 0.5, verdict: T.verdict, small: T.small, call: S.call, host: 'pop.integ.life' }
}

function voidDoc(p: Record<string, number> | null): Doc {
  const T = VOID[locale]
  const rows: [string, string][] = []
  if (p?.s) rows.push([T.time[0], fill(T.time[1], { s: p.s })])
  const ate = VOID_ATE.map((k) => [k, p?.[k] ?? 0] as const)
    .filter(([, c]) => c > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
  const sep = locale === 'zh-CN' || locale === 'ja' ? '、' : ', '
  if (ate.length) rows.push([T.ate, ate.map(([k, c]) => `${T[k]} ×${c}`).join(sep)])
  const back = p?.back ? VOID_BACK[p.back - 1] : undefined
  if (back) rows.push([T.back[0], fill(T.back[1], { item: T[`r_${back}`] })])
  const r = rivalTime()
  if (r) rows.push([POP[locale].rival[0], fill(POP[locale].rival[1], { s: r })])
  const verdict = back === 'sock' ? T.v_sock : back ? T.v_back : T.v_none
  return { look: look('void'), title: T.title, rows, focus: 0.5, verdict, small: T.small, call: S.call, host: 'void.integ.life' }
}

/** A twirl challenge link's turns (`k`, 5 to 999); 0 when absent, not a recipient, or out of range. */
export function rivalTurns(): number {
  if (!landing.recipient) return 0
  const v = Number(new URLSearchParams(location.search).get('k'))
  return Number.isInteger(v) && v >= 5 && v <= 999 ? v : 0
}

function twirlDoc(p: Record<string, number> | null): Doc {
  const T = TWIRL[locale]
  const f = TWIRL_FABRICS[p?.f ?? 0] ?? 'chiffon'
  const rows: [string, string][] = [[T.fabric[0], fill(T.fabric[1], { fabric: T[f] })]]
  if (p?.t) rows.push([T.turns[0], fill(T.turns[1], { t: p.t })])
  if (p?.p) rows.push([T.peak[0], fill(T.peak[1], { p: (p.p / 10).toFixed(1) })])
  const r = p?.r || rivalTurns()
  if (r) rows.push([T.rival[0], fill(T.rival[1], { r })])
  else if (p?.b) rows.push([T.bloom[0], fill(T.bloom[1], { b: (p.b / 10).toFixed(1) })])
  const verdict = p?.dz ? T.v_dz : p?.pk ? T.v_pk : f === 'mamian' && p?.b ? T.v_mamian : f === 'tulle' ? T.v_tulle : p?.wr ? T.v_wr : T.v_else
  return { look: look('twirl'), title: T.title, rows, focus: f === 'mamian' ? 0.5 : 0.37, verdict, small: T.small, call: S.call, host: 'twirl.integ.life' }
}

function peelDoc(p: Record<string, number> | null): Doc {
  const T = PEEL[locale]
  const n = p?.n ?? stats.n ?? 0
  const rows: [string, string][] = []
  if (n) rows.push([T.today[0], fill(T.today[1], { n })])
  if (p?.k) rows.push([T.one[0], fill(T.one[1], { k: p.k })])
  if (p?.d && p.d >= 4) rows.push([T.kinds[0], fill(T.kinds[1], { d: p.d, t: PEEL_LIVE })])
  rows.push([T.mum[0], T.mum[1]])
  const it = p?.it !== undefined ? PEEL_ITEMS[p.it] : undefined
  const vi = it ? (T as Record<string, unknown>)[`v_${it}`] : undefined
  const verdict = p?.remote ? T.v_remote : typeof vi === 'string' ? vi : p?.k ? T.v_one : T.v_else
  return { look: look('peel'), title: T.title, rows, focus: 0.5, verdict, small: T.small, call: S.call, host: 'peel.integ.life' }
}

function yoinkDoc(p: Record<string, number> | null): Doc {
  const T = YOINK[locale]
  const rows: [string, string][] = []
  if (p?.ms) rows.push([T.cloth[0], fill(T.cloth[1], { s: (p.ms / 1000).toFixed(2) })])
  if (p?.m) rows.push([T.surv[0], fill(T.surv[1], { a: p.a ?? 0, m: p.m })])
  const k = p?.k ?? 0
  const top = p?.top ? YOINK_ITEMS[p.top - 1] : undefined
  if (p) rows.push([T.loss, !k || !top ? T.none : k === 1 ? T[top] : fill(T.more, { item: T[top], j: k - 1, k })])
  const rv = yoinkRival()
  if (rv && store.done) rows.push([T.rival[0], fill(T.rival[1], { r: rv.k })])
  const verdict = top === 'heirloom' ? T.v_heirloom : top === 'bowls' ? T.v_bowls : top === 'fish' ? T.v_fish : top === 'thermos' ? T.v_thermos : k > 0 ? T.v_k : p?.cat ? T.v_cat : T.v_0
  return { look: look('yoink'), title: T.title, rows: rows.slice(0, 4), focus: 0.45, verdict, small: T.small, call: S.call, host: 'yoink.integ.life' }
}

function silkDoc(p: Record<string, number> | null): Doc {
  const T = SILK[locale]
  const sec = p?.sec ?? 0
  const view = p?.view && p.view > 0 && p.view < SILK_VIEWS.length ? p.view : 0
  const rows: [string, string][] = [[T.reason[0], T.reason[1]], [T.dur[0], fill(T.dur[1], { m: Math.floor(sec / 60), s: sec % 60 })]]
  if (view) rows.push([T.outside, T.views[view]])
  rows.push([T.approved[0], T.approved[1]])
  return { look: look('silk'), title: T.title, rows, focus: 0.5, verdict: T.verdicts[view], small: T.small, call: S.call, host: 'silk.integ.life' }
}

const quotes = () => (locale === 'zh-CN' || locale === 'ja' ? ['「', '」'] : locale === 'fr' ? ['« ', ' »'] : locale === 'es' ? ['«', '»'] : ['“', '”'])
const inQuotes = (s: string) => quotes().join(s)

// batch 3: each falls back to defaultDoc while the toy has no data yet, so a parked build never shows a half card

/** stamp: the day's report, or the 批复 on a friend's ?w= memo once it is stamped (the words on the card only, as smash's) */
function stampDoc(p: Record<string, number> | null): Doc {
  const T = STAMP[locale]
  const base = { look: look('stamp'), focus: 0.6, small: tx('stamp_fineprint'), call: S.call, host: 'stamp.integ.life' }
  const v = p?.v && p.v > 0 && p.v < STAMP_VERDICTS.length ? p.v : 0
  const w = stats.words?.[0]
  if (v && w) return { ...base, title: T.decision, rows: [[T.req, inQuotes(quote(w))], [T.opinion, T.op[v]]], verdict: T.dv[v] }
  const s = p?.s ?? 0
  const o = p?.o ?? 0
  const x = p?.x ?? 0
  const top = Math.max(s, o, x)
  const verdict = [s, o, x].filter((c) => c === top).length > 1 ? T.v_tie : top === s ? T.v_seen : top === x ? T.v_no : T.v_ok
  const rows: [string, string][] = [
    [T.seen[0], fill(T.seen[1], { s })],
    [T.ok[0], fill(T.ok[1], { o })],
    [T.no[0], fill(T.no[1], { x })],
    [T.effect[0], T.effect[1]],
  ]
  return { ...base, title: T.title, seal: T.seal, rows, verdict }
}

function zipDoc(p: Record<string, number>): Doc {
  const T = ZIP[locale]
  const s = p.s ?? 0
  const rows: [string, string][] = [[T.layers[0], fill(T.layers[1], { l: p.l || 4 })]]
  if (p.n) rows.push([T.runs[0], fill(T.runs[1], { n: p.n })])
  const fast = p.f ? tx('zip_fast', { n: p.f }).replace(/[。.]\s*$/, '') : ''
  if (fast) rows.push([T.fast, fast])
  if (s > 0) rows.push([T.snag[0], fill(T.snag[1], { s })])
  return { look: look('zip'), title: T.title, seal: T.seal, rows, focus: 0.45, verdict: s >= 3 ? fill(T.v_snag, { s }) : T.v, small: T.small, call: S.call, host: 'zip.integ.life' }
}

function pourDoc(p: Record<string, number>): Doc {
  const T = POUR[locale]
  const id = POUR_VERDICTS[(p.v ?? 0) - 1] ?? (POUR_VERDICTS as readonly string[]).find((v) => v === stats.last) ?? 'fine'
  const rows: [string, string][] = []
  if (p.b !== undefined && p.f !== undefined) rows.push([T.ratio[0], fill(T.ratio[1], { b: p.b, f: p.f })])
  if (p.n) rows.push([T.glass[0], fill(T.glass[1], { n: p.n })])
  if ((p.t ?? 0) > 1) rows.push([T.tops[0], fill(T.tops[1], { t: p.t })])
  if (p.line) rows.push([T.line[0], T.line[1]])
  const line = id === 'fine' ? '' : tx(`pour_${id}`)
  const small = (id === 'golden' && tx('pour_proverb')) || T.small
  return { look: look('pour'), title: T.title, seal: T.seal, rows, focus: 0.55, verdict: line ? inQuotes(line) : T.fine, small, call: S.call, host: 'pour.integ.life' }
}

function boomDoc(p: Record<string, number>): Doc {
  const T = BOOM[locale]
  const n = p.n ?? 0
  const rows: [string, string][] = []
  if (n) rows.push([T.set[0], fill(T.set[1], { n })])
  if (p.e) rows.push([T.woke[0], fill(T.woke[1], { e: p.e })])
  if (p.d) rows.push([T.duds[0], fill(T.duds[1], { d: p.d })])
  return { look: look('boom'), title: T.title, rows, focus: 0.3, verdict: n >= 500 ? T.v500 : T.v, small: T.small, call: S.call, host: 'boom.integ.life' }
}

/** the chef's line for a chop result (no quotes): the onion's own, else by grade 1–5 */
function chopVerdict(p: Record<string, number>): string {
  const T = CHOP[locale]
  if (p.veg === 4) return T.onion
  return T.g[Math.max(1, Math.min(5, p.grade || 1)) - 1]
}

function chopDoc(p: Record<string, number>): Doc {
  const T = CHOP[locale]
  const veg = p.veg && p.veg >= 1 && p.veg <= 4 ? p.veg : 1
  const rows: [string, string][] = [[T.subject, T.vegRow[veg - 1]]]
  if (p.n) rows.push([T.slices[0], fill(T.slices[1], { n: p.n })])
  if (p.mean) rows.push([T.mean[0], fill(T.mean[1], { mean: (p.mean / 10).toFixed(1) })])
  const rv = chopRival()
  if (rv && store.done) rows.push([T.rival[0], fill(T.rival[1], { r: rv.n })])
  return { look: look('chop'), title: T.title, rows, focus: 0.5, verdict: inQuotes(chopVerdict(p)), small: T.small, call: S.call, host: 'chop.integ.life' }
}

function scoopDoc(p: Record<string, number>): Doc {
  const T = SCOOP[locale]
  const rows: [string, string][] = []
  if (p.n) rows.push([T.scoops[0], fill(T.scoops[1], { n: p.n })])
  rows.push([T.mid, p.m ? T.saved : T.eaten])
  if (p.k !== undefined) rows.push([T.seeds[0], fill(T.seeds[1], { k: p.k })])
  return { look: look('scoop'), title: T.title, rows, focus: 0.47, verdict: p.m ? T.v1 : T.v0, small: T.small, call: S.call, host: 'scoop.integ.life' }
}

// batch 4: as batch 3, each falls back to defaultDoc while the toy has no data yet

function skipDoc(p: Record<string, number>): Doc {
  const T = SKIP[locale]
  const n = p.n ?? 0
  const rows: [string, string][] = []
  if (stats.last) rows.push([T.stone, quote(stats.last)])
  rows.push([T.skips[0], fill(T.skips[1], { n })])
  if (p.t) rows.push([T.thrown[0], fill(T.thrown[1], { t: p.t })])
  const rv = skipRival()
  if (rv && store.done) rows.push([T.rival[0], fill(T.rival[1], { n: rv.n })])
  const verdict = (p.f ?? 0) >= 1 ? T.far : T.v[n <= 2 ? 0 : n <= 7 ? 1 : 2]
  return { look: look('skip'), title: T.title, rows, focus: 0.5, verdict: inQuotes(verdict), small: T.small, call: S.call, host: 'skip.integ.life' }
}

/** Mum's line for a roll result (no quotes), by class 1–8 (ROLL_SHAPES); an unknown class reads as `map` */
function rollVerdict(p: Record<string, number>): string {
  const T = ROLL[locale]
  return T.mum[p.sh && p.sh >= 1 && p.sh <= ROLL_SHAPES.length ? p.sh - 1 : 4]
}

function rollDoc(p: Record<string, number>): Doc {
  const T = ROLL[locale]
  const rows: [string, string][] = []
  if (p.r !== undefined) rows.push([T.round[0], fill(T.round[1], { r: p.r })])
  if (p.st) rows.push([T.strokes[0], fill(T.strokes[1], { st: p.st })])
  if (p.n) rows.push([T.today[0], fill(T.today[1], { n: p.n })])
  const g = rollGift()
  if (g && store.done) rows.push([T.rival[0], fill(T.rival[1], { r: g.r })])
  return { look: look('roll'), title: T.title, rows, focus: 0.5, verdict: inQuotes(rollVerdict(p)), small: T.small, call: S.call, host: 'roll.integ.life' }
}

/** pan's finish 0–3 (data `g`), clamped */
const panStage = (p: Record<string, number>) => Math.max(0, Math.min(PAN_STAGES.length - 1, Math.floor(p.g ?? 0)))

function panDoc(p: Record<string, number>): Doc {
  const T = PAN[locale]
  const g = panStage(p)
  const rows: [string, string][] = [
    [T.age, panAge(p.d ?? 0)],
    [T.finish, T.stages[g]],
    [T.chips[0], fill(T.chips[1], { c: p.c ?? 0 })],
  ]
  return { look: look('pan'), title: T.title, rows, focus: 0.52, verdict: inQuotes(T.v[g]), small: fill(T.small, { r: Math.max(0, Math.floor(p.r ?? 0)) }), call: S.call, host: 'pan.integ.life' }
}

// batch 5: as batch 4, each falls back to defaultDoc while the toy has no data yet

function snipDoc(p: Record<string, number>): Doc {
  const T = SNIP[locale]
  const g = Math.max(0, Math.min(100, Math.round(p.g ?? 0)))
  const rows: [string, string][] = [
    [T.cuts[0], fill(T.cuts[1], { c: p.c ?? 0 })],
    [T.holes[0], fill(T.holes[1], { h: p.h ?? 0 })],
    [T.left[0], fill(T.left[1], { left: 100 - g })],
  ]
  // a sheet that came apart says so; otherwise the upper pane's owner: Grandma, or (fr: 1) the friend whose link it was
  const apart = p.st === 4 || p.st === 8
  return { look: look('snip'), title: T.title, rows, focus: 0.45, verdict: inQuotes(apart ? fill(T.apart, { st: p.st }) : p.fr ? T.fr : T.v), small: T.small, call: S.call, host: 'snip.integ.life' }
}

function clackDoc(p: Record<string, number>): Doc {
  const T = CLACK[locale]
  const { a, e, s } = clackEnds(p)
  const rows: [string, string][] = [
    [T.applied[0], fill(T.applied[1], { a })],
    [T.middle[0], T.middle[1]],
    [T.recv[0], fill(T.recv[1], { e, h: p.h ?? 0 })],
  ]
  return { look: look('clack'), title: T.title, rows, focus: 0.6, verdict: inQuotes(s >= 4 ? T.v_ai : T.v), small: T.small, call: S.call, host: 'clack.integ.life' }
}

// batch 6: as batch 5, each falls back to defaultDoc while the toy has no data yet

function stackDoc(p: Record<string, number>): Doc {
  const T = STACK[locale]
  const rows: [string, string][] = [
    [T.carried[0], fill(T.carried[1], { n: p.n ?? 0 })],
    [T.dropped[0], fill(T.dropped[1], { f: p.f ?? 0 })],
    [T.reaction[0], T.reaction[1]],
  ]
  return { look: look('stack'), title: T.title, rows, focus: 0.4, verdict: inQuotes(p.y ? T.v_yawn : T.v), small: T.small, call: S.call, host: 'stack.integ.life' }
}

function sweepDoc(p: Record<string, number>): Doc {
  const T = SWEEP[locale]
  const rows: [string, string][] = [
    [T.pan[0], fill(T.pan[1], { p: p.p ?? 0 })],
    [T.under[0], fill(T.under[1], { u: p.u ?? 0 })],
    [T.line[0], T.line[1]],
  ]
  return { look: look('sweep'), title: T.title, rows, focus: 0.8, verdict: inQuotes(p.u ? T.v : T.v_none), small: T.small, call: S.call, host: 'sweep.integ.life' }
}

function blowDoc(p: Record<string, number>): Doc {
  const T = BLOW[locale]
  const rows: [string, string][] = [
    [T.fault[0], T.fault[1]],
    [T.treat[0], fill(T.treat[1], { b: p.b ?? 0, s: p.s ?? 0 })],
    [T.result[0], fill(T.result[1], { c: p.c ?? 0 })],
  ]
  return { look: look('blow'), title: T.title, rows, focus: 0.3, verdict: inQuotes(T.v), small: T.small, call: S.call, host: 'cart.integ.life' }
}

// batch 7: as batch 6, each falls back to defaultDoc while the toy has no data yet

function fanDoc(p: Record<string, number>): Doc {
  const T = FAN[locale]
  const rows: [string, string][] = [
    [T.fanned[0], fill(T.fanned[1], { c: p.c ?? 0 })],
    [T.opened[0], fill(T.opened[1], { o: p.o ?? 0 })],
    [T.temper[0], T.temper[1]],
  ]
  // the verdict is the leaf: the player's own words when typed on this device (never a sender's), otherwise 莫生气
  const w = stats.words?.length && authored() ? stats.words[0] : ''
  return { look: look('fan'), title: T.title, rows, focus: 0.5, verdict: inQuotes(w ? quote(w) : T.v), small: T.small, call: S.call, host: 'fan.integ.life' }
}

function hopDoc(p: Record<string, number>): Doc {
  const T = HOP[locale]
  const rows: [string, string][] = [
    [T.over[0], fill(T.over[1], { l: p.l ?? 0 })],
    [T.taken[0], fill(T.taken[1], { f: p.f ?? 0 })],
    [T.best[0], fill(T.best[1], { b: p.b ?? 0 })],
  ]
  return { look: look('hop'), title: T.title, rows, focus: 0.45, verdict: inQuotes(p.f ? T.v_fall : T.v), small: T.small, call: S.call, host: 'hop.integ.life' }
}

function fogDoc(p: Record<string, number>): Doc {
  const T = FOG[locale]
  const rows: [string, string][] = [
    [T.strokes[0], fill(T.strokes[1], { s: p.s ?? 0 })],
    [T.drips[0], fill(T.drips[1], { d: p.d ?? 0 })],
    [T.signs[0], fill(T.signs[1], { h: Math.max(0, Math.min(5, p.h ?? 0)) })],
  ]
  return { look: look('fog'), title: T.title, rows, focus: 0.5, verdict: inQuotes(T.v), small: T.small, call: S.call, host: 'fog.integ.life' }
}

// batch 8: as batch 7, each falls back to defaultDoc while the toy has no data yet

function threadDoc(p: Record<string, number>): Doc {
  const T = THREAD[locale]
  const rows: [string, string][] = [
    [T.threaded[0], fill(T.threaded[1], { n: p.n ?? 0 })],
    [T.first[0], fill(T.first[1], { o: p.o ?? 0 })],
    [T.frayed[0], fill(T.frayed[1], { f: p.f ?? 0 })],
  ]
  return { look: look('thread'), title: T.title, rows, focus: 0.3, verdict: inQuotes(T.v), small: T.small, call: S.call, host: 'thread.integ.life' }
}

function splitDoc(p: Record<string, number>): Doc {
  const T = SPLIT[locale]
  const rows: [string, string][] = [
    [T.pairs[0], fill(T.pairs[1], { n: p.n ?? 0 })],
    [T.perfect[0], fill(T.perfect[1], { p: p.p ?? 0 })],
    [T.beheaded[0], fill(T.beheaded[1], { b: p.b ?? 0 })],
  ]
  return { look: look('split'), title: T.title, rows, focus: 0.28, verdict: inQuotes(p.p ? T.v : T.v0), small: T.small, call: S.call, host: 'split.integ.life' }
}

function knotDoc(p: Record<string, number>): Doc {
  const T = KNOT[locale]
  const rows: [string, string][] = [
    [T.undone[0], fill(T.undone[1], { n: p.n ?? 0 })],
    [T.crossed[0], fill(T.crossed[1], { x: p.x ?? 0 })],
    [T.moves[0], fill(T.moves[1], { m: p.m ?? 0, p: p.p ?? 0 })],
  ]
  return { look: look('knot'), title: T.title, rows, focus: 0.5, verdict: inQuotes(T.v), small: T.small, call: S.call, host: 'knot.integ.life' }
}

// batch 9: as batch 8, each falls back to defaultDoc while the toy has no data yet

function kickDoc(p: Record<string, number>): Doc {
  const T = KICK[locale]
  const rows: [string, string][] = [
    [T.best[0], fill(T.best[1], { n: p.n ?? 0 })],
    [T.frame[0], fill(T.frame[1], { f: p.f ?? 0 })],
    [T.drops[0], fill(T.drops[1], { d: p.d ?? 0 })],
  ]
  return { look: look('kick'), title: T.title, rows, focus: 0.35, verdict: inQuotes(T.v), small: T.small, call: S.call, host: 'kick.integ.life' }
}

function sneakDoc(p: Record<string, number>): Doc {
  const T = SNEAK[locale]
  const t = p.t ?? 0
  const rows: [string, string][] = [
    [T.until[0], fill(T.until[1], { time: sneakTime(t) })],
    [T.chapters[0], fill(T.chapters[1], { n: p.n ?? 0 })],
    [T.caught[0], fill(T.caught[1], { c: p.c ?? 0 })],
  ]
  const v = p.e ? T.v_eve : t >= 420 ? T.v : T.v0
  return { look: look('sneak'), title: T.title, rows, focus: 0.6, verdict: inQuotes(v), small: T.small, call: S.call, host: 'sneak.integ.life' }
}

function packDoc(p: Record<string, number>): Doc {
  const T = PACK[locale]
  const all = p.n === 8
  const rows: [string, string][] = [
    [T.packed[0], fill(T.packed[1], { n: p.n ?? 0 })],
    [T.moves[0], fill(T.moves[1], { m: p.m ?? 0 })],
  ]
  if (all) rows.push([T.chicken[0], T.chicken[1]])
  return { look: look('pack'), title: T.title, rows, focus: 0.36, verdict: inQuotes(all ? T.v : T.v0), small: T.small, call: S.call, host: 'pack.integ.life' }
}

/** Every toy without its own document yet: its name and its current share line. */
function defaultDoc(toy: ToyId): Doc {
  const line = strip(shareText(toy)).replace(/\s*[:：]\s*$/, '')
  const q = quotes()
  return { look: look(toy), title: tx(`name_${toy}`), rows: [], verdict: q[0] + line + q[1], small: '', call: S.call, host: toyHost(toy) }
}

export function buildDoc(toy: ToyId, peak: Peak | null): Doc {
  const p = peak?.data ?? live.data?.() ?? null
  if (toy === 'knock') return knockDoc(p)
  if (toy === 'smash') return smashDoc(p)
  if (toy === 'squish') return squishDoc(p)
  if (toy === 'charge') return chargeDoc(p)
  if (toy === 'pop') return popDoc(p)
  if (toy === 'void') return voidDoc(p)
  if (toy === 'peel') return peelDoc(p)
  if (toy === 'twirl') return twirlDoc(p)
  if (toy === 'yoink') return yoinkDoc(p)
  if (toy === 'silk') return silkDoc(p)
  if (p) {
    if (toy === 'stamp' && (p.n || p.v)) return stampDoc(p)
    if (toy === 'zip' && p.n) return zipDoc(p)
    if (toy === 'pour' && p.n) return pourDoc(p)
    if (toy === 'boom' && p.n) return boomDoc(p)
    if (toy === 'chop' && p.n) return chopDoc(p)
    if (toy === 'scoop' && p.n) return scoopDoc(p)
    if (toy === 'skip' && p.n) return skipDoc(p)
    if (toy === 'roll' && p.n) return rollDoc(p)
    if (toy === 'pan' && p.d) return panDoc(p)
    // snip: a four / eight peak has no pasted flower (n 0) but always cuts; clack: a peak always follows a release (k)
    if (toy === 'snip' && p.c) return snipDoc(p)
    if (toy === 'clack' && p.k) return clackDoc(p)
    // stack: every peak has a best height; sweep: a line, room or sock peak may have nothing in the pan yet;
    // blow: its peaks are clean switch-ons (c), a peakEvery peak before any fix falls back
    if (toy === 'stack' && p.n) return stackDoc(p)
    if (toy === 'sweep' && (p.p || p.u || p.r || p.l)) return sweepDoc(p)
    if (toy === 'blow' && p.c) return blowDoc(p)
    // fan: a clear or an open (a peakEvery peak before either falls back); hop: any run leaves a best (b), a line or a
    // fall; fog: a stroke or a sign read
    if (toy === 'fan' && (p.c || p.o)) return fanDoc(p)
    if (toy === 'hop' && (p.l || p.f || p.b)) return hopDoc(p)
    if (toy === 'fog' && (p.s || p.h)) return fogDoc(p)
    // thread, split, knot: a peakEvery peak before the first needle / pair / solve falls back
    if (toy === 'thread' && p.n) return threadDoc(p)
    if (toy === 'split' && p.n) return splitDoc(p)
    if (toy === 'knot' && p.n) return knotDoc(p)
    // kick: a best count; sneak: a chapter or a catch (three early catches leave n 0); pack: something in the boot
    if (toy === 'kick' && p.n) return kickDoc(p)
    if (toy === 'sneak' && (p.n || p.c)) return sneakDoc(p)
    if (toy === 'pack' && p.n) return packDoc(p)
  }
  return (toy === 'scratch' && scratchDoc(p)) || defaultDoc(toy)
}
