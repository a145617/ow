/* つなぐるみ：サイトの設定・パーツの一覧・パーツの絵
   パーツを増やすときは、このファイルの HOME / LANGS / HOBBY / STATUS に1行足します。 */

const CONFIG = {
  // 予約の送信先URL。null の間は「試作版」として動き、予約はどこにも送信されません。
  // JSON を text/plain で POST します（Google Apps Script のウェブアプリでも受け取れます）。
  endpoint: null,
  // 価格（円・税込）。plush は本体、part はパーツ1個。null にすると「価格は準備中」と表示します。
  price: { plush: 100, part: 100 }
};

/* ---------- 絵の部品 ---------- */
const LINE = '#5b3a30';
// 同じ形を「太い線」→「塗り」の順に重ね、つながった輪郭線にする
const outline = (shapes, w = 20) =>
  `<g stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>${shapes}`;
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const star = (cx, cy, r, c, n = 5, inner = 0.4) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const q = i % 2 ? r * inner : r;
    pts.push(`${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${c}"/>`;
};

/* ---------- 出身国：スカーフの柄（240×190 の枠に描き、先のとがった形に切り抜く） ---------- */
const RED = '#d4405f', WHITE = '#fffaf5', BLUE = '#3f5fa8', YELLOW = '#f9cf4a', GREEN = '#4fa56a';
const rows = (...c) => c.map((k, i) => rect(0, (i * 190) / c.length, 240, 190 / c.length + 1, k)).join('');
const cols = (...c) => c.map((k, i) => rect((i * 240) / c.length, 0, 240 / c.length + 1, 190, k)).join('');
const stripes = n => Array.from({ length: n }, (_, i) => rect(0, i * 18, 240, 18.5, i % 2 ? WHITE : RED)).join('');

const HOME = [
  { id: 'jp', ja: '日本', en: 'Japan', flag: rows(WHITE) + circle(120, 88, 38, RED) },
  { id: 'id', ja: 'インドネシア', en: 'Indonesia', flag: rect(0, 0, 240, 92, RED) + rect(0, 92, 240, 98, WHITE) },
  { id: 'kr', ja: '韓国', en: 'South Korea', flag: rows(WHITE) +
    `<g transform="rotate(28 120 84)">${circle(120, 84, 36, BLUE)}<path d="M84 84a36 36 0 0 1 72 0a18 18 0 0 1-36 0a18 18 0 0 0-36 0z" fill="${RED}"/></g>` +
    `<g stroke="#3a3030" stroke-width="6"><path d="M46 40l22-20M54 49l22-20M172 20l22 20M164 29l22 20M74 128l16 16M66 136l16 16M166 128l-16 16M174 136l-16 16"/></g>` },
  { id: 'cn', ja: '中国', en: 'China', flag: rows(RED) + star(82, 62, 34, YELLOW) + star(134, 34, 12, YELLOW) + star(154, 58, 12, YELLOW) + star(152, 88, 12, YELLOW) + star(130, 110, 12, YELLOW) },
  { id: 'tw', ja: '台湾', en: 'Taiwan', flag: rows(RED) + rect(0, 0, 124, 88, BLUE) + star(72, 46, 34, WHITE, 12, 0.6) + circle(72, 46, 17, BLUE) + circle(72, 46, 14, WHITE) },
  { id: 'vn', ja: 'ベトナム', en: 'Vietnam', flag: rows(RED) + star(120, 84, 50, YELLOW) },
  { id: 'th', ja: 'タイ', en: 'Thailand', flag: rect(0, 0, 240, 30, RED) + rect(0, 30, 240, 28, WHITE) + rect(0, 58, 240, 50, BLUE) + rect(0, 108, 240, 28, WHITE) + rect(0, 136, 240, 54, RED) },
  { id: 'my', ja: 'マレーシア', en: 'Malaysia', flag: stripes(11) + rect(0, 0, 130, 90, BLUE) + circle(66, 46, 28, YELLOW) + circle(76, 46, 23, BLUE) + star(92, 46, 20, YELLOW, 11, 0.5) },
  { id: 'ph', ja: 'フィリピン', en: 'Philippines', flag: rect(0, 0, 240, 84, BLUE) + rect(0, 84, 240, 106, RED) + `<path d="M0-30L128 84L0 190z" fill="${WHITE}"/>` + star(68, 80, 27, YELLOW, 8, 0.6) },
  { id: 'in', ja: 'インド', en: 'India', flag: rect(0, 0, 240, 56, '#f39a4a') + rect(0, 56, 240, 56, WHITE) + rect(0, 112, 240, 78, GREEN) + `<circle cx="120" cy="84" r="20" fill="none" stroke="${BLUE}" stroke-width="5"/><path d="M120 64v40M100 84h40M106 70l28 28M134 70l-28 28" stroke="${BLUE}" stroke-width="3"/>` },
  { id: 'bd', ja: 'バングラデシュ', wrap: 'バングラ<wbr>デシュ', en: 'Bangladesh', flag: rows('#2f8a62') + circle(112, 84, 42, RED) },
  { id: 'us', ja: 'アメリカ', en: 'United States', flag: stripes(11) + rect(0, 0, 126, 90, BLUE) + [[40, 22], [72, 22], [104, 22], [56, 46], [88, 46], [72, 70], [104, 70]].map(p => star(p[0], p[1], 10, WHITE)).join('') },
  { id: 'gb', ja: 'イギリス', en: 'United Kingdom', flag: rows(BLUE) + `<path d="M0-6L240 174M240-6L0 174" stroke="${WHITE}" stroke-width="34"/><path d="M0-6L240 174M240-6L0 174" stroke="${RED}" stroke-width="12"/><path d="M120 0V190M0 84H240" stroke="${WHITE}" stroke-width="50"/><path d="M120 0V190M0 84H240" stroke="${RED}" stroke-width="28"/>` },
  { id: 'fr', ja: 'フランス', en: 'France', flag: cols(BLUE, WHITE, RED) },
  { id: 'de', ja: 'ドイツ', en: 'Germany', flag: rect(0, 0, 240, 56, '#37302f') + rect(0, 56, 240, 52, RED) + rect(0, 108, 240, 82, YELLOW) },
  { id: 'it', ja: 'イタリア', en: 'Italy', flag: cols(GREEN, WHITE, RED) },
  { id: 'br', ja: 'ブラジル', en: 'Brazil', flag: rows(GREEN) + `<path d="M120 16L206 84L120 152L34 84z" fill="${YELLOW}"/>` + circle(120, 84, 32, BLUE) + `<path d="M90 78q32-8 60 16" stroke="${WHITE}" stroke-width="7" fill="none"/>` },
  { id: 'other', ja: 'その他', en: 'Other', custom: true, flag: rows('#bcd9ee') + `<path d="M120 48a36 36 0 1 0 .1 0M84 84h72M120 48q-34 36 0 72M120 48q34 36 0 72" fill="none" stroke="${LINE}" stroke-width="7"/>` }
];

/* ---------- 言語：吹き出しに入れるプレート（name はプレートに入る文字） ---------- */
const LANGS = [
  { id: 'ja', name: '日本語', ja: '日本語', en: 'Japanese' },
  { id: 'en', name: 'English', ja: '英語', en: 'English' },
  { id: 'id', name: 'Indonesia', ja: 'インドネシア語', en: 'Indonesian' },
  { id: 'zh', name: '中文', ja: '中国語', en: 'Chinese' },
  { id: 'ko', name: '한국어', ja: '韓国語', en: 'Korean' },
  { id: 'vi', name: 'Tiếng Việt', ja: 'ベトナム語', en: 'Vietnamese' },
  { id: 'th', name: 'ภาษาไทย', ja: 'タイ語', en: 'Thai' },
  { id: 'ms', name: 'Melayu', ja: 'マレー語', en: 'Malay' },
  { id: 'tl', name: 'Filipino', ja: 'フィリピノ語', en: 'Filipino' },
  { id: 'hi', name: 'हिन्दी', ja: 'ヒンディー語', en: 'Hindi' },
  { id: 'bn', name: 'বাংলা', ja: 'ベンガル語', en: 'Bengali' },
  { id: 'fr', name: 'Français', ja: 'フランス語', en: 'French' },
  { id: 'de', name: 'Deutsch', ja: 'ドイツ語', en: 'German' },
  { id: 'it', name: 'Italiano', ja: 'イタリア語', en: 'Italian' },
  { id: 'es', name: 'Español', ja: 'スペイン語', en: 'Spanish' },
  { id: 'pt', name: 'Português', ja: 'ポルトガル語', en: 'Portuguese' },
  { id: 'other', name: '', ja: 'その他', en: 'Other', custom: true }
];

/* ---------- 好きなもの：帽子（中心 0,0・幅およそ 500） ---------- */
// extra は帽子の飾り。帽子と一続きの輪郭線になる
const beret = (c, extra = '') => outline(`<path d="M-14-150q0-14 14-14t14 14v50h-28z" fill="${c}"/><ellipse rx="250" ry="114" fill="${c}"/>${extra}`);
const cap = (c, brim, extra = '') => outline(`<ellipse cy="-16" rx="246" ry="112" fill="${c}"/><rect x="-196" y="24" width="392" height="92" rx="46" fill="${brim}"/>${extra}`);

const HOBBY = [
  { id: 'garden', ja: 'ガーデニング', en: 'Gardening', art: beret('#92dc74',
    `<g transform="translate(176 0) rotate(12)" fill="#cdf59a">${[0, 90, 180, 270].map(a => `<ellipse cx="0" cy="-40" rx="33" ry="38" transform="rotate(${a})"/>`).join('')}</g>`) },
  { id: 'games', ja: 'ゲーム', en: 'Games', art: cap('#8f74dd', '#b59cf5',
    `<g transform="translate(150 12) rotate(10)"><path d="M-62-44Q-40-58-22-46H22Q40-58 62-44Q88 0 82 44Q66 66 44 34Q36 22 20 22H-20Q-36 22-44 34Q-66 66-82 44Q-88 0-62-44z" fill="#2f2a2c"/><path d="M-40-32v28M-54-18h28" stroke="${WHITE}" stroke-width="10"/>${[[38, -32], [38, -6], [25, -19], [51, -19]].map(p => circle(p[0], p[1], 6, WHITE)).join('')}</g>`) },
  { id: 'arts', ja: 'アート', en: 'Arts', art: beret('#ee97c3',
    `<g transform="translate(168 10) rotate(24)"><path d="M-14-30h28l12 108q0 22-26 22t-26-22z" fill="${LINE}"/><path d="M0-150Q44-84 28-50Q18-26 0-26T-28-50Q-44-84 0-150z" fill="${WHITE}"/></g>`) },
  { id: 'cook', ja: '料理', en: 'Cooking', art: outline(`<path d="M-150 116V4Q-206-10-196-66Q-184-118-122-112Q-108-168-52-164Q-22-162 0-138Q22-162 52-164Q108-168 122-112Q184-118 196-66Q206-10 150 4V116Q0 132-150 116z" fill="${WHITE}"/>`) +
    `<path d="M-70 92V36M0 98V36M70 92V36" stroke="#ecd9c6" stroke-width="12" stroke-linecap="round"/>` },
  { id: 'music', ja: '音楽', en: 'Music', art: beret('#7fb6e6',
    `<path d="M128 46V-52l84-20V26" fill="none" stroke="#2f2a2c" stroke-width="16" stroke-linejoin="round"/><ellipse cx="108" cy="48" rx="28" ry="21" fill="#2f2a2c"/><ellipse cx="192" cy="28" rx="28" ry="21" fill="#2f2a2c"/>`) },
  { id: 'sports', ja: 'スポーツ', en: 'Sports', art: cap('#f08a5d', '#ffb488',
    `<g transform="translate(150 6)">${circle(0, 0, 62, WHITE)}${star(0, 2, 30, '#2f2a2c', 5, 0.75)}<path d="M0-28V-60M28-8L58-18M17 26L36 50M-17 26L-36 50M-28-8L-58-18" stroke="#2f2a2c" stroke-width="8"/></g>`) },
  { id: 'books', ja: '読書', en: 'Reading', art: beret('#f4c95d',
    `<g transform="translate(150 8) rotate(-8)"><path d="M0-44Q-38-70-84-54V50Q-38 34 0 60Q38 34 84 50V-54Q38-70 0-44z" fill="${WHITE}"/><path d="M0-44V60M-62-24q24-6 42 4M-62 6q24-6 42 4M62-24q-24-6-42 4M62 6q-24-6-42 4" stroke="${LINE}" stroke-width="8" fill="none" stroke-linecap="round"/></g>`) },
  { id: 'travel', ja: '旅行', en: 'Travel', art: cap('#4fb3a5', '#8ad6c8',
    `<g transform="translate(140 0) rotate(38)"><path d="M0-92Q18-84 18-50V-22L86 24V44L18 24V58L40 76V90L0 80L-40 90V76L-18 58V24L-86 44V24L-18-22V-50Q-18-84 0-92z" fill="${WHITE}"/></g>`) },
  { id: 'other', ja: 'その他', en: 'Other', custom: true, art: beret('#d9cbbb') +
    `<g stroke="${LINE}" stroke-width="18" stroke-linecap="round"><path d="M150-40V40M110 0H190"/></g>` }
];

/* ---------- 交流のきっかけ：手に持つパーツ（中心 0,0・幅およそ 200） ---------- */
const STATUS = [
  { id: 'eat', ja: '一緒にごはんを食べよう', en: 'Open to eat together!', art: outline(`<path d="M0-96Q30-96 54-56L88 10Q108 60 72 80Q40 92 0 92T-72 80Q-108 60-88 10L-54-56Q-30-96 0-96z" fill="${WHITE}"/>`) + '<rect x="-38" y="6" width="76" height="82" rx="7" fill="#2f2a2c"/>' },
  { id: 'chill', ja: '一緒にのんびりしよう', en: 'Open to chill together!', art: outline(`<path d="M-66-32Q-118-40-118 8T-58 52" fill="none" stroke="${LINE}" stroke-width="44"/><path d="M-74-56Q18-84 110-56Q124 70 20 78Q-76 74-74-56z" fill="${WHITE}"/>`) + `<path d="M-66-32Q-118-40-118 8T-58 52" fill="none" stroke="${WHITE}" stroke-width="24"/><path d="M-74-56Q18-84 110-56Q124 70 20 78Q-76 74-74-56z" fill="${WHITE}"/><ellipse cx="18" cy="-42" rx="70" ry="17" fill="${LINE}"/>` },
  { id: 'exchange', ja: '言語交換の相手を探しています', en: 'Looking for a language exchange partner!', art: `<g stroke="${LINE}" stroke-width="42" stroke-linejoin="round">${star(0, 8, 84, '#fbc452', 5, 0.52)}</g><g stroke="#fbc452" stroke-width="20" stroke-linejoin="round">${star(0, 8, 84, '#fbc452', 5, 0.52)}</g>` },
  { id: 'friends', ja: '新しい友だちを探しています', en: 'Actively searching for new friends!', art: outline(`<path d="M0 86Q-92 18-92-30Q-90-80-44-80Q-14-78 0-48Q14-78 44-80Q90-80 92-30Q92 18 0 86z" fill="${RED}"/>`) }
];

/* ---------- 合成 ---------- */
const PENDANT = 'M424 518Q541 530 658 518C652 606 612 652 566 684Q541 702 516 684C470 652 430 606 424 518z';
const pendantArt = flag =>
  `<path d="${PENDANT}" fill="none" stroke="${LINE}" stroke-opacity=".28" stroke-width="10"/><g clip-path="url(#pendant)"><g transform="translate(421 514)">${flag}</g></g>`;

const escapeText = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const textSize = (s, width, max) => {
  const units = [...s].reduce((n, c) => n + (/[ᄀ-ᇿ　-鿿가-힯＀-￯]/.test(c) ? 1 : 0.6), 0);
  return Math.min(max, width / Math.max(units, 1)).toFixed(0);
};
const PLATE = { speak: '#a3ea7c', learn: '#f6a5b4' };
const plateArt = (y, p) => `<rect x="-192" y="${y}" width="384" height="112" rx="42" fill="${PLATE[p.mode]}"/>` +
  `<text x="0" y="${y + 58}" font-size="${textSize(p.name, 330, 66)}" text-anchor="middle" dominant-baseline="central" fill="#352a28" font-weight="700">${escapeText(p.name)}</text>`;
const bubbleArt = plates =>
  outline(`<path d="M-170-160H170Q232-160 232-98V88Q232 138 200 148L222 206L132 152H-170Q-232 152-232 90V-98Q-232-160-170-160z" fill="${WHITE}"/>`) +
  plates.map((p, i) => plateArt(plates.length === 1 ? -60 : i ? 8 : -128, p)).join('');

const RING = `<g fill="none" stroke-linecap="round"><g stroke="#77757a"><path d="M488-176Q436-210 440-282Q450-382 548-384Q650-378 650-280Q646-200 566-170" stroke-width="30"/><path d="M452-316L480-196" stroke-width="13"/><ellipse cx="541" cy="-146" rx="32" ry="36" stroke-width="15"/><rect x="520" y="-116" width="42" height="62" rx="17" stroke-width="15"/><ellipse cx="541" cy="-30" rx="36" ry="40" stroke-width="15"/></g><g stroke="#dcdce0"><path d="M488-178Q438-212 443-282Q452-378 548-380Q646-374 646-280Q642-202 566-174" stroke-width="13"/><path d="M452-316L480-196" stroke-width="4"/><ellipse cx="541" cy="-146" rx="32" ry="36" stroke-width="5"/><rect x="520" y="-116" width="42" height="62" rx="17" stroke-width="5"/><ellipse cx="541" cy="-30" rx="36" ry="40" stroke-width="5"/></g></g>`;

const SKIN = '#f8e3c8';
const BODY = 'M541 62C790 62 912 262 912 470C912 650 742 765 541 765S168 650 168 470C168 262 292 62 541 62z';
const paw = (x, r) => `<ellipse cx="${x}" cy="622" rx="158" ry="88" transform="rotate(${r} ${x} 622)" fill="#f3d9b8"/>`;
const eye = x => `<ellipse cx="${x}" cy="392" rx="39" ry="45" fill="#4a2f28"/><path d="M${x - 24} 394h48q0 30-24 30t-24-30z" fill="#b87a55"/>${circle(x, 373, 11, '#fff')}`;
const BEAR =
  outline(paw(142, -50) + paw(940, 50)) +
  outline(`<circle cx="290" cy="148" r="98" fill="${SKIN}"/><circle cx="792" cy="148" r="98" fill="${SKIN}"/><path d="${BODY}" fill="${SKIN}"/>`) +
  `<path d="M172 520Q541 590 910 520C888 672 730 765 541 765S194 672 172 520z" fill="#eccfa8" opacity=".5"/>` +
  `<path d="M256 172Q228 118 268 100Q304 88 322 122z" fill="#f9aaa2"/><path d="M826 172Q854 118 814 100Q778 88 760 122z" fill="#f9aaa2"/>` +
  `<ellipse cx="350" cy="446" rx="78" ry="44" fill="url(#blush)"/><ellipse cx="732" cy="446" rx="78" ry="44" fill="url(#blush)"/>` +
  eye(404) + eye(677) + `<path d="M512 423q14 12 28-3q16 15 30 3" fill="none" stroke="#4a2f28" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
const BAND = `<path d="M168 484Q541 548 912 484L911 514Q541 584 170 514z" fill="${WHITE}" stroke="${LINE}" stroke-opacity=".2" stroke-width="5"/>`;

// outfit = { home, plates:[{name,mode}], hobby, status }（それぞれ省略できる）
const plushInner = (o, ring = true) =>
  (ring ? RING : '') + BEAR +
  (o.home ? BAND + pendantArt(o.home.flag) : '') +
  (o.hobby ? `<g transform="translate(541 ${o.hobby.id === 'cook' ? 28 : 92})">${o.hobby.art}</g>` : '') +
  (o.plates && o.plates.length ? `<g transform="translate(14 560) rotate(-5)">${bubbleArt(o.plates)}</g>` : '') +
  (o.status ? `<g transform="translate(992 684) rotate(12) scale(1.12)">${o.status.art}</g>` : '');
