(() => {
'use strict';
const $ = s => document.querySelector(s), app = $('#app'), layer = $('#layer');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = {
  ufo: '<path d="M7 11C7 3.500 17 3.500 17 11"/><ellipse cx="12" cy="14" rx="9.500" ry="4"/><path d="M6.500 18.500L5 21M12 19v2M17.500 18.500L19 21"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.500 2 7.500 6"/>',
  tool: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.8-3.500 3.300-5 6.500-5s5.700 1.500 6.500 5M16 5a3.500 3.500 0 0 1 0 6.500M18 14.800c1.900.7 3 2.200 3.500 4.700"/>',
  staff: '<rect x="5" y="4.500" width="14" height="16" rx="2"/><path d="M9 4.500a3 3 0 0 1 6 0M8.500 13l2.500 2.500 4.500-5"/>',
  help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.800a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.100.900-1.100 1.700M12 16.600h.01"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4"/>', mail: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  memo: '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>', plus: '<path d="M12 5v14M5 12h14"/>', share: '<path d="M12 15V4M8 7.500L12 4l4 3.500M5 12v7.500h14V12"/>', reload: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const COURT = '<svg class="court" viewBox="0 0 220 300" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path d="M10 10h200v280H10zM25 10v280M195 10v280M10 28h200M10 272h200M10 104h200M10 196h200M110 10v94M110 196v94"/><path d="M2 150h216" stroke-dasharray="4 4"/></svg>';
/** SERVER は、この画面に必要なGoogle側の版。gas/01_Schema.gs の APP_VERSION と必ずそろえる。画面だけ直したときは VERSION だけを上げる */
const VERSION = '6.4', SERVER = '4.4', UPDATED = '2027年1月2日';
/** 変わった所。画面を入れ替えたあと、管理者がはじめて開いたときに、管理者のベルへ1回だけ出す(バージョンを上げるたびに、ここも書き直す) */
const NEWS = {
  '6.4': ['練習を手動で中止にするとき、理由をボタンで選ぶようにしました。統計の「中止」に、理由ごとの回数が出ます'],
  '6.3': ['「管理」→「練習」に「記録と統計」を足しました。いつ・どこで・だれが来たかの記録、学校や区ごとの埋まり具合、中止、お金、次へのヒントが見られます(管理者だけ)', 'サークルの代表を1人選べます。代表は、練習の記録に「覚え書き」を書けます', '会場に「区」を足しました。住所から自動で入ります', 'メンバーの並び順に「ゲスト申請が多い」と、キャンセルの「満員のあと」を足しました'],
  '6.2': ['練習の「履歴」は、押したときだけ開くようにしました', 'メンバーの並び順に「入った順」を足しました。入った日も見られます', 'メンバーの「キャンセルが多い順」で、当日キャンセルだけでも数えられます', 'メンバーの回数を、年ごとと累計で見られます'],
  '6.1': ['練習を開くと、だれが参加して、だれがキャンセルしたかの「履歴」が見られます(みんなに見えます)', 'マイページに「キャンセル待ちの練習」を出しました。「待ちをやめる」もここで押せます', 'キャンセル待ちで、「この時間まで空きがなければやめる」を選べます', 'メンバーの並び順に「キャンセルが多い順」を足しました', '「管理」の「設定」を、4つに分けて整理しました', '「使い方」に「ほかのサークルで使いたい方へ」を足しました', 'バージョンが変わると、変わった所がこのベルに出ます'],
};
/** まだベルに出していない版の分を、まとめて出す(とばして入れ替えても、もれないように) */
const newsFrom = v => Object.keys(NEWS).filter(k => newer(k, v)).flatMap(k => NEWS[k]);
const WD = '日月火水木金土';
const wd = d => new Date(d + 'T00:00:00Z').getUTCDay();
const wcls = n => (n === 0 ? 'sun' : n === 6 ? 'sat' : '');
const md = d => `${+d.slice(5, 7)}月${+d.slice(8, 10)}日`;
const mdw = d => `${md(d)}(${WD[wd(d)]})`;
const dt = s => (s ? `${mdw(s.slice(0, 10))} ${s.slice(11, 16)}` : '');
const place = p => [p.school, p.gym].filter(Boolean).join(' ');
const PHASE = { open: '募集中', before: '募集開始前', closed: '募集終了', ongoing: '開催中', finished: '終了', cancelled: '中止' };
const MY = { confirmed: ['参加確定', 'check'], offered: ['返事待ち', 'clock'], waiting: ['キャンセル待ち', 'clock'], none: ['未参加', ''] };
const CTYPE = { normal: '通常キャンセル', same_day: '当日キャンセル', admin: '管理者による修正', noshow: '来なかった', joined: '参加' };
const titled = p => (p.title && p.title !== place(p) ? p.title : ''); // 以前に名前を付けた練習だけ、会場とは別に名前を出す
const GST = { pending: '承認待ち', confirmed: '参加確定', waiting: 'キャンセル待ち', offered: '返事待ち', rejected: '承認されませんでした', cancelled: '取り消し', off: '練習が中止', expired: '返事がないまま終了', missed: '空きが出ませんでした', done: '参加しました' };
const guestTag = s => tag({ confirmed: 'confirmed', done: 'held', pending: 'waiting', waiting: 'waiting', offered: 'offered', rejected: 'cancelled' }[s] || '', GST[s] || '');
const hm = s => (s.slice(0, 10) === today() ? '今日 ' : mdw(s.slice(0, 10)) + ' ') + s.slice(11, 16);
const RULE = r => `しばらくは、<b>当日に空きがあるとき</b>にご参加いただけます。<br>${md(r.until)}に自動で元に戻ります。`;
const MSTAT = { active: '利用中', pending: '申請中', suspended: '利用停止中', rejected: '承認なし', left: '退会' };

const S = { me: null, tab: 'list', now: '', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false, rule: {}, later: new Set(), extra: {}, sync: '', old: {}, del: new Set(), st: { mode: 'members', ym: '', filter: 'all', months: {}, edit: '', walk: false } };
const today = () => S.now.slice(0, 10);

const ms = s => Date.parse(s.slice(0, 16).replace(' ', 'T') + ':' + (s.slice(17, 19) || '00') + '+09:00');
let skew = 0; // スマホの時計のずれを、サーバーの時刻で補正する
const setNow = n => { S.now = n; skew = ms(n) - Date.now(); };
async function call(action, data) { const r = await CCB_API.call(action, data); setNow(r.now); return r.data; }
function remain(until) {
  const t = Math.max(0, Math.floor((ms(until) - Date.now() - skew) / 1000)), d = Math.floor(t / 86400), z = n => String(n).padStart(2, '0');
  return `${d ? d + '日 ' : ''}${z(Math.floor(t / 3600) % 24)}:${z(Math.floor(t / 60) % 60)}:${z(t % 60)}`;
}
const countdown = u => `<span class="num cd" role="timer" aria-live="off" data-cd="${esc(u)}">${remain(u)}</span>`;
const reached = new Set();
setInterval(() => document.querySelectorAll('[data-cd]').forEach(e => {
  const u = e.dataset.cd; e.textContent = remain(u);
  if (ms(u) - Date.now() - skew <= -1000 && !reached.has(u) && !document.hidden && !$('.sheet')) { layer.innerHTML = ''; document.body.style.overflow = ''; reached.add(u); load(S.tab, true); } // 期限が来たら結果を読み直す
}), 1000);
// 開始から時間がたったら、「まだ来ていません」を出す
let abNo = 0;
setInterval(() => {
  if (!S.me || !S.me.staff || !S.practices || document.hidden) return;
  const n = S.practices.filter(desk).reduce((k, p) => k + absent(p.id).length, 0); if (n === abNo) return; abNo = n;
  if ($('#rcp')) { if (!$('#rcp').contains(document.activeElement) || document.activeElement.tagName !== 'SELECT') drawDesk(); } else if (S.tab === 'list' && !layer.innerHTML) render();
}, 20000);
let toastTimer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- 部品 ---------- */
const tag = (cls, label, ic) => `<span class="tag ${cls}">${ic ? icon(ic) : ''}${label}</span>`;
const phaseTag = p => tag(p.phase === 'open' ? (p.room ? 'open_' : 'max_') : p.phase === 'cancelled' ? 'off' : '', p.phase === 'open' && !p.room ? '満員' : p.lack ? '中止(人数不足)' : PHASE[p.phase], p.phase === 'cancelled' ? 'x' : '');
const live = p => !['cancelled', 'ongoing', 'finished'].includes(p.phase);
const heldTag = p => (p.phase === 'cancelled' || p.phase === 'finished' || p.decision === 'pending' ? '' : p.decision === 'held' ? tag('held', '開催決定') : '');
const myTag = (p, always) => (p.my === 'none' && !always ? '' : tag(p.my, p.my === 'waiting' ? `あなたは待ち${p.myOrder}番目` : MY[p.my][0], MY[p.my][1]));
const waitTag = p => (live(p) && p.waiting ? tag('waiting', `待ち${p.waiting}人`) : '');
const parkTag = p => (p.parking === 'none' ? tag('park', '駐車場なし') : '');
const dateBox = d => `<div class="date"><span class="m num">${+d.slice(5, 7)}月</span><span class="d num">${+d.slice(8, 10)}</span><span class="w ${wcls(wd(d))}">${WD[wd(d)]}</span></div>`;
const chip = t => `<span class="tc num">${esc(t)}</span>`;
const yen = p => (p.fee ? `参加費 <b class="num">${Number(p.fee).toLocaleString()}</b>円` : '参加費 無料');
/** いつ・いくら。学校名のすぐ下に、いつも同じ形で出す */
const when = p => `<span class="when"><b>${mdw(p.date)}</b>${chip(p.start + '〜' + p.end)}</span><span class="fee">${yen(p)}</span>`;
const evb = p => (p.event ? '<span class="evb">大会</span>' : '');
function shortOf(p) {
  const need = p.min - p.count; if (!live(p) || p.decision === 'held') return '';
  if (p.decision === 'short') return '<p class="goal need">キャンセル待ちの人の返事を待っています</p>';
  return need > 0 ? `<p class="goal need"><b>あと${need}人で開催</b><span>締切まで ${countdown(p.decideAt)}</span></p><p class="sub">最低${p.min}人。${dt(p.decideAt)}までに集まらなければ中止になります。</p>` : '';
}
function actionBtn(p) {
  if (p.my === 'offered' && live(p)) return '';
  if (p.my !== 'none' && live(p))
    return `<button class="btn line" data-a="askCancel" data-id="${p.id}">${p.my === 'waiting' ? 'キャンセル待ちをやめる' : '参加をキャンセルする'}</button>`;
  if (p.my === 'none' && p.phase === 'open' && p.rejoinAt) return `<p class="sub">${hm(p.rejoinAt)} から、もう一度申し込めます</p>`;
  if (p.my === 'none' && p.phase === 'open' && S.rule.limited && !(p.date === today() && p.room)) return `<p class="sub">${p.date === today() ? '空きが出ると申し込めます' : '当日に空きがあれば申し込めます'}</p>`;
  if (p.my === 'none' && p.phase === 'open') return p.room
    ? `<button class="btn" data-a="askJoin" data-id="${p.id}">参加する</button>`
    : `<button class="btn wait" data-a="askJoin" data-id="${p.id}">キャンセル待ちに登録</button>`;
  if (p.phase === 'before') return `<p class="sub">${dt(p.openAt)} から募集開始</p>`;
  return '';
}
/** 繰り上げの案内。期限までに「参加する・しない」を選んでもらう */
const offerBox = p => (live(p) ? p.offers : []).map(o => `<div class="offer"><b>席が空きました</b><p><b>${esc(place(p))}</b><br>${mdw(p.date)} ${p.start}〜${p.end}${o.guest ? `<br>ゲスト: ${esc(o.guest)}さんの分` : ''}</p><p class="due">返事の期限 ${hm(o.until)}</p><div class="two"><button class="btn" data-a="answer" data-w="${o.waitId}" data-yes="1">参加する</button><button class="btn line" data-a="askDecline" data-w="${o.waitId}" data-id="${p.id}">参加しない</button></div></div>`).join('');
/** LINEのイベントと同じように、アイコンと名前を並べる。q=キャンセル待ち(1番の人から番号つき) */
const names = (l, q, pid) => `<ul class="fg">${l.map((x, i) => { const t = pid && x.id, h = `<span class="fa">${avatar(x)}${q ? `<i class="num">${i + 1}</i>` : ''}${x.late ? LATE : ''}</span><span class="fn">${esc(x.name)}</span>${x.guest ? '<small>ゲスト</small>' : ''}${x.offered ? '<small>返事待ち</small>' : ''}`; return `<li class="${x.me ? 'me_' : ''} ${x.late ? 'late' : ''}">${t ? `<button class="fb" data-a="late" data-e="${x.id}" data-id="${pid}" aria-pressed="${!!x.late}">${h}</button>` : h}</li>`; }).join('')}</ul>`;
const LATE = '<em class="lt_">遅れます</em>';
/** 遅れる人とひとこと。本人にはボタンも出す */
function lateBox(p) {
  const l = p.people.filter(x => x.late && x.note), me = p.people.find(x => x.me && !x.guest), can = me && !['cancelled', 'finished'].includes(p.phase);
  return `<div id="lates">${l.length ? `<div class="lb"><b>遅れる人</b>${l.map(x => `<p><span>${esc(x.name)}</span>${esc(x.note)}</p>`).join('')}</div>` : ''}${can ? `<button class="btn line s gb" data-a="lateForm" data-id="${p.id}">${me.late ? '遅刻を直す・取り消す' : '遅刻します'}</button>` : ''}</div>`;
}
const lateTag = p => { const n = p.phase === 'finished' ? 0 : p.people.filter(x => x.late).length; return n ? tag('late_', `遅れます ${n}人`) : ''; };
const faces = p => `<span class="faces">${p.people.slice(0, 5).map(x => (x.late ? `<span class="lr">${avatar(x, 1)}</span>` : avatar(x, 1))).join('')}<b class="num">${p.count}</b>人</span>`;
/** LINEのトークを選んで送る。公式アカウントの通数は使わない */
const appUrl = () => { const c = window.CCB_CONFIG || {}; return /^[\w-]{8,}$/.test(c.LIFF_ID || '') ? '\nhttps://liff.line.me/' + c.LIFF_ID : ''; };
const share = (label, text, cls = 'line', ready) => `<a class="btn ${cls}" href="https://line.me/R/share?text=${encodeURIComponent(text + (ready ? '' : appUrl()))}" target="_blank" rel="noopener">${icon('share')}${label}</a>`;
const head = p => `【${S.me.circle}】${p.event ? '大会' : '練習'}\n${place(p)}\n${mdw(p.date)} ${p.start}〜${p.end}\n参加費 ${p.fee ? Number(p.fee).toLocaleString() + '円' : '無料'}${titled(p) ? '\n' + titled(p) : ''}`;
function mapBox(p) {
  const q = p.address || place(p), key = (window.CCB_CONFIG || {}).MAPS_EMBED_KEY;
  const link = /^https:\/\//.test(p.mapUrl) ? p.mapUrl : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const src = key ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&language=ja&q=${encodeURIComponent(q)}` : `https://maps.google.com/maps?hl=ja&z=16&output=embed&q=${encodeURIComponent(q)}`;
  return `<div class="map">${window.CCB_DEMO ? `<p>${icon('pin')}ここにGoogleマップが表示されます<br><small>デモの中では外部の地図を読み込めません</small></p>` : `<iframe src="${esc(src)}" title="${esc(place(p))}の地図" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`}</div><a class="btn line" style="margin-top:10px" href="${esc(link)}" target="_blank" rel="noopener">${icon('pin')}Google マップで開く</a>`;
}
const empty = (ic, t) => `<div class="empty">${icon(ic)}<p>${t}</p></div>`;
const loading = '<div class="spin"></div><p class="empty" style="padding:0">読み込んでいます</p>';
const avatar = (m, sm) => (/^https:\/\//.test(m.pic || '') ? `<img class="av ${sm ? 'sm' : ''}" src="${esc(m.pic)}" alt="" loading="lazy">` : `<span class="av ${sm ? 'sm' : ''}" aria-hidden="true">${esc((m.name || m.lineName || '?').slice(0, 1))}</span>`);
const find = id => (S.practices || []).find(p => p.id === id) || (S.admin && S.admin.practices.find(p => p.id === id)) || S.extra[id];

/* ---------- 画面 ---------- */
function viewList() {
  if (!S.practices) return loading;
  const up = S.practices.filter(p => p.phase !== 'finished' && p.date >= today()), nx = up.find(p => p.my === 'confirmed' && p.phase !== 'cancelled');
  const [y, m] = S.ym.split('-').map(Number), plan = up.filter(p => p.date.startsWith(S.ym)), nextYm = addMonth(S.ym, 1), later = up.filter(p => p.date.startsWith(nextYm)).length;
  return `<header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span><span class="hb">${syncTag()}${bellBtn()}<button class="${S.sync === '更新中' ? 'turn' : ''}" data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></span></div>
    <h1>次の参加予定</h1>${nx ? `<button class="next" data-a="detail" data-id="${nx.id}"><b>${esc(place(nx))}</b>${when(nx)}</button>` : '<div class="next none"><b>まだありません</b></div>'}</header>${mixed()}${todoBar()}${S.practices.map(offerBox).join('')}${up.filter(p => p.phase === 'cancelled' && p.my === 'confirmed').map(p => `<button class="offer off" data-a="detail" data-id="${p.id}"><b>中止になりました</b><p><b>${esc(place(p))}</b><br>${mdw(p.date)} ${p.start}〜${p.end}${p.reason ? `<br>${esc(p.reason)}` : ''}</p></button>`).join('')}
    ${S.rule.limited ? `<div class="sec"><p class="note" style="margin:0">${RULE(S.rule)}</p></div>` : ''}${calHtml(y, m)}
    <section class="sec">${joinable().length > 1 ? `<button class="btn line jmb" data-a="joinMany">${icon('check')}まとめて参加する</button>` : ''}<h2>${m}月の練習</h2>${plan.length ? `<ul>${plan.map(rowHtml).join('')}</ul>` : empty('cal', S.ym < today().slice(0, 7) ? 'この月の練習はすべて終了しました。<br>日にちを押すと、内容を見られます。' : 'この月の練習はまだありません。')}
    ${later ? `<div class="stack"><button class="btn line" data-a="month" data-n="1" data-top="1">${+nextYm.slice(5)}月の練習を見る(${later}件)</button></div>` : ''}</section>`;
}
/** まとめて申し込める練習。自分がまだ申し込んでいない、募集中のもの */
const joinable = () => (S.rule.limited ? [] : S.practices.filter(p => p.phase === 'open' && p.my === 'none' && !p.rejoinAt));
/** キャンセルを減らすためのひとこと */
const PLEASE = '<p class="note warn"><b>行ける日だけ、選んでください。</b><br>行けなくなったら、<b>前の日まで</b>にキャンセルをお願いします。人数が足りなくなると、練習が中止になることがあります。</p>', WHERE = '申し込んだ練習は、<b>「マイページ」の「これからの参加予定」</b>で見られます。キャンセル待ちは、その上の「キャンセル待ちの練習」に出ます。キャンセルも、そこから練習を開いてできます。';
function rowHtml(p) {
  const off = p.phase === 'cancelled', need = p.min - p.count, short = live(p) && p.decision !== 'held' && need > 0;
  return `<li class="pr ${p.event ? 'ev' : ''} ${off ? 'off' : ''} ${deskOn(p) ? 'dk' : ''}" id="pr-${p.id}"><button class="rw" data-a="detail" data-id="${p.id}">${dateBox(p.date)}<span class="rb">${evb(p)}<b class="pl">${esc(place(p))}</b><span class="wf">${chip(p.start + '〜' + p.end)}<span>${p.fee ? `<b class="num">${Number(p.fee).toLocaleString()}</b>円` : '無料'}</span></span>${titled(p) ? `<span class="v">${esc(titled(p))}</span>` : ''}${off ? '' : faces(p)}<span class="tags">${off ? '' : myTag(p)}${phaseTag(p)}${heldTag(p)}${waitTag(p)}${parkTag(p)}${off ? '' : lateTag(p)}</span>${short ? `<span class="need">${p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています' : `<b>あと${need}人で開催</b><br>締切まで ${countdown(p.decideAt)}`}</span>` : ''}</span>${desk(p) && absent(p.id).length ? `<span class="ab">まだ来ていない人 ${absent(p.id).length}人</span>` : ''}${deskOn(p) ? `<span class="go">${icon('staff')}受付する</span>` : ''}</button></li>`;
}
/** カレンダーの学校名の色と、読み上げる言葉。自分の予定(参加・キャンセル待ち)だけを目立たせる */
function calMark(p) {
  if (p.phase === 'cancelled') return ['off', '中止'];
  if (p.my === 'confirmed') return ['jn', '参加'];
  if (live(p) && p.my !== 'none') return ['wt', MY[p.my][0]];
  return [p.event ? 'ev' : isFull(p) ? 'full_' : '', isFull(p) ? '満員' : '未参加'];
}
/** カレンダーの色の見本 */
const swatch = c => `<i class="sw ${c}"></i>`;
/** 満員(申し込むとキャンセル待ちになる)。中止と終わった練習は含めない */
const isFull = p => live(p) && !p.room;
function calHtml(y, m) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), inMonth = S.practices.filter(p => p.date.startsWith(S.ym));
  let g = [...WD].map((w, i) => `<span class="${wcls(i)}">${w}</span>`).join('') + '<div class="day"></div>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const ds = `${S.ym}-${String(d).padStart(2, '0')}`, l = inMonth.filter(p => p.date === ds), c = `day ${ds < today() ? 'past' : ''} ${ds === today() ? 'today' : ''}`;
    if (l.length) {
      g += `<button class="${c} has" data-a="day" data-d="${ds}" aria-label="${md(ds)} ${l.map(p => `${esc(place(p))} ${calMark(p)[1]}`).join('、')}"><em>${d}</em>${l.slice(0, 2).map(p => `<small class="sc ${calMark(p)[0]} ${p.short.length > 4 ? 'long' : ''}">${esc(p.short)}</small>`).join('')}${l.length > 2 ? `<small>他${l.length - 2}</small>` : ''}</button>`;
    } else g += `<div class="${c}"><em>${d}</em></div>`;
  }
  g += '<div class="day"></div>'.repeat((7 - ((first + days) % 7)) % 7);
  return `<div class="cal" id="cal"><div class="mon"><button class="ib" data-a="month" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button class="ib" data-a="month" data-n="1" aria-label="次の月">${icon('right')}</button></div>
    <div class="grid">${g}</div><div class="legend"><span>${swatch('jn')}参加</span><span>${swatch('wt')}キャンセル待ち</span><span class="lf">満員</span></div></div>`;
}
const planHtml = p => `<button class="plan one" data-a="detail" data-id="${p.id}"><span>${evb(p)}<b class="pl">${esc(place(p))}</b>${when(p)}<span class="tags">${p.phase === 'cancelled' ? phaseTag(p) : myTag(p, true) + heldTag(p)}</span></span>${icon('right')}</button>`;

/* ---------- 運営(受付、メンバー、キャンセル一覧) ---------- */
/** 受付をする練習か。管理者と運営スタッフが今日の練習を開くと、詳細の中に受付が出る */
const desk = p => S.me.staff && p.date === today() && p.phase !== 'cancelled' && p.published !== false;
/** 受付をたたんだか。その日のあいだ、このスマホだけで覚えておく */
const FOLD = 'ccb.fold';
const folded = id => { if (!S.fold) { try { const c = JSON.parse(localStorage.getItem(FOLD)); S.fold = c && c.d === today() ? c.l : []; } catch (e) { S.fold = []; } } return S.fold.includes(id); };
const deskOn = p => desk(p) && !folded(p.id);
const viewStaff = () => `<header class="head"><h1>運営</h1><button class="ib" data-a="stReload" aria-label="最新の情報に更新">${icon('reload')}</button></header>
  <div class="seg" role="tablist">${[['members', 'メンバー'], ['cancels', 'キャンセル一覧']].map(([k, l]) => `<button role="tab" aria-selected="${S.st.mode === k}" data-a="stMode" data-k="${k}">${l}</button>`).join('')}</div><section class="sec"><div id="stf">${loading}</div></section>`;
/** 前に読んだ内容をすぐ出し、裏で最新に入れ替える */
async function loadStaff() {
  const st = S.st, mode = st.mode, ym = st.ym = st.ym || today().slice(0, 7);
  drawStaff();
  try {
    if (mode === 'members') st.members = await call('staff.members');
    else { const d = await call('staff.cancels', { ym }); st.months[ym] = d; if (st.ym === ym) st.cancels = d; }
  } catch (e) { const b = $('#stf'), has = mode === 'members' ? st.members : st.months[ym]; if (has) toast(e.message); else if (b) b.innerHTML = `<p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn line" data-a="stReload">もう一度読み込む</button></div>`; return; }
  if (st.mode === mode) drawStaff();
}
function drawStaff() { const b = $('#stf'); if (b) b.innerHTML = S.st.mode === 'members' ? membersHtml() : cancelsHtml(); }
/** メンバーの並び順。名前順は、ひらがな・カタカナ → 漢字 → 英語 → その他(漢字の読みは分からないので、同じ字で始まる人が隣になる) */
const MSORT = 'ccb.msort', nameGroup = n => (/^[ぁ-ゖァ-ヺー]/.test(n) ? 0 : /^[\u3400-\u9fff々]/.test(n) ? 1 : /^[a-z]/i.test(n) ? 2 : 3), nameKey = m => (m.name || '').normalize('NFKC').trim().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).toLowerCase();
const byName = (a, b) => { const x = nameKey(a), y = nameKey(b); return nameGroup(x) - nameGroup(y) || (x < y ? -1 : x > y ? 1 : 0); };
/* 並び順(MSORT)・キャンセルの数え方(MCAN: 空=全部 / day=当日だけ)・入った順の向き(MJOIN: 空=古い順 / new)・回数の年(S.mYear: 西暦 / all=累計) */
const MCKEY = { day: 'sameDay', after: 'after' }, MCAN = 'ccb.mcan', MJOIN = 'ccb.mjoin', mYear = () => S.mYear || today().slice(0, 4);
/** 「満員のあと」は管理者だけ。運営スタッフには数が届かない */
const mcan = () => { const k = mem.get(MCAN); return k === 'after' && S.tab === 'staff' ? null : k; };
const cnt = m => { const z = { joined: 0, cancels: 0, sameDay: 0, guests: 0, came: 0 }, y = mYear(); return !m.years ? m.count || z : y !== 'all' ? m.years[y] || z : sumCnt(m.years); };
const sumCnt = ys => Object.values(ys).reduce((a, c) => ({ joined: a.joined + c.joined, cancels: a.cancels + c.cancels, sameDay: a.sameDay + c.sameDay, guests: a.guests + (c.guests || 0), came: a.came + (c.came || 0), after: (a.after || 0) + (c.after || 0), afterIn: (a.afterIn || 0) + (c.afterIn || 0) }), { joined: 0, cancels: 0, sameDay: 0, guests: 0, came: 0 });
const memSort = l => {
  const k = mem.get(MSORT), key = k === 'cancel' ? (mcan() ? MCKEY[mcan()] : 'cancels') : k === 'guest' ? 'guests' : 'joined', d = mem.get(MJOIN) ? -1 : 1, c = new Map(l.map(m => [m, cnt(m)[key] || 0])), at = m => m.joinedAt || '9';
  return l.slice().sort((a, b) => (k === 'name' ? 0 : k === 'join' ? (at(a) < at(b) ? -d : at(a) > at(b) ? d : 0) : c.get(b) - c.get(a)) || byName(a, b));
};
const sortSeg = l => {
  const k = mem.get(MSORT) || '', now = today().slice(0, 4), ys = [...new Set([now].concat(l.flatMap(m => Object.keys(m.years || {}))))].sort().reverse(), two = (key, a) => `<div class="seg mst" role="group">${a.map(([v, t]) => `<button aria-selected="${(mem.get(key) || '') === v}" data-a="mSort" data-s="${key}" data-k="${v}">${t}</button>`).join('')}</div>`;
  return `<div class="srt"><b class="lbl">並び順</b><div class="two" role="group" aria-label="並び順">${[['', '参加が多い'], ['cancel', 'キャンセルが多い'], ['guest', 'ゲスト申請が多い'], ['join', '入った順'], ['name', '名前順']].map(([v, t]) => `<button class="chip" aria-pressed="${k === v}" data-a="mSort" data-s="${MSORT}" data-k="${v}">${t}</button>`).join('')}</div>${k === 'cancel' ? two(MCAN, [['', '全部'], ['day', '当日だけ']].concat(S.tab === 'staff' ? [] : [['after', '満員のあと']])) : k === 'join' ? two(MJOIN, [['', '早く入った順'], ['new', '新しい順']]) : ''}<b class="lbl">回数</b><div class="yrs" role="group" aria-label="回数の期間">${ys.map(y => [y, `${y}年`]).concat([['all', '累計']]).map(([v, t]) => `<button class="chip" aria-pressed="${mYear() === v}" data-a="mYear" data-k="${v}">${t}</button>`).join('')}</div></div>`;
};
/** 名簿の2行目。いま選んでいる並び順の数を、太く出す */
const memLine = m => { const c = cnt(m), k = mem.get(MSORT) || '', b = (on, t) => (on ? `<b class="k_">${t}</b>` : t), sub = k === 'cancel' && mcan(), day = sub === 'day'; return `${sub === 'after' ? `<b class="k_">満員のあとにキャンセル ${c.after || 0}回</b>${c.after ? `<br>${c.afterIn ? `そのうち${c.afterIn}回は、席が埋まりました` : '席は、埋まりませんでした'}` : ''}<br>` : ''}${k === 'guest' ? `<b class="k_">ゲスト申請${c.guests || 0}人</b><span class="nw_">(来た人${c.came || 0}人)</span><br>` : ''}${k === 'join' && m.joinedAt ? `<b class="k_">${dy(m.joinedAt)} 入会</b><br>` : ''}${b(k === '', `参加${c.joined}回`)}　${b(k === 'cancel' && !sub, `キャンセル${c.cancels}回`)}${c.sameDay || day ? `<span class="nw_">(${b(day, `当日${c.sameDay}回`)})</span>` : ''}`; };
const dy = t => `${t.slice(0, 4)}年${+t.slice(5, 7)}月${+t.slice(8, 10)}日`;
const roleTag = m => (m.leader ? ' <span class="tag">代表</span>' : '') + (m.dev ? ' <span class="tag">開発者</span>' : m.admin ? ' <span class="tag">管理者</span>' : m.staff ? ' <span class="tag">運営スタッフ</span>' : '');
function membersHtml() {
  const d = S.st.members; if (!d) return loading;
  return `<h2 style="font-size:18px">利用中 <span class="num">${d.list.length}</span>人</h2>${sortSeg(d.list)}${memSort(d.list).map(m => `<div class="plan mv">${avatar(m, 1)}<span><b>${esc(m.name)}${roleTag(m)}</b><span class="sub">${memLine(m)}</span></span></div>`).join('')}<p class="note">回数は、ほかの人に話さないでください。</p>`;
}
/** 詳細の中の受付。前に読んだ内容をすぐ出し、裏で最新に入れ替える */
async function loadDesk() {
  drawDesk();
  try { await flushMarks(); const n = markNo, d = await call('staff.today'); if (n === markNo) S.st.today = d; }
  catch (e) { const b = $('#rcp'); if (S.st.today) toast(e.message); else if (b) b.innerHTML = `<h3>受付</h3><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn line" data-a="deskReload">もう一度読み込む</button></div>`; return; }
  drawDesk();
}
function drawDesk() {
  const b = $('#rcp'); if (!b) return;
  const shut = folded(S.pid); b.className = shut ? 'shut' : '';
  b.innerHTML = `<button class="fold rh" data-a="deskFold" aria-expanded="${!shut}"><h3>受付</h3><span class="tri" aria-hidden="true">▼</span></button>${shut ? '' : deskHtml(S.pid)}`;
}
const nowHm = () => new Date(Date.now() + skew + 9 * 3600000).toISOString().slice(11, 16);
const addMin = (t, n) => { const m = Math.min(1439, +t.slice(0, 2) * 60 + +t.slice(3) + n); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const settled = (d, e) => (d.pay ? !!e.paid : d.checkin && e.arrived);
/** 開始から決めた時間がたっても「来た」がない人。受付を使っていない日に全員が出ないよう、1人でも「来た」がある練習だけで調べる */
function absent(id) {
  const d = S.st.today, p = d && d.practices.find(x => x.id === id); if (!p || !d.checkin || !d.absent || !p.entries.some(e => e.arrived)) return [];
  const t = nowHm(), base = addMin(p.start, d.absent);
  return p.date !== new Date(Date.now() + skew + 9 * 3600000).toISOString().slice(0, 10) ? [] : p.entries.filter(e => !e.arrived && !e.paid && !e.late && t >= base);
}
function deskHtml(id) {
  const d = S.st.today; if (!d) return loading;
  const p = d.practices.find(x => x.id === id); if (!p) return '<p class="sub">この練習の受付はできません。</p>';
  const l = p.entries, use = d.checkin || d.pay, done = use ? l.filter(e => settled(d, e)) : [], rest = l.filter(e => !done.includes(e)), ab = absent(id), cash = l.filter(e => e.paid === 'cash'), open = done.find(e => e.id === S.st.edit);
  const row = e => `<div class="dr"><div class="dn">${avatar(e, 1)}<span><b>${esc(e.name)}</b>${e.guest ? ' <small>ゲスト</small>' : ''}${ab.includes(e) ? '<em class="ab">まだ来ていません</em>' : e.late && !e.arrived ? `<em class="lt_">遅れます${e.note ? '　' + esc(e.note) : ''}</em>` : ''}</span></div>${use ? `<div class="db ${d.checkin && d.pay ? '' : 'few'}">${d.checkin ? `<button class="tgl" data-a="mark" data-e="${e.id}" data-f="arrived" aria-pressed="${e.arrived}">${e.arrived ? icon('check') : ''}来た</button>` : ''}${d.pay ? `<button class="tg cash" data-a="mark" data-e="${e.id}" data-f="cash" aria-pressed="${e.paid === 'cash'}">現金<small class="num">${(e.paid === 'cash' ? e.amount : p.fee).toLocaleString()}円</small></button><button class="tg tick" data-a="mark" data-e="${e.id}" data-f="ticket" aria-pressed="${e.paid === 'ticket'}">チケット</button>` : ''}</div>` : ''}</div>`;
  return `${ab.length ? `<p class="note abs"><b>まだ来ていない人 ${ab.length}人</b><br>${ab.map(e => esc(e.name)).join('、')}</p>` : ''}
    ${done.length ? `<h4>済んだ人 <span class="num">${done.length}</span>人<small>押すと直せます</small></h4><ul class="fg">${done.map(e => `<li><button class="fb" data-a="deskEdit" data-e="${e.id}" aria-expanded="${e === open}"><span class="fa">${avatar(e)}</span><span class="fn">${esc(e.name)}</span>${d.pay ? `<small class="pd ${e.paid}">${e.paid === 'cash' ? '現金' : 'チケット'}</small>` : ''}</button></li>`).join('')}</ul>${open ? `<div class="ed">${row(open)}<button class="lt sm" data-a="deskEdit" data-e="${open.id}">閉じる</button></div>` : ''}` : ''}
    ${rest.map(row).join('') || (l.length ? '<p class="okay">全員済みました</p>' : '<p class="sub" style="padding:12px 0">参加者はいません。</p>')}
    <dl class="sum">${d.checkin ? `<div><dt>来た人</dt><dd>${l.length}人のうち <b class="num">${l.filter(e => e.arrived).length}</b>人</dd></div>` : `<div><dt>参加者</dt><dd><b class="num">${l.length}</b>人</dd></div>`}${d.pay ? `<div><dt>現金 ${cash.length}人</dt><dd><b class="num">${cash.reduce((n, e) => n + e.amount, 0).toLocaleString()}円</b></dd></div><div><dt>チケット</dt><dd><b class="num">${l.filter(e => e.paid === 'ticket').length}</b>人</dd></div>` : ''}</dl>
    ${p.canAdd && p.others.length ? `<button class="fold" data-a="walkOpen" aria-expanded="${!!S.st.walk}">当日に来た人を追加${icon('right')}</button>${S.st.walk ? `<label class="f" style="margin-top:0"><span><small>メンバーだけ。空きがあるとき</small></span><select id="wk-${p.id}"><option value="">選ぶ</option>${p.others.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="walkIn" data-id="${p.id}">参加者に追加する</button></div>` : ''}` : ''}${use ? '<p class="sub" id="mstat" role="status" style="margin-top:14px">押すと、自動で保存します。</p>' : ''}`;
}
/** 受付は続けて押すので、画面を先に変え、少し間が空いたらまとめて保存する */
let markNo = 0, marks = new Map(), markTimer, marking = Promise.resolve();
const mstat = t => { const e = $('#mstat'); if (e) e.textContent = t; };
function flushMarks() {
  clearTimeout(markTimer);
  if (!marks.size) return marking;
  const send = [...marks].map(([id, v]) => ({ id, ...v })); marks = new Map(); mstat('保存しています…');
  marking = marking.then(() => call('staff.mark', { marks: send })).then(() => { if (!marks.size) mstat('保存しました'); }, e => { toast(`保存できませんでした。${e.message}`); S.st.today = null; if ($('#rcp')) call('staff.today').then(d => { S.st.today = d; drawDesk(); }, () => mstat('保存できませんでした。更新してください')); });
  return marking;
}
function cancelsHtml() {
  const st = S.st, d = st.months[st.ym], [y, m] = (st.ym || today().slice(0, 7)).split('-').map(Number), adm = S.me.admin, F = [['all', '全部'], ['same_day', '当日'], ['noshow', '来なかった']];
  const top = `<div class="mon"><button class="ib" data-a="stMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button class="ib" data-a="stMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div>`;
  if (!d || d.ym !== st.ym) return top + loading;
  const l = d.list.filter(x => st.filter === 'all' || x.type === st.filter), period = d.days % 30 ? `${d.days}日` : `${d.days / 30}か月`;
  return `${top}<div class="chips three">${F.map(([k, t]) => `<button class="chip" data-a="stFilter" data-k="${k}" aria-pressed="${st.filter === k}">${t}<small class="num">${k === 'all' ? d.list.length : d.list.filter(x => x.type === k).length}件</small></button>`).join('')}</div>
    ${l.map(x => `<div class="cx"><div class="ch">${adm && x.memberId && !x.guest ? `<button class="nm" data-a="toMember" data-id="${x.memberId}">${esc(x.name)}</button>` : `<b class="nm">${esc(x.name)}</b>`}${x.guest ? tag('', 'ゲスト') : ''}${x.type === 'same_day' ? tag('cancelled', '当日') : x.type === 'noshow' ? tag('cancelled', '来なかった') : x.type === 'admin' ? tag('', '管理者が取り消し') : ''}</div>
      <button class="pn" data-a="detail" data-id="${x.practiceId}"><b>${esc(x.title)}</b> ${mdw(x.date)}</button>
      ${x.type === 'noshow' ? '' : `<p><span class="sub">理由</span> ${x.reason ? `<b>${esc(x.reason)}</b>` : '<span class="sub">答えていません</span>'}</p><p class="sub">${dt(x.at)} にキャンセル</p>`}
      ${x.type === 'same_day' || x.type === 'noshow' ? `<p class="sub">${x.excused ? '回数に数えていません' : `最近${period}で ${x.count}回(来なかった分を含む)`}</p>` : ''}${adm && x.type === 'same_day' && !x.guest ? `<button class="lt sm" data-a="stExcuse" data-c="${x.id}" data-on="${x.excused ? '' : 1}">${x.excused ? '数えるように戻す' : '急病などのため、回数に数えない'}</button>` : ''}</div>`).join('') || empty('check', 'この月の記録はありません。')}`;
}
/** 1か月分の予定を1つの文にまとめる */
function monthText(ym) {
  const l = S.admin.practices.filter(p => p.date.startsWith(ym) && p.date >= today() && p.published && !['cancelled', 'finished'].includes(p.phase)), base = Number(S.admin.settings.defaultFee), opens = l.every(p => p.phase === 'before') ? [...new Set(l.map(p => p.openAt))] : []; // 全部が同じ日時に始まるときだけ書く
  if (!l.length) return '';
  return `【${S.me.circle}】${+ym.slice(5)}月の予定\n\n${l.map(p => `${+p.date.slice(5, 7)}/${+p.date.slice(8)}(${WD[wd(p.date)]}) ${place(p)} ${p.start}〜${p.end}${p.event ? ' 大会' : ''}${p.fee !== base ? ` ${p.fee ? p.fee.toLocaleString() + '円' : '無料'}` : ''}`).join('\n')}\n\n参加費 ${base.toLocaleString()}円${l.some(p => p.fee !== base) ? '(金額を書いた日を除く)' : ''}${opens.length === 1 ? `\n募集開始 ${dt(opens[0])}` : ''}\n参加の申し込みはアプリから`;
}
function sheetMonth(ym) {
  S.mYm = ym; const t = monthText(ym);
  openSheet('予定をLINEで送る', `<div class="mon"><button class="ib" data-a="mMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${+ym.slice(0, 4)}年 <span class="num">${+ym.slice(5)}</span>月</h2><button class="ib" data-a="mMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div>${t ? `<p class="note memo" id="mtext">${esc(t + appUrl())}</p><div class="stack">${share('LINEで送る', t, '')}<button class="btn line" data-a="mCopy">文をコピーする</button></div>` : empty('cal', 'この月に、これからの練習はありません。')}`);
}

/* ---------- 使い方 ---------- */
function viewHelp() {
  if (!S.practices) return loading;
  const per = S.sameDayDays % 30 ? `${S.sameDayDays}日` : `${S.sameDayDays / 30}か月`, q = (t, l, open) => `<details class="qa" ${open ? 'open' : ''}><summary>${t}</summary><ol>${l.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ol></details>`;
  /** できることの一覧。[見出し, [内容…]] を並べる */
  const can = (t, l) => `<details class="qa can"><summary>${t}</summary>${l.map(([h, x]) => `<h3>${h}</h3><ul>${x.filter(Boolean).map(v => `<li>${v}</li>`).join('')}</ul>`).join('')}</details>`;
  /** ここから先はだれに見えるかを、帯で示す */
  const band = (cls, ic, t, sub) => `</section><section class="hs ${cls}"><div class="hb_">${icon(ic)}<div><h2>${t}</h2><p>${sub}</p></div></div>`;
  return `<header class="head"><h1>使い方</h1></header><section class="hs all">${S.me.staff ? `<div class="hb_">${icon('people')}<div><h2>みんなの使い方</h2><p>全員に見えます</p></div></div>` : ''}
    ${contactHtml()}
    ${can('CCB練習募集でできること', [['練習に申し込む', ['カレンダーで、いつ・どこで練習があるか見る', '参加とキャンセルを、ボタンを押すだけでする', 'だれが参加するか、あと何人入れるか見る', '参加する練習を、Googleカレンダーに追加する', '学校の地図を見る']], ['満員のとき', ['キャンセル待ちに並ぶ', 'キャンセルで空きが出たら、メールなどでお知らせを受け取る']], ['当日や、そのほか', ['遅れるときに、ひとことを添えて知らせる', S.guestMax ? '友だちをゲストとして申請する' : '', '自分の予定と、これまでの参加を見る']]])}
    ${q('練習に参加する', ['「練習」で、参加したい練習を押します。参加する人の名前と地図も見られます。', '下の<b>「参加する」</b>を押します。', '確認の画面で、もう一度「参加する」を押すと決まりです。'])}
    ${q('キャンセル待ちをやめる', ['「マイページ」の<b>「キャンセル待ちの練習」</b>で、「待ちをやめる」を押します。練習を開いても、やめられます。', '「時間を決める」を押すと、その時間まで空きがなければ、自動でやめます。やめたことは、ベルに出ます。', 'やめると順番はなくなります。キャンセルの回数には入りません。'])}
    ${q('だれが参加して、だれがキャンセルしたか見る', ['練習を開くと、参加者の下に<b>「履歴」</b>があります。押すと開きます。終わった練習でも見られます。', '名前と日時だけが出ます。キャンセルの理由は、管理者と運営スタッフだけに見えます。'])}
    ${q('まとめて参加する', ['「練習」のカレンダーの下の<b>「まとめて参加する」</b>を押します。', '行ける日に印を付けて、確認の画面で申し込みます。満員の練習は、キャンセル待ちになります。', '行けなくなったら、<b>前の日まで</b>にキャンセルをお願いします。', WHERE])}
    ${q('お知らせを見る', ['「練習」の上のベルに、席の案内、中止、ゲストの結果が出ます。', S.alien ? '宇宙人のお手紙も出ます。いらないときは、ベルの中の印を外してください。' : ''].filter(Boolean))}
    ${q('遅れて行くとき', ['参加が決まった練習を開き、<b>「遅刻します」</b>を押します。前の日からでも押せます。', 'ひとことを書けます。書かなくてもかまいません。みんなに見えます。', 'あとから直したり、取り消したりできます。'])}
    ${q('参加をやめる', ['その練習の<b>「参加をキャンセルする」</b>を押します。', '待っている人がいるときは、次の人に自動で案内します。グループへの連絡はいりません。', S.rejoinMinutes ? `一度やめると、${S.rejoinMinutes}分間は同じ練習に申し込めません。` : ''])}
    ${q('満員のとき(キャンセル待ち)', ['<b>「キャンセル待ちに登録」</b>を押すと、順番に並びます。', 'キャンセルで空きが出たら、待っている順に案内します。アプリを開くと、黄色い画面で大きく出ます。', `<b>「参加する」か「参加しない」</b>を選んでください。${waitText()}`, '「マイページ」でメールを登録しておくと、順番が来たときに届きます。'])}
    ${q('人数が足りないとき', ['練習ごとに、最低人数があります。', `決まった時間までに集まらないと、自動で中止になります。ふつうは<b>前の日の${S.decideTime}</b>ですが、練習によって違います。残り時間は練習の一覧に出ます。`, '中止になった練習は、灰色で「中止」と出ます。'])}
    ${q('当日のキャンセル', ['練習の日の0時からは「当日キャンセル」になります。', S.sameDayLimit > 0 ? `連絡なしの欠席と合わせて${per}で${S.sameDayLimit}回になると、しばらくは当日に空きがあるときだけ参加できます。期間が過ぎると、自動で元に戻ります。` : '', '急病など、ご事情があるときは管理者に伝えてください。'])}
    ${S.guestMax ? q('友だちを連れてくる(ゲスト)', ['練習を開き、参加者の下の<b>「ゲストを申請する」</b>を押します。', '管理者が承認すると、参加になります。満員のときはキャンセル待ちに入ります。', '承認されたかどうかは、<b>「マイページ」の「自分が呼んだゲスト」</b>で見られます。', `1回の練習につき、1人${S.guestMax}名までです。`]) : ''}
    ${q('メールで知らせを受け取る', ['「マイページ」でメールアドレスを登録します。', 'キャンセルが出て順番が来たときや、参加予定の練習が中止になったときに届きます。', '確認のメールが届かないときは、迷惑メールの中を見てください。'])}
    ${q('ホーム画面に置く', ['下のボタンを押すと、SafariやChromeでCCBが開きます。<span class="stack" style="display:block"><button class="btn line" data-a="homeOpen">ブラウザで開く</button></span>', '開いた画面の案内のとおりに、<b>共有ボタン</b>から<b>「ホーム画面に追加」</b>を押します。', '次からは、ホーム画面のアイコンで開けます。最初と30日ごとに、LINEのログインがあります。'])}
    ${S.friendUrl ? q('公式LINEを友だち追加する', [`<a class="btn line" href="${esc(S.friendUrl)}" target="_blank" rel="noopener">友だち追加する</a>`, '公式LINEのトークの下にあるメニューから、このアプリをすぐ開けます。', 'LINEのお知らせを受け取るには、友だち追加が必要です。']) : ''}
    ${q('退会する', ['しばらく来られないだけなら、そのままで大丈夫です。', 'やめるときは、「マイページ」のいちばん下の「退会する」を押します。', 'LINEグループは、ご自分で退出してください。'])}
    ${q('Googleカレンダーに追加する', ['参加が決まった練習を開いて、<b>「Googleカレンダーに追加」</b>を押します。', 'Googleカレンダーが開いたら、「保存」を押します。', 'キャンセルや中止、時間の変更は、カレンダーには伝わりません。ご自分で直してください。'])}
    ${S.alien ? q('宇宙人を育てる', ['下のメニューの<b>「宇宙人」</b>から始められます。やらなくても、練習の申し込みには関係ありません。', ...ALHOW]) : ''}
    ${q('色の見分け方', [`カレンダーの学校名が ${swatch('jn')} 緑は参加、${swatch('wt')} 黄色はキャンセル待ちです。`, '学校名の文字が<b class="lf">オレンジ</b>の日は満員です。申し込むとキャンセル待ちになります。', '灰色で線が引いてある日は中止です。', '<b class="lv">紫の文字</b>は大会の日です。参加費がいつもと違うことがあります。', '赤い丸は今日です。', '<b>ピンクの丸</b>は、遅れて来る人です。', '下のメニューは、画面を横になぞっても切り替えられます。'])}
    ${otherHtml()}
    ${S.me.staff ? `${band('stf_', 'staff', '運営スタッフの使い方', '運営スタッフと管理者だけに見えます')}
    ${can('運営スタッフができること', [['当日', ['来た人と、現金・チケットを記録する', '急に来たメンバーを追加する', 'ほかの人の「遅れます」を付ける', 'まだ来ていない人を確かめる']], ['メンバーのこと', ['参加とキャンセルの回数を見る', 'キャンセル一覧で、理由を見る']]])}
    ${q('今日の受付をする', ['練習の日は、その練習に<b>「受付する」</b>と出ます。押して開くと、上のほうで受付ができます。',  '来た人の「来た」を押します。「現金」か「チケット」を押すと、上に小さく並びます。', '直すときは、上のアイコンを押します。', '急に来たメンバーは、「当日に来た人を追加」から入れられます。', '<b>「受付」</b>の字を押すと、閉じたり開いたりできます。その日は、開き直しても閉じたままです。', '電話などで遅刻の連絡があった人は、「参加」のアイコンを押すと「遅れます」が付きます。もう一度押すと消えます。', '開始から時間がたっても「来た」がない人は、「まだ来ていません」と出ます。1人でも「来た」を押した日だけ出ます。'])}
    ${q('当日の運営になる', ['練習を開いて、「当日の運営」の<b>「私がやります」</b>を押します。2人までです。', '名前は、メンバーみんなに見えます。受付と参加費の担当です。', '管理者が参加する日は、押さなくても大丈夫です。', '参加をキャンセルすると、運営からも外れます。'])}
    ${S.me.admin ? '' : q('メンバーを見る', ['下の「運営」→「メンバー」で、名前と参加・キャンセルの回数を見られます。', '<b>回数は、ほかの人に話さないでください。</b>'])}
    ${q('キャンセルした人を見る', [S.me.admin ? '「管理」→「メンバー」→「キャンセル一覧」で、月ごとに見られます。' : '下の「運営」→「キャンセル一覧」で、月ごとに見られます。', '<b>理由や回数は、ほかの人に話さないでください。</b>体調や家の事情が書かれていることがあります。'])}` : ''}
    ${S.me.admin ? `${band('adm_', 'tool', '管理者の使い方', '管理者だけに見えます')}
    ${can('管理者ができること', [['練習を作る・変える', ['何日分もまとめて作る', '編集、中止、まとめて削除', '1か月の予定をLINEで送る', '人数が足りないとき、開催するか決める']], ['メンバー', ['はじめての人が、使えるように承認する', 'ゲストの申請を承認する。これまでの申請も見る', '使うのを止めたり、また使えるようにしたりする', '参加とキャンセルの回数、キャンセルの理由を見る', '当日キャンセルが多い人を、しばらく事前予約できないようにする(当日に空きがあれば参加できる)', '運営スタッフや管理者を決める']], ['自動でしてくれること', ['キャンセルで空きが出たら、待っている人に順番に案内する', '人数が足りないとき、前の日に中止にする', S.sameDayLimit > 0 ? `当日キャンセルが${S.sameDayDays}日で${S.sameDayLimit}回になった人は、しばらく事前予約できなくなる` : '', 'キャンセルや申請を、メールやLINEで知らせる']]])}
    ${q('練習をまとめて作る', ['「管理」→「練習」→<b>「練習を作成」</b>を押します。', 'カレンダーで日にちを押します。何日でも選べます。', '時間、学校、参加費を選びます。選んだ日の全部に入ります。ボタンにない時間は、<b>「自由に入力」</b>で決められます。', '時間や学校がちがう日があるときは、<b>「時間や学校がちがう日も作る」</b>を押して、次の日にちを選びます。', '下の<b>「確認・修正する」</b>で一覧を見て、1件ずつ「直す」「消す」ができます。重なっている練習は赤く出ます。', '途中でアプリを閉じても、同じスマホなら続きから作れます。', '募集開始の日時を入れて、「まとめて作成」を押します。', '「予定をLINEで送る」で、1か月分の予定をグループに送れます。'])}
    ${S.guestMax ? q('ゲストの申請に答える', ['「管理」→「練習」→<b>「ゲストの申請一覧」</b>を開きます。上のベルの「申請を見る」からも開けます。', '「承認する」か「承認しない」を押すと、申請した人に結果が届きます。', '終わった申請も、90日前まで下に残ります。']) : ''}
    ${q('運営スタッフを決める', ['「管理」→「メンバー」→ その人 →<b>「運営スタッフにする」</b>を押します。', '受付と、メンバーの一覧(名前と回数)、キャンセル一覧(理由と回数)を使えるようになります。メールアドレスは見えません。', 'ゲスト申請やキャンセルのお知らせは、運営スタッフには届きません。', '練習の作成、承認、「来なかった」の記録は、管理者だけができます。'])}
    ${q('キャンセルが出たとき', ['次の人への案内は、アプリが自動でします。', 'お知らせは、上のベルの印からいつでも見返せます。送ったメールとLINEもそこで見られます。', '急ぐときは、赤い帯を押して「連絡する」からLINEを送ってください。', '電話などで返事をもらったら、「代わりに参加」「代わりに断る」を押します。'])}
    ${q('記録と統計を見る', ['「管理」→「練習」→<b>「記録と統計」</b>を押します。見えるのは、管理者だけです。', '<b>記録</b>: 今までの練習が全部並びます。学校や人で選べます。押すと、参加した人、満員までの時間、キャンセル待ち、お金などが出ます。', '<b>統計</b>: 練習、学校と区、中止、メンバー、お金を、年ごとか累計で見られます。中止の練習は、平均や埋まり具合には入れていません。', '<b>ヒント</b>: 記録がたまると、気づいたことが言葉で出ます。', '<b>覚え書き</b>: サークルの代表だけが書けます。代表は「管理」→「メンバー」→ その人 →「サークルの代表にする」で決めます(管理者の中から1人)。'])}
    ${q('運営の人と、預かったお金を見る', ['「管理」→「練習」→<b>「運営と、預かったお金の記録」</b>で、月ごとに見られます。', '運営の人は、練習を開いて「運営の人を選ぶ」で決めます。終わったあとでも直せます。', '金額は、受付で「現金」を押した分です。'])}
    ${q('中止にする時間を変える', ['作るときに、「前の日」「当日」「中止にしない」から選べます。', '1件だけ変えるときは、一覧の「直す」か、作ったあとの「練習内容を編集」で日時を入れます。', '中止のお知らせをメールやLINEで送るかは、「管理」→「設定」→「メンバーへのお知らせ」で選べます。'])}
    ${q('人数が足りなくても開催する・中止にする', ['「練習」でその練習を開き、下の「管理者の操作」を使います。', '「人数に関わらず開催する」を押すと、自動で中止になりません。'])}
    ${q('来なかった人を記録する', ['練習が始まってから、その練習を開き、下の「参加者を直す」を押します。終わった練習は、カレンダーの日にちから開けます。', '名前の横の<b>「来なかった」</b>を押します。もう一度押すと取り消せます。'])}
    ${q('当日参加のみにする・解除する', ['「管理」→「メンバー」→ その人を開きます。', '期間を選ぶと、終わりの日に自動で戻ります。途中でも解除できます。', '急病などの当日キャンセルは、記録の下で「回数に数えない」にできます。'])}
    ${q('学校の順番と、初期値の変え方', ['学校は、よく使う順に自動で並びます。同じ回数なら、最近使った学校が上です。', '参加費、定員、時間のボタンなどは「管理」→「設定」で変えられます。', '「会場」で「駐車場なし」に印を付けると、練習の一覧に出ます。', '「使い方」に出す問い合わせ先も、「設定」で変えられます。'])}` : ''}${verHtml()}</section>`;
}

/** 問い合わせ先。名前とLINEのリンクは「管理」→「設定」で入れる。GitHubのファイルには書かない */
function contactHtml() {
  const c = S.contact || {}, who = c.name ? `管理者の<b>${esc(c.name)}</b>` : c.url ? '管理者' : 'LINEグループか、管理者', l = x => `<li>${x}</li>`;
  return `<details class="qa ct" open><summary>困ったとき・問い合わせ</summary><p>${who}に連絡してください。</p><ul>${l('使い方がわからない、ボタンが押せない')}${l('急病などで、事情を伝えたい')}</ul><p>練習の日の受付や参加費のことは、その練習を開くと出る<b>「当日の運営」</b>の人へどうぞ。</p>${c.url ? `<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">${c.name ? `${esc(c.name)}に` : ''}LINEする</a>` : ''}<p>画面の写真(スクリーンショット)があると、早くわかります。</p><p class="note">参加・キャンセル・遅刻は、連絡しなくてもアプリのボタンでできます。</p></details>`;
}

/** ほかのサークルへの案内。連絡先は開発者(問い合わせ先をほかの人に変えても、ここは変わらない) */
function otherHtml() {
  const o = S.other; if (!o || !o.name) return '';
  return `<details class="qa" id="oc"><summary>このアプリをほかのサークルで使いたい方へ</summary><p>このアプリは、${esc(o.name)}が作りました。</p><p>「うちのサークルでも使いたい」という方は、お気軽に連絡してください。</p>${o.url ? `<a class="btn" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.name)}にLINEする</a>` : ''}<p class="sub" style="margin:12px 0 18px">サークルの名前と、だいたいの人数を教えてください。</p></details>`;
}

/** 返事を待つ時間。「設定」の時間と連動する */
const waitText = () => `順番が来たら、<b>${S.offerHours}時間以内</b>(当日は<b>${S.offerHoursSameDay}時間以内</b>)に返事をしてください。過ぎると次の人に回ります。`;
/* 「この時間まで空きがなければ、待ちをやめる」の選び方。at が空 = 練習が始まるまで */
const stopPick = p => {
  const now = jst().slice(0, 16), st = `${p.date} ${p.start}`, cur = p.myStop || '', l = [['', '練習が始まるまで待つ'], [shiftT(p.date, '21:00', -24), ''], [shiftT(p.date, p.start, -3), '']].filter(([v]) => !v || (v > now && v < st)), own = cur && !l.some(([v]) => v === cur);
  return `<fieldset class="pick stp"><legend>いつまで待ちますか?<small>この時間まで空きがなければ、自動でやめます</small></legend>${l.map(([v, t]) => `<label><input type="radio" name="stop" value="${v}" ${!own && v === cur ? 'checked' : ''}><span>${t || `${dt(v)} まで`}</span></label>`).join('')}<label><input type="radio" name="stop" value="own" ${own ? 'checked' : ''}><span>自分で決める</span></label></fieldset><label class="f" id="stop-f" ${own ? '' : 'hidden'}><span>日にちと時間</span><input id="stop-at" type="datetime-local" min="${now.replace(' ', 'T')}" max="${st.replace(' ', 'T')}" value="${(own ? cur : shiftT(p.date, p.start, -3) > now ? shiftT(p.date, p.start, -3) : st).replace(' ', 'T')}"></label>`;
};
const stopVal = () => { const r = ($('[name=stop]:checked') || {}).value || ''; if (r !== 'own') return r; const v = val('stop-at').replace('T', ' '); if (!v) throw new Error('日にちと時間を入れてください。'); return v; };
const stopText = p => (p.myStop ? `${dt(p.myStop)} まで待ちます` : '練習が始まるまで待ちます');
/** お知らせがどれも届かない人に、アプリで確かめてもらう */
const noReach = d => ((d.offerMail !== false && d.email) || (d.lineOn && d.offerLine) ? '' : '<p class="note warn"><b>今は、キャンセル待ちのお知らせが届きません。</b><br>アプリを開いて確認してください。</p>');
function viewMe() {
  const d = S.page; if (!d) return loading;
  const more = (l, f, none) => (l.length ? `<ul class="hist">${l.slice(0, 30).map(f).join('')}</ul>${l.length > 30 ? '<p class="sub">新しい30件を表示しています</p>' : ''}` : `<p class="sub" style="padding:12px 0">${none}</p>`);
  const past = d.joined.filter(e => e.phase === 'finished'), coming = d.joined.filter(e => !['finished', 'cancelled'].includes(e.phase)).reverse();
  const line = e => `<li><button class="hl" data-a="detail" data-id="${e.id}"><span><b>${esc(e.venue)}</b><span>${mdw(e.date)}</span>${chip(e.time)}</span>${icon('right')}</button></li>`;
  const waits = (S.practices || []).filter(p => live(p) && (p.my === 'waiting' || p.my === 'offered'));
  const gs = d.guests || [], gr = g => `<li class="gm"><div><b class="gn">${esc(g.name)}さん</b>${guestTag(g.state)}<button class="hl" ${g.practiceId ? `data-a="detail" data-id="${g.practiceId}"` : 'disabled'}><span><span>${esc(g.venue)}</span><span>${mdw(g.date)} ${esc(g.time)}</span></span>${g.practiceId ? icon('right') : ''}</button>${g.on ? `<button class="lt sm" data-a="askGuestOff" data-g="${g.id}" data-n="${esc(g.name)}" data-id="${g.practiceId}">取り消す</button>` : ''}</div></li>`;
  const now = gs.filter(g => g.on).sort((a, b) => (a.date < b.date ? -1 : 1)), old = gs.filter(g => !g.on);
  return `<header class="head"><h1>マイページ</h1></header><div class="me">${avatar(S.me)}<div><b>${esc(S.me.name)}</b><span class="sub">LINE: ${esc(S.me.lineName)}</span><div class="tags" style="margin-top:6px">${tag('confirmed', MSTAT[S.me.status], 'check')}${S.me.leader ? tag('', '代表') : ''}${S.me.dev ? tag('', '開発者') : S.me.admin ? tag('', '管理者') : S.me.staff ? tag('', '運営スタッフ') : ''}</div></div></div>
    ${d.rule.limited ? `<div class="sec"><p class="note" style="margin:0">${RULE(d.rule)}</p></div>` : ''}
    ${waits.length ? `<section class="sec"><h2>キャンセル待ちの練習</h2>${waits.map(p => `<div class="wtc">${planHtml(p)}<p class="sub">${p.my === 'offered' ? '席が空きました。「練習」で返事をしてください。' : stopText(p)}</p>${p.my === 'offered' ? '' : `<div class="two"><button class="btn line s" data-a="waitStop" data-id="${p.id}">時間を決める</button><button class="btn line s" data-a="askCancel" data-id="${p.id}">待ちをやめる</button></div>`}</div>`).join('')}</section>` : ''}
    <section class="sec"><h2>これからの参加予定</h2>${more(coming, line, '参加予定の練習はありません。')}</section>
    ${d.guests && (S.guestMax || gs.length) ? `<section class="sec"><h2>自分が呼んだゲスト</h2>${more(now, gr, '今はいません。練習を開いて「ゲストを申請する」から申請できます。')}${old.length ? `<details class="rec"><summary>終わった申請(${old.length}件)</summary>${more(old, gr, '')}</details>` : ''}</section>` : ''}
    <section class="sec"><h2>お知らせ</h2><form data-f="email"><p class="sub">アドレスは、管理者だけに見えます。</p>
    <label class="f"><span>メールアドレス</span><input id="em-mail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="100" value="${esc(d.email)}" placeholder="登録していません"></label><p class="err" role="alert"></p><div class="stack"><button class="btn line">${d.email ? '変更を保存' : '登録する'}</button></div></form>
    ${((c, k, t, h) => `<h3 class="h">メールで受け取るもの</h3>${d.email ? '' : '<p class="note warn">先に、上でメールアドレスを登録してください。</p>'}${c('mail', d.offerMail !== false, 'キャンセル待ちの席が空いた')}${d.offMailOn === false ? '' : c('off', d.offMail !== false, '参加予定の練習が中止になった')}${S.guestMax ? c('guest', d.guestMail !== false, 'ゲストの申請の結果') : ''}${d.lineOn ? `<h3 class="h">LINEで受け取るもの</h3>${c('line', d.offerLine, 'キャンセル待ちの席が空いた', '公式LINEを友だち追加した人に届きます。届かないこともあるので、メールもおすすめです')}` : ''}`)((id, on, t, h) => `<label class="chk"><input type="checkbox" id="pf-${id}" data-c="pref" ${on ? 'checked' : ''}><span>${t}${h ? `<small>${h}</small>` : ''}</span></label>`)}<p class="sub" style="margin-top:12px">どのお知らせも、「練習」の上のベルには必ず出ます。</p><div id="pf-none">${noReach(d)}</div>${S.offerHours ? `<p class="sub" style="margin-top:12px">${waitText()}</p>` : ''}</section>
    <section class="sec"><details class="rec"><summary>参加した練習(${past.length}回)</summary>${more(past, line, 'まだありません。')}</details><details class="rec"><summary>キャンセルした練習</summary>${more(d.records, line, 'ありません。')}</details>${S.alien && mem.get(HIDE) ? '<button class="lt sm" data-a="alShow">宇宙人をメニューに出す</button>' : ''}<button class="lt quit" data-a="leave">退会する</button></section>`;
}

/* ---------- 宇宙人 ---------- */
// 宇宙人の絵は、会った分だけGoogle側から届く。まだ会っていない子の絵や名前は、このファイルには書かない
/*ART*/ // art/build.py で作る。ここは手で直さない
const EGG = {"ok":"72,72|3a3540,edf8f9,b3d1d4,d8f0f2,ffffff,d5e1ea,f0cf98,d9ae6c,e0dde6,b9b4c7,9e98af,f6d365|-1184A8-62A12-58A4B7CA4-55A2B13CA2-53A2B6D6B3CA2-51A2B4D13CA2-49A2B4D15CA2-48A2B3D14CDCA2-47A2B3D16C3A2-46AB4D4A2DA3DA2D4C3A-45A2B3D4AE2AE3AE2AD3C3A2-44A2B2D5AE2AE3AE2AD3C3A2-44AB3D5AEFAE2FAEFAD4C3A-43A2B3D6AEAE2FAEAD5C3A2-42A2D9AEAE2FAEAD5C3A2-42A2D10A7D6C3A2-42A2C10AG4HAC9A2-42AC11AG4HAC10A-42AC12A5C11A-41A32-37A9I16J2K2A9-32A5I23J7K2A5-28A3K5I23J4K8A3-25A3K6I8J18K10A3-23A2K8I2J24K12A2-22A2K8J26K12A2-21A2K4A4KI2J6A2J10A2J5K4A4K4A2-20A2K3A2L2A2I3J4AEA2J8AEA2J3K4A2L2A2K3A2-20A2K3A2L2A2I3J4A4J8A4J3K4A2L2A2K3A2-20A2K3A2L2A2I3J4A4J8A4J3K4A2L2A2K3A2-20A2K4A4J2I2J5A2J10A2J5K4A4K4A2-21A2K5J34K7A2-22A2K8J13AJ2AJ12K9A2-23A2K10J11A2J10K11A2-25A2K16J10K16A2-27A2K40A2-29A3K36A3-32A4K30A4-36A5K24A5-40A10K10A10-45A24-47A2-10A2-10A2-46A2-10A2-10A2-45A2-11A2-11A2-44A2-11A2-11A2-43A2-12A2-12A2-42A2-12A2-12A2-41A2-13A2-13A2-40A2-13A2-13A2-55A2","happy":"72,72|3a3540,edf8f9,b3d1d4,d8f0f2,ffffff,d5e1ea,f0cf98,d9ae6c,e0dde6,b9b4c7,9e98af,f6d365,e0564a|-1184A8-62A12-58A4B7CA4-55A2B13CA2-53A2B6D6B3CA2-51A2B4D13CA2-49A2B4D15CA2-48A2B3D14CDCA2-47A2B3D16C3A2-46AB4D4A2DA3DA2D4C3A-45A2B3D4AE2AE3AE2AD3C3A2-44A2B2D5AE2AE3AE2AD3C3A2-44AB3D5AEFAE2FAEFAD4C3A-43A2B3D6AEAE2FAEAD5C3A2-42A2D9AEAE2FAEAD5C3A2-42A2D10A7D6C3A2-42A2C10AG4HAC9A2-42AC11AG4HAC10A-42AC12A5C11A-41A32-37A9I16J2K2A9-32A5I23J7K2A5-28A3K5I23J4K8A3-25A3K6I8J18K10A3-23A2K8I2J24K12A2-22A2K8J26K12A2-21A2K4A4KI2J25K4A4K4A2-20A2K3A2L2A2I3J5A2J10A2J4K4A2L2A2K3A2-20A2K3A2L2A2I3J4AJ2AJ8AJ2AJ3K4A2L2A2K3A2-20A2K3A2L2A2I3J3AJ4AJ6AJ4AJ2K4A2L2A2K3A2-20A2K4A4J2I2J24K4A4K4A2-21A2K5J16A4J14K7A2-22A2K8J13AM2AJ12K9A2-23A2K10J10AM2AJ9K11A2-25A2K16J4A2J4K16A2-27A2K40A2-29A3K36A3-32A4K30A4-36A5K24A5-40A10K10A10-45A24-47A2-10A2-10A2-46A2-10A2-10A2-45A2-11A2-11A2-44A2-11A2-11A2-43A2-12A2-12A2-42A2-12A2-12A2-41A2-13A2-13A2-40A2-13A2-13A2-55A2","sad":"72,72|3a3540,edf8f9,b3d1d4,d8f0f2,f6cfa2,b9834f,ffffff,d5e1ea,f0cf98,d9ae6c,e0dde6,b9b4c7,9e98af,f6d365|-1184A8-62A12-58A4B7CA4-55A2B13CA2-53A2B6D6B2A5-50A2B4D10A2E3A3-47A2B4D11AE4AEA3-45A2B3D12AE3AEFE2A3-42A2B3D13A2E2AE4AEA2-41AB4D4A2DA3DA2DA3E5AE2A2-39A2B3D4AG2AG3AG2ADA3E3AE3A2-39A2B2D5AG2AG3AG2AD3A5E3A-40AB3D5AGHAG2HAGHAD4C2A6-39A2B3D6AGAG2HAGAD5C3A4-40A2D9AGAG2HAGAD5C3A2-42A2D10A7D6C3A2-42A2C10AI4JAC9A2-42AC11AI4JAC10A-42AC12A5C11A-41A32-37A9K16L2M2A9-32A5K23L7M2A5-28A3M5K9A2K8A2K2L4M8A3-25A3M6K7A2L12A2L3M10A3-23A2M8K2L24M12A2-22A2M8L26M12A2-21A2M4A4MK2L6A2L10A2L5M4A4M4A2-20A2M3A2N2A2K3L4AGA2L8AGA2L3M4A2N2A2M3A2-20A2M3A2N2A2K3L4A4L8A4L3M4A2N2A2M3A2-20A2M3A2N2A2K3L4A4L8A4L3M4A2N2A2M3A2-20A2M4A4L2K2L5A2L10A2L5M4A4M4A2-21A2M5L34M7A2-22A2M8L29M9A2-23A2M10L11A2L10M11A2-25A2M16L3AL2AL3M16A2-27A2M40A2-29A3M36A3-32A4M30A4-36A5M24A5-40A10M10A10-45A24-47A2-10A2-10A2-46A2-10A2-10A2-45A2-11A2-11A2-44A2-11A2-11A2-43A2-12A2-12A2-42A2-12A2-12A2-41A2-13A2-13A2-40A2-13A2-13A2-55A2","ouch":"72,72|f9c930,3a3540,edf8f9,b3d1d4,d8f0f2,ffffff,d5e1ea,f0cf98,d9ae6c,e0dde6,b9b4c7,9e98af,f6d365|-640A-70A3-68A5-68A3-12A-55A-3A-10A3-68A5-68A3-68A-3A-23B8-62B12-58B4C7DB4-55B2C13DB2-53B2C6E6C3DB2-21A-29B2C4E13DB2-19A3-27B2C4E15DB2-17A5-26B2C3E14DEDB2-18A3-26B2C3E16D3B2-16A-3A-25BC4E4B2EB3EB2E4D3B-45B2C3E4BF2BF3BF2BE3D3B2-44B2C2E5BF2BF3BF2BE3D3B2-44BC3E5BFGBF2GBFGBE4D3B-43B2C3E6BFBF2GBFBE5D3B2-42B2E9BFBF2GBFBE5D3B2-42B2E10B7E6D3B2-42B2D10BH4IBD9B2-42BD11BH4IBD10B-42BD12B5D11B-41B32-37B9J16K2L2B9-32B5J23K7L2B5-28B3L5J23K4L8B3-25B3L6J8K18L10B3-23B2L8J2K24L12B2-22B2L8K26L12B2-21B2L4B4LJ2K5B2K12B2K4L4B4L4B2-20B2L3B2M2B2J3K5B2K10B2K4L4B2M2B2L3B2-20B2L3B2M2B2J3K6B2K8B2K5L4B2M2B2L3B2-20B2L3B2M2B2J3K5B2K10B2K4L4B2M2B2L3B2-20B2L4B4K2J2K4B2K12B2K4L4B4L4B2-21B2L5K34L7B2-22B2L8K13BKBK13L9B2-23B2L10K11BKBK9L11B2-25B2L16K10L16B2-27B2L40B2-29B3L36B3-32B4L30B4-36B5L24B5-40B10L10B10-45B24-47B2-10B2-10B2-46B2-10B2-10B2-45B2-11B2-11B2-44B2-11B2-11B2-43B2-12B2-12B2-42B2-12B2-12B2-41B2-13B2-13B2-40B2-13B2-13B2-55B2"};
const KIRA = {"ok":"72,72|3a3540,f1c916,f9d949,fceead,ffffff|-539A2-70A2-69A4-68A4-67A2B2A2-66A2B2A2-65A2C2B2A2-64A2CB3A2-64ADCB4A-63A2DCB4A2-62AD3CB4A-61A2D4B4A2-60A2D4B4A2-59A2D4C2B4A2-58A2D4C2B4A2-57A2D5C3B4A2-56A2D4C4B4A2-55A2D5C5B4A2-52A4D4C6B4A4-41A12D5C7B4A12-24A14D10C11D2C3B2A14-16A5B2D17C22B5A5-16A3B5D15C22B8A3-17A3B5D8C27B8A3-20A2B5C33B8A2-23A2B6C30B8A2-25A2B6C8A2C10A2C5B9A2-27A2B6C6AEA2C8AEA2C3B9A2-29A2B6C5A4C8A4C2B9A2-31A2B6C4A4C8A4CB9A2-33A3B4C5A2C10A2CB8A3-33A5B3C21B6A5-30A8B2DC9AC2AC7B5A8-27A3B3A4BD2C9A2C8B4A4BC2A3-25A2B5A5D3C17B4A5B3C2A2-23A2B5A2-2AD3C19B4A-2A2B3CBA2-21A2B4A3-3AD2C20B4A-3A3B2CBA2-20A2B3A2-4A2C22B4A2-4A2BCBA2-20AB3A2-5A2C22B4A2-5A2B3A-19A2B3A-6A2C22B4A2-6AB3A2-18A2B2A2-6A2C11B4C7B4A2-6A2B2A2-18A2B2A2-6AC8B10C6B4A-6A2B2A2-18A2B2A2-5A2C6B13C5B4A2-5A2B2A2-18A2BA2-6A2C5B16C3B4A2-6A2BA2-19A4-6A2C3B19C2B4A2-6A4-30A2C2B10A4B12A2-40ACB10A8B11A-39A2B10A3-4A3B10A2-38A2B8A3-8A3B8A2-38A2B7A3-10A3B7A2-38A2B5A3-14A3B5A2-38AB4A3-18A3B4A-37A2B3A3-20A3B3A2-36A2BA3-24A3BA2-36A5-26A5-36A3-30A3-36A-34A","happy":"72,72|3a3540,f1c916,f9d949,fceead,e0564a|-539A2-70A2-69A4-68A4-67A2B2A2-66A2B2A2-65A2C2B2A2-64A2CB3A2-64ADCB4A-63A2DCB4A2-62AD3CB4A-61A2D4B4A2-60A2D4B4A2-59A2D4C2B4A2-58A2D4C2B4A2-57A2D5C3B4A2-56A2D4C4B4A2-55A2D5C5B4A2-52A4D4C6B4A4-41A12D5C7B4A12-24A14D10C11D2C3B2A14-16A5B2D17C22B5A5-16A3B5D15C22B8A3-16ACA2B5D8C27B8A2BA-16AB2A2B5C33B8A2B2A-16ABCBA2B6C30B8A2B3A-16A2CBA3B6C27B9A3B2A2-16A2BCBA3B6C7A2C10A2C4B9A3B3A2-17AB3A4B6C5AC2AC8AC2AC2B9A4B3A-18A2BCBA-A2B6C3AC4AC6AC4AB9A2-AB3A2-18A2B2CA6B4C20B8A6B3A2-19A2B2CA6B3C10A4C7B6A6B3A2-21A2B2C2BA4B2DC9AE2AC7B5A4CB4A2-22A3B5A4BD2C8AE2AC7B4A4B5A3-24A2B4A5D3C8A2C7B4A5B4A2-27A6-2AD3C19B4A-2A6-31A2-3AD2C20B4A-3A2-38A2C22B4A2-42A2C22B4A2-42A2C22B4A2-42A2C11B4C7B4A2-42AC8B10C6B4A-41A2C6B13C5B4A2-40A2C5B16C3B4A2-40A2C3B19C2B4A2-40A2C2B10A4B12A2-40ACB10A8B11A-39A2B10A3-4A3B10A2-38A2B8A3-8A3B8A2-38A2B7A3-10A3B7A2-38A2B5A3-14A3B5A2-38AB4A3-18A3B4A-37A2B3A3-20A3B3A2-36A2BA3-24A3BA2-36A5-26A5-36A3-30A3-36A-34A","sad":"72,72|3a3540,f1c916,f9d949,fceead,f6cfa2,b9834f,ffffff|-539A2-70A2-69A4-68A4-67A2B2A2-66A2B2A2-65A2C2B2A2-64A2CB3A2-64ADCB4A-63A2DCB4A2-62AD3CB4A-61A2D4B4A2-60A2D4B4A3-58A2D4C2B3A5-56A2D4C2B2A2E3A3-53A2D5C3BAE4AEA3-51A2D4C4BAE3AEFE2A3-48A2D5C5A2E2AE4AEA2-45A4D4C6BA3E5AE2A-36A12D5C7B2A2E3AE3A5-24A14D10C11A4E4A13-16A5B2D17C13A3E2A2C2B5A5-16A3B5D14A2C8A2C5A4C2B8A3-17A3B5D8C3A2C12A2C8B8A3-20A2B5C33B8A2-23A2B6C30B8A2-25A2B6C8A2C10A2C5B9A2-27A2B6C6AGA2C8AGA2C3B9A2-29A2B6C5A4C8A4C2B9A2-31A2B6C4A4C8A4CB9A2-33A3B4C5A2C10A2CB8A3-34A4B3C21B6A4-33A6B2DC20B5A6-31A2B2A4BD2C9A2C8B4A4CBA2-30AB3A5D3C7AC2AC6B4A5BCBA-29A2B3A-2AD3C19B4A-2ABCBA2-28ACB2A2-2AD2C20B4A-2A2CB2A-28ACB2A-2A2C22B4A2-2ACB2A-28AB3A-2A2C22B4A2-2AB3A-27A2B3A-2A2C22B4A2-2AB3A2-26A2B2A2-2A2C11B4C7B4A2-2A2B2A2-26A2B2A2-2AC8B10C6B4A-2A2B2A2-26A2CB2A-A2C6B13C5B4A2-ACB2A2-27ACB2A-A2C5B16C3B4A2-ACB2A-28AB3A-A2C3B19C2B4A2-AB3A-28AB3A-A2C2B10A4B12A2-AB3A-28A2BA2-ACB10A8B11A-A2BA2-29A3-A2B10A3-4A3B10A2-A3-34A2B8A3-8A3B8A2-38A2B7A3-10A3B7A2-38A2B5A3-14A3B5A2-38AB4A3-18A3B4A-37A2B3A3-20A3B3A2-36A2BA3-24A3BA2-36A5-26A5-36A3-30A3-36A-34A","ouch":"72,72|3a3540,f9c930,f1c916,f9d949,fceead|-539A2-70A2-27B-41A4-25B3-40A4-24B5-38A2C2A2-24B3-12B-26A2C2A2-23B-3B-10B3-24A2D2C2A2-36B5-23A2DC3A2-37B3-24AEDC4A-36B-3B-22A2EDC4A2-62AE3DC4A-61A2E4C4A2-60A2E4C4A2-59A2E4D2C4A2-24B-33A2E4D2C4A2-23B3-31A2E5D3C4A2-21B5-30A2E4D4C4A2-22B3-30A2E5D5C4A2-20B-3B-27A4E4D6C4A4-41A12E5D7C4A12-24A14E10D11E2D3C2A14-16A5C2E17D22C5A5-16A3C5E15D22C8A3-17A3C5E8D27C8A3-20A2C5D33C8A2-23A2C6D30C8A2-25A2C6D7A2D12A2D4C9A2-27A2C6D7A2D10A2D4C9A2-29A2C6D7A2D8A2D4C9A2-31A2C6D5A2D10A2D2C9A2-33A3C4D4A2D12A2C8A3-34A4C3D21C6A4-33A6C2ED9ADAD8C5A6-31A2C2A4CE2D9ADAD7C4A4DCA2-30AC3A5E3D17C4A5CDCA-29A2C3A-2AE3D19C4A-2ACDCA2-28ADC2A2-2AE2D20C4A-2A2DC2A-28ADC2A-2A2D22C4A2-2ADC2A-28AC3A-2A2D22C4A2-2AC3A-27A2C3A-2A2D22C4A2-2AC3A2-26A2C2A2-2A2D11C4D7C4A2-2A2C2A2-26A2C2A2-2AD8C10D6C4A-2A2C2A2-26A2DC2A-A2D6C13D5C4A2-ADC2A2-27ADC2A-A2D5C16D3C4A2-ADC2A-28AC3A-A2D3C19D2C4A2-AC3A-28AC3A-A2D2C10A4C12A2-AC3A-28A2CA2-ADC10A8C11A-A2CA2-29A3-A2C10A3-4A3C10A2-A3-34A2C8A3-8A3C8A2-38A2C7A3-10A3C7A2-38A2C5A3-14A3C5A2-38AC4A3-18A3C4A-37A2C3A3-20A3C3A2-36A2CA3-24A3CA2-36A5-26A5-36A3-30A3-36A-34A"};
const ITEM = {
  volcano: ["火山",72,"72,74|5b4a42,b9b3bd,ffd95a,94909c,f2673a,ff9a3c,ffe38a,bb9c8b,7a5f54,ff8a3c,9a7b6c|-256A6-55A3-2A4-AB6A2-50A3B3A2C4AB7D2A-48AB7AC4AB7D2A-47AB8AC4AB7D3A-46AB8DA4B7D4A-46AB7D4A2B6D5A-46AB6D5A2D10A-47AB5D6ABAD9A-39A3-5AD10AB3AD7A-39AC3A-5AD8A3B3A7-8A2-29AC4A-6A2D4A3E2AB4D2A-9AC2A-29AC3A-3A4BA4BAF2E2AB2D4A4-4AC4A-29A3-A7B5AF4E2ABD2A3B3A3-AC4A-32AB2AG2EA2B4AF4E2AD2AB5A2BDA-AC2A-32AB3AGE3AB4AF4E2ADAB5AE2AD2A-A2-33AB3AGFE2A2DB2AF4E2ADAB4AF2E2ADA-35AB4AG2FE2AD3AF4E2A2B4AF3E2AD2A-34AB5AG2FE2A2DAF4E2A2B3AF3E2AD3A-34AB6AGFE2ADA2F4E2A2B2AF3E2AD4A-34ADB5DAGFE2A3F4E2A2DAF3E2AD5A-35AD6AF3E2A2F4E2A-A2F2E3AD4A-37AD6AF2E2FAF4E2A-AF3E2AD4A-39A3D4AF2EFAF4E2A2F3E2AD3A2-39AC3A5F9EFAF3E2A5-3A-37AC3A-4AF13E2A-7ACA-36AC3A-5AF11E2A-7AC3A-36ACA-6AF10E2A-7AC4A-37A-8AF8E2A-9AC3A-43A18-7A3-43AHA16IA-51AHAC2J13EAIA-50A2C3J13E2A2-49AHAC3J14EAIA-47AHAJC3J14EAI2A-46AHAEC2J15E2AIA-45AH2AEC2J10E2J4EAI2A-44AHAE2CJAJ3EJ5E5JEAI2A-43AH3A5J3E2J4E3AE4AI2A-41AH6K2AJ2E3J4E2AKA3EAI3A-40AH5K4AE4A2J2E2AK4AI4A-39AH6K4AE3AKAJ2E2AK4I6A-37AH6K6AE2AKAJ2E2AK5I6A-36AH5K7AEAK3AJE2AK6I5A-35AH6K8AK4AJE2AK6I6A-33AH6K14AJE2AK7I6A-32AH5K15AJ2EAK8I5A-31AH6K15AJ2E2AK7I6A-29AH6K17AJE2AK8I6A-28AH5K18AJE2AK9I5A-27AH6K18AJE2AK9I6A-25AH6K19AJE2AK10I6A-24AH5K20AJE2AK10I6A-23AH6K20AJE2AK11I6A-21AH6K21AE4AK11I6A-20AK28AE2AK12I6A-19AK30A2K14I6A-17AK48I6A-16AK48I6A-15AK50I6A-13AK52I6A-12AK52I6A-11AK54I6A-10AK55I5A-9AK56I6A-7AI64A-6AI64A-5AI66A-5A66"],
  wheel: ["宇宙観覧車",84,"84,90|5b4a42,ffe38a,f9a9b8,f9c48e,efb83c,dff3fb,b9b4c7,dfe6f3,8fcaa0,a9d89a,e5c98f,fff3cf,c9d3e6,9fb0cf,c9b2ec,f28c82,9fc7ea,ffd27a,7f8cc0,5f6eab|-374A8-66A10B8A10-54A2C5AB16AD5A-52AC8AE13BAD7A-50AC3F5C2AE2A8E2AD2F5D2A-49AC2F7C2A2-8A2D2F7D2A-47A2CF8C2A-10ADF9DA2-45A2C12A-10AD11ABA-43ABEG13-10G13B2A-41ABE2AC11A-10AD11AB3A-39AE4AC10A-12AD9A2B4A-37AE4A-AC8A-13AD9A-AB4A-35ABE3A-3A2C5A-15A2D5A2-3AB4A-33ABE3A-6A5H2-14H2A5-6AB4A-31ABE3A-12H2-14H-13AB3EA-29ABE3A-14H2-12H2-14AB3EA-28ABE2A-15H2-12H2-15AB2EA-27ABE3A-16H-12H-16AB3A2-24A7-17H2-10H2-17A3I2A2-21AJ6A2-17H-10H-17AI7A2-18AJ2F4J3A-16H2-8H2-16AI3F4I3A-16AJ2F6J2A-16H2-8H2-16AI2F6I2A-15AJ2F8J2A-16H-7H2-16AI2F8I2A-14AJ12A-16H2-6H2-16AI12A-14G14H2-15H-6H-14H3G14-14G14-H4-12H2-4H2-12H4-G14-15AJ10A-4H4-10H2-4H-11H3-5AI10A-17AJ9A-7H4-8HA4H-8H4-8AI8A-19AJ6A2-10H4-5A2K4A2-5H4-11AI6A-19ABA6-15H4-ALK7A-H4-15A6EA-18AB2EA-20H3AK8AH3-20ABE2A-18AB2EA-22AK10A-22ABE2A-18AB2EA-22AK10A-22ABE2A-18AB2EA-22AK10A-22ABE2A-18AB2EA-22AK10A-22ABE2A-18AB2EA-20H3AK8AH3-20ABE2A-18AB2EA-18H3-2AK8A-2H4-17ABE2A-19ABE2A-14H4-4A3K4A3-4H4-14ABE2A-20AB2EA-12H4-5AM2HA4HN2A-5H4-12ABE2A-20AB2EA-9H4-8AMH2NA2MH2NA-8H4-9ABE2A-20AB2EA-7H4-10AMH2NA2MH2NA-10H4-7ABE2A-20A7-3H4-11AM2HNA-2AMHN2A-12H4-2A7-20AO6AH3-14AMH2NA-2AMH2NA-14H2A2P6A2-18AO3F2O3A-15AM2HNA-4AMHN2A-14AP3F4P3A-16AO2F6O2A-14AMH2NA-4AMH2NA-14AP2F6P2A-15AO2F8O2A-12AM2H2A-6AH2N2A-12AP2F8P2A-14AO12A-12AM2HNA-6AMHN2A-12AP12A-14G14-11AM2H2NA-6AMH2N2A-11G14-14G14-11AM2HNA-8AMHN2A-11G14-15AO10A-12AMH2NA-8AMH2NA-12AP10A-16AO10A-11AM2H2A-10AMHN2A-11AP9A-18A2O7ABA-10AM2HNA-10AMH2NA-10ABA2P6A-21A2O2A3B3A-8AM2H2A-12AH2N2A-8ABE3A6-24A2-2AB4A-7AM2HNA-12AMHMNA-7ABE3A-35AB4A-5AM2H2A-14AH2N2A-5ABE3A-37AB4A2-3AM2H2A-14AMHN2A-3A2BE3A-39AB5A-AM3HA-16AH2N2A-AB2E3A-41AB5A7-16A7BE4A-43AEB2A2Q5A2-15AR5A2E3A-45A3Q9A-13AR8A3-48AQ2F5Q2A4-6A4R2F5R3A-48AQ2F7Q2AB2A6B2AR2F7R2A-48AQF9QAB9EAR2F8RA-48G13E10G13A-47G13AE8AG13-48AQ11A-A8-AR11A-48A2Q9A-12AR9A2-47AM2AQ7A-14AR8ANA-46AM2NAQ5A-16A2R4A2N2A-46AM2N2A5-19A4M3NA-45AM3NA-28AM2N2A-44AM2N2A-28AM3NA-43AM3NA-30AM2N2A-42AM2N2A-30AM3NA-41AM3NA-32AM2N2A-40AM2N2A-32AM2N2A-39AM3N2A-32AM3N2A-38AM2N2A-34AM2N2A-33A56-27AS56A-25AS58A-24ATS56TA-24AT2S54T2A-24AT58A-25AT56A-27A56"],
  slide: ["すべり台",58,"58,52|5b4a42,f28c82,d66d66,9fc7ea,7aa8d2,ffd27a,eeb04f,cfe4f7|-293A14-43AB14A-42AB14A-42AC14A-42AC14A-43A14-45ADE2A-3ADA3-45ADE2A-3A2F2A2-44ADE2A-3A2F4A-43ADE2A-3A2F5A-42ADE2A-3A2G2F4A-41ADE2A6G4F3A2-39ADEAH5A2G4F4A-38ADEAH5AEAG4F4A-37ADEAH5AE2A2G4F3A-36ADE2A5DE2A-AG4F3A-35ADE2A-3ADE2A-2AG4F3A-34ADE2A-3ADE2A-3A2G3F3A2-32ADE2A-3ADE2A-5AG3F4A-31ADE2A-3ADE2A-6AG3F4A-30ADE2A5DE2A-7AG4F3A-29ADEAH5AE2A-8AG4F3A-28ADEAH5AE2A-9A2G3F3A-27ADE2A5DE2A-11AG3F3A-26ADE2A-3ADE2A-12AG3F3A-25ADE2A-3ADE2A-13AG3F3A-24ADE2A-3ADE2A-14AG3F3A-23ADE2A-3ADE2A-15AG3F3A-22ADE2A-3ADE2A-16AG3F3A-21ADE2A5DE2A-17AG3F3A-20ADEAH5AE2A-18AG3F3A-19ADEAH5AE2A-19AG3F3A-18ADE2A5DE2A-20AG3F3A-17ADE2A-3ADE2A-21AG3F3A-16ADE2A-3ADE2A-22AG3F3A-15ADE2A-3ADE2A-23AG3F3A-14ADE2A-3ADE2A-24AG3F3A-13ADE2A5DE2A-25AG3F2A8-6ADEAH5AE2A-26AG3F9A-5ADEAH5AE2A-27AG3F8A-5ADEAH5AE2A-28AG2F8A-5ADE2A5DE2A-29AG9A-5ADE2A-3ADE2A-30AG8A-5ADE2A-3ADE2A-30AG8A-5ADE2A-3ADE2A-31A8-6ADE2A-3ADE2A-46A3-5A3"],
  swing: ["ブランコ",52,"52,48|5b4a42,f9c48e,dd9a58,f0a060,8b776c,f28c82,d66d66|-61A34-17AB34A-16AB34A-16AC34A-16AC34A-17A34-19A2D2A-6E-9E-5A2D2A-19ADAD2A-6E-9E-5A2D3A-18ADAD3A-5E-9E-4ADAD3A-18ADAD3A-5E-9E-4ADAD3A-18ADAD3A-5E-9E-4AD2AD2A-18AD2AD2A-5E-9E-4AD2AD2A-18AD2AD2A-5E-9E-4AD2AD2A-17AD3AD2A-5E-9E-4AD2AD3A-16AD3AD2A-5E-9E-4AD2AD3A-16AD2A2D3A-4E-9E-3AD3A2D2A-16AD2A2D3A-4E-9E-3AD3A2D2A-16AD2A2D3A-4E-9E-3AD3A2D2A-16AD2A-AD2A-4E-9E-3AD2A-AD2A-15AD3A-AD2A-4E-9E-3AD2A-AD3A-14AD3A-AD2A-4E-9E-3AD2A-AD3A-14AD2A-2AD3A-3E-9E-2AD3A-2AD2A-14AD2A-2AD3A-3E-9E-2AD3A-2AD2A-14AD2A-2AD3A-3E-9E-2AD3A-2AD2A-13AD3A-3AD2A-3E-9E-2AD2A-3AD3A-12AD3A-3AD2A-3E-9E-2AD2A-3AD3A-12AD3A-3AD2A-3E-9E-2AD2A-3AD3A-12AD2A-4AD2A-3E-9E-2AD2A-4AD2A-12AD2A-4AD3A16D3A-4AD2A-12AD2A-4AD2AF16AD2A-4AD2A-11AD3A-4AD2AF16AD2A-4AD3A-10AD3A-5ADAG16ADA-5AD3A-10AD2A-6ADAG16ADA-6AD2A-10AD2A-6AD2A16D2A-6AD2A-10AD2A-6AD3A-12AD3A-6AD2A-9AD3A-6AD3A-12AD3A-6AD3A-8AD3A-6AD3A-12AD3A-6AD3A-8AD3A-7AD2A-12AD2A-7AD3A-8AD2A-8AD2A-12AD2A-8AD2A-8AD2A-8AD2A-12AD2A-8AD2A-8AD2A-8AD2A-12AD2A-8AD2A-7AD3A-8AD3A-10AD3A-8AD3A-6AD3A-8AD3A-10AD3A-8AD3A-6AD2A-9AD3A-10AD3A-9AD2A-6AD2A-10AD2A-10AD2A-10AD2A-7A2-12A2-12A2-12A2"],
  trampo: ["トランポリン",56,"56,32|5b4a42,ffd0d9,a4aedb,7f8cc0,f9a9b8,e0879a,9fc7ea,7aa8d2|-187A18-32A6B18A6-23A3B30A3-17A3B8C14D6B6E2A3-13AB6C13D17E6A-10A2B5D34E5A2-7AB4ED38E5A-5AB3E2D40E5A-3AE6D40E6A-2AE6D40E6A-2AFE6D38E6FA-2AF2E6D36E6F2A-2AF3E7D32E7F3A-3AF4E8D26E8F4A-5AF6E11D14E11F6A-7A2F7E30F7A2-9A3F10E20F10A3-10AG2A2F36A2H2A-10AG2H2A4F28A4G2H2A-10AG2H2A-3A6F16A6-3AG2H2A-10AG2H2A-5AG2HA16GH2A-5AG2H2A-10AG2H2A-5AG2H2A-12AG2H2A-5AG2H2A-11A4-6AG2H2A-12AG2H2A-6A4-22AG2H2A-12AG2H2A-32AG2H2A-12AG2H2A-32AG2H2A-12AG2H2A-32AG2H2A-12AG2H2A-32AG2H2A-12AG2H2A-33A4-14A4"],
  sand: ["砂場",54,"54,38|5b4a42,f28c82,8b776c,fff1c9,f5de9f,e2c17a,9fc7ea,7aa8d2,d9a871,bb8850|-79A3-50AB3A3-47AB6A2-45AB8A-44AB5A3-45AB2A3-48CA2-51C-52ACA2-49ADCD2A-47AD6A-45AD8A-43AD10A-41AD7E2F2DA-39AD7E4F2DA-37AD7E6F2DA-34A2D7E8F2DA-6A6-20AE19F2A-4AG3H3A-18AE21F2A-2AG5H3A-16AE23F2A-AG5H3A-15AE25F2A2G5H3A-14AE27F2AG5H3A-13AE29FAG5H3A-12AE31AG5H3A-7A38G5H2A5-3AI38A7I4JA-2AI49JA-2AI49JA-2AI49JA-2AI49JA-2AI49JA-2AJ50A-2AJ50A-2AJ50A-3A50"],
  seesaw: ["シーソー",60,"60,30|5b4a42,f28c82,ffd27a,eeb04f,7aa8d2,9fc7ea|-50A6-53AB6A-53A6-55AB2A-56AB2A-56AB2A4-51A3B2AC3A-46A4C2AB2AC3A-41A5C7A2D4A-37A4C10D7A-6A6-21A5C9D8A4-6AB6A-16A4C10D8A4-10AB6A-12A4C9D8A5-15A6-8A5C9D8A4-21AB2A-5A4C10D8A4-25AB2A6C9D8A5-29AB2AC10D8A4EA-29A4B2AC5D8A5F2E4A-27AC3AB2ACD8A4-4AF2E4A-27AC4A2D6A4-7AF4E4A-26AD7A5-11AF4E4A-27AD2A4-15AF6E4A-27A2-19AF6E4A-47AF8E4A-46AF8E4A-45AF10E4A-43AF11E5A-42AF12E4A-43A16"],
  horse: ["ゆらゆら木馬",46,"46,44|5b4a42,fff3cf,e3be96,c79a68,4b3e39,9fc7ea,f3dcbd,d9a871,bb8850,f28c82,d66d66|-121A-43A2BA-41AB4A-2A2-35AB5A3C2A-33AB6AC4A3-31AB5AC8A-30AB5AC7D2A-29AB4AC4E2CD4A-28AB4AC4E2D6A-27AB4AC4D8A-27AB4AC4D7A-28AB4AC3D8A-28AB4ACD8A2-29AB4ACD7A-24A9B3ACD6A-22A3F9AB2AC2D4A-22AG2AF9AB2AC2D3A-22AG3AF9A3C3D2A-20A3G5A9C6D2A-19AB2AC19D4A-17AB3AC18D5A-17AB3AC16D7A-16AB3AD3C12D9A-16AB3A2D22A-16AB3A-2AD20A-16AB4A-2A2D18A2-15A2B3A-3AHA3D12A3IA-7A2-5AJAB2A-4AH2I2A12H2I2A-6AJ2A-4AKJA2-5AH2I2A-10AH2I2A-5AJ2KA-5AJ3A-4AH2I2A-10AH2I2A-4AJ3A-6AKJ3A-3AH2I2A-10AH2I2A-3AJ3KA-7AKJ3A-2AH2I2A-10AH2I2A-2AJ3KA-9AKJ3A3H2I2A-10AH2I2A3J3KA-11AKJ4AH2I2A-10AH2I2AJ4KA-13AKJ4A4-12A4J4KA-15AK2J6A12J6K2A-17AK2J22K2A-19A2K3J16K3A2-22A2K4J10K4A2-26A3K12A3-31A12"],
  jungle: ["ジャングルジム",50,"50,50|5b4a42,ffd27a,eeb04f,8fcaa0|-68A15-34AB15A-33AC15A-33AC15A-33A17-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-33AD3A-7AD3A-19A44-5AB44A-4AC44A-4AC44A-4A46-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4A46-4AB44A-4AC44A-4AC44A-4A46-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-4AD3A-10AD3A-7AD3AD2A-6AD3A-5A3-12A3-9A6-8A3"],
  pipe: ["どかん",46,"46,34|5b4a42,eef2f6,d5dce4,726c8c,a9b5c3,5b5670,a5d67f,86ba62|-66A6-35A5B6A5-27A3B16A3-22A2B22A2-18A2B26A2-15AB12C11B5C2A-13AB10C3A6C9B2C2A-11AB8C2A4D6A4C10A-9AB7C2A2D14A2C8EA-7AB7C2AD18AC8EA-6AB5C3AD20AC7EA-5AB5C3AD9F9D4AC6E2A-4AB4C3AD7F15D2AC5E2A-3AB5C2AD7F18DAC4E3A-2AB4C3AD5F21AC4E3A-2AB4C2AD5F23AC2E4A-2AB3C3AD4F24AC2E4A-2AB3C3AD4F24AC2E4A-2AB3C3AD3F25ACE5A-2AB3C4AD2F24ACE6A-3AB2C4AD2F24ACE5A-4AC6AD2F24AE6A-5AC6ADF23AE6A-6AEC6AF22AE7A-7AE2C5AF20AE7A-6A42-3AG42A-2AG42A-CAG42AC2AH42AC2AH42AC2AH42AC3A42C2"],
  tent: ["テント",56,"56,48|5b4a42,8b776c,f28c82,e3bd88,fff2db,fce3bd,75604f,8e776b|-29A3-51BAC3A3-48BAC6A-47BAC5A-48BACA4-48AB2A-52AD2A-51AED3A-49AE3D3A-48AE4D2A-47AE5D3A-46AE6D2A-45AE6D4A-43AE6D6A-42AE6FD5A-41AE6F2D6A-39AE7F3D6A-38AE6FA2F2D5A-37AE6FAEA2FD6A-35AE7FAEA2F2D6A-34AE6F2A2GAF3D5A-33AE6F2AEAG2AF2D6A-32AE6F2AEAG2AF3D5A-31AE6F2AE2AG2AF3D6A-29AE6F3AE2AG3AF3D6A-28AE6F3AE2AG3AF4D5A-27AE6F3AE3AG3AF4D6A-25AE7F3AE2AHG4AF4D6A-24AE6F3AE3AH2G3AF5D5A-23AE6F4AE3AH2G3AF5D6A-21AE7F4AE3AH2G4AF5D6A-20AE6F4AE4AH3G3AF6D5A-19AE6F5AE4AH3G3AF6D6A-18AE6F4AE4AH4G4AF6D5A-17AE6F5AE4AH5G3AF6D6A-15AE7F5AE4AH5G3AF7D6A-14AF11AE5AH5G4AF7D5A-13AF12AE5AH6G3AF7D6A-11AF12AE6AH6G3AF8D6A-10AF12AE6AH6G4AF8D5A-9AF13AE5AH8G3AF8D6A-7AF13AE6AH8G3AF9D6A-6AF13AE6AH8G4AF8D6A-5AF13AE7AH9G3AF9D6A-4AD13AE7AH9G3AD15A-3AD14AE7AH9G4AD15A-3A52"],
  hammock: ["ハンモック",62,"62,38|5b4a42,a97f55,c99f73,ffd0d9,e0879a,f9a9b8,fff3cf|-68A-50A-9ABA-48ABA-7ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACBA2-45A2CB2A-6ACADA-44AEACB2A-6ACAD2A-42AE2ACB2A-6ACAED2A-40AFE2ACB2A-6ACBAED2A2-36A2FE2A2CB2A-6ACBAE2D3A-34AF2E3A2CB2A-6ACB2AE2D3A-32AF3E2A-ACB2A-6ACB2AE3D3A2-28A2F3E3A-ACB2A-6ACB2A2E3D4A-26AF4E3A-2ACB2A-6ACB2A-AE3FD3A2-22A2F4E3A-3ACB2A-6ACB2A-2AE3FD4A3-16A3F5E3A-4ACB2A-6ACB2A-2AE4F2D5A3-10A3F7E4A-4ACB2A-6ACB2A-3AE4F9A10F9E4A-5ACB2A-6ACB2A-4AE4F26E4A-6ACB2A-6ACB2A-5AEG2EF7G2F8G2F5E3G2-7ACB2A-6ACB2A-6AG2E2F6G2F8G2F4E4G2-7ACB2A-6ACB2A-7G2E4F4G2F8G2F2E5AG2-7ACB2A-6ACB2A-7G2E6F2G2F8G2E6A-G2-7ACB2A-6ACB2A-7G2AE7G2F8G2E5A-2G2-7ACB2A-6ACB2A-7G2-A2E5G2E8G2E3A2-3G2-7ACB2A-6ACB2A-12AE18A-14ACB2A-6ACB2A-13A2E14A2-15ACB2A-6ACB2A-15A3E8A3-17ACB2A-6ACB2A-18A8-20ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-6ACB2A-46ACB2A-7A3-48A3"],
  net: ["バドミントンネット",66,"66,40|5b4a42,9fc7ea,7aa8d2,ffffff,eef4f8,b9c9d6|-3A2-56A2-5ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA56BCA-4ABAD55EACA-4ABAD55EACA-4ABAD55EACA-4ABAE56ACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAF55EACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAF55EACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAF55EACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABAE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE3FE2FE3FE3FEACA-4ABCF55ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-4ABCA-54ABCA-5A2-56A2"],
  racket: ["ラケットとシャトル",40,"40,46|5b4a42,f28c82,fffdf6,bccdd8,d66d66,ffffff,dce6ee,f0d3a2|-11A4B2A4-29AB10A-27AB12A-25AB5CDCDB5A-23AB4DC2DCD2CB4A-21AB3D12B3A-19AB4C2DC2DCD2CDCB4A-18AB3DC2DC2DCD2CDC2B3A-17AB3D16B3A-16AB3CDC2DC2DCD2CDC3B3A-16AB3CDC2DC2DCD2CDC3B3A-16AB2D18B2A-15AB3D18B3A-14AB3C2DC2DC2DCD2CDC4B3A-14AB3C2DC2DC2DCD2CDC4B3A-15AB2D18B2A-16AB3CDC2DC2DCD2CDC3B3A-16AB3CDC2DC2DCD2CDC3B3A-16AB3D16B3A-17AB3DC2DC2DCD2CDC2B3A-18AB3DC2DC2DCD2CDC2B3A-19AB3D12B3A-20AB4CDC2DCD2CDB4A-21AB5C2DCD2B5A-23AB14A2-24A2B10A2EA-26A3B4A4B2EA-28A4-4ABEA-36AB2EA-36ABE2A-14A10-11AB2EA-13AF8G2A-11AB2EA-13AF6G3A-11AB2EA-13AF6G2A-13AB2EA-12AF6G2A-14ABE2A-12AF4G3A-14AB2EA-12AF4G2A-16AB2EA-11AF4G2A-16AB2EA-12A7-17AB2EA-10AH6A-18ABE2A-9AH6A-18AB2EA-9AH6A-19AB2EA-9AH5A-19AB2EA-10AH3A-21AEA-12A3-23A"],
  ball: ["ボール",26,"26,26|5b4a42,ffffff,f9a9b8,9fc7ea,dce6ee|-35A8-16A2B8A2-13AC2B10A-11AC3B10DA-9AC5B9D2A-7AC6B10D2A-5AC7B10D3A-4AC7B10D3A-3AC8B10D4A-2AC8B10D4A-2AC7B10D5A-2AC7B10D5A-2AC7B10D5A-2AC7B9D6A-2AC6B10D6A-2AC6B10D6A-3AC4B10D6A-4AC4B10D6A-5AC3B9D6A-7ACB10D5A-9AE2B6E2D4A-11AE9D3A-13A2E7DA2-16A8"],
  balloon: ["ふうせん",28,"28,56|5b4a42,ffd9e0,f9a9b8,e0879a,8b776c|-10A8-18A2B8A2-15AB12A-13AB5C7BCA-11AB4C12A-9AB4C13DA-7AB4C15DA-6AB3C16DA-6AB2C17DA-5AB3C17D2A-4AB2C18D2A-4AB2C18D2A-4AB2C18D2A-4AB2C18D2A-4ABC19D2A-4ABC18D3A-4AB2C17D3A-5ABC16D3A-6ABC15D4A-7AC15D3A-8ADC12D5A-9ADC10D5A-11AD3C4D7A-13AD12A-15A2D3A2D3A2-18A3D2A3-22AD2A-25A2-54E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E-27E"],
  bench: ["ベンチ",54,"54,32|5b4a42,d9a871,bb8850,8b776c,ebc391,c79a68|-165A48-5AB48A-3AB50A-2AB50A-2AC50A-2AC50A-3A50-4A50-3AB50A-2AB50A-2ACB48CA-2AC50A-3AC48A-5A48-11AD2A-29AD3A-10A50-3AE50A-AE52A2FE50FA2F52A2F52A-A52-9AD2A-29AD3A-16AD2A-29AD3A-16AD2A-29AD3A-16AD2A-29AD3A-16AD2A-29AD3A-17A2-31A3"],
  campfire: ["たき火",38,"38,42|5b4a42,ee7f4b,f9a35c,ffe38a,c99f73,a97f55|-58A-36ABA-36A2-35ACBA-34AC2BA-32AC3BA-31AC4B2A-28A2C6BA-26A2C8B2A-24AC11BA-22A2C12BA-21AC15BA-18A2C17A-17AC19BA-15AC21A-15AC22A-13AC24A-12AC12D4C8BA-11AC11D6C8A-11ABC9D8C7BA-11ABC7D10C5B3A-11ABC6D10C5B3A-12AB2C3D12C2B5A-13AB2C2D12CB6A-14A2B2D12B7A-16ABD12B6A-18ABD10B5A2-11A4-5AD10B3A2-A4-7AE4A5-2D8B2A5E4A-5AFE9A5D2A5E9FA-4AF3E12A6E8F3A-5AF7E13A5F5A-7A2F10E13A5-7AE2A6F10E12A-5AE8FA5F10E8A-3AF2E2F10A6F10E2F2A-3AF7A6-6A6F7A-5AFA5-18A5FA-7A-28A"],
  tree: ["まるい木",56,"56,66|5b4a42,c7ebb8,a9d89a,83bf7b,c99f73,a97f55|-79A10-43A3B10A3-38A2B16A2-35AB18C2A-33AB19C3A-31AB12C7B2C2DA-29AB10C15DA-27AB9C17D2A-25AB8C19D3A-24AB7C20D3A-23AB7C22D3A-22AB6C23D3A-21AB6C25D3A-20AB5C28DA-20AB5C29A-19AB5C17D2C12A-18AB5C19D2C10A-17A2B4C32A2-14A2B6C34A2-11AB8C35DA-9AB9C36DA-7AB10C3D2C31D2A-5AB9C7D2C29D3A-3AB8C40D4A-2AB7C41D4A-AB7C41D6A2B6C42D6A2B5C42D7A2B4C43D7A2C46D8A2C45D9A-AC16DC8DC9D2C5D10A-2ADC13D14C9D2CD12A-3AD4C5D22C5D14A-5AD48A-6AD48A-7A2D44A2-10AD15A4D4A4D15A-13A3D10A2-AE2A4F2A-A2D10A3-17A10-3AE4F4A-3A10-33AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-47A8"],
  apple: ["りんごの木",56,"56,66|5b4a42,c7ebb8,a9d89a,83bf7b,f28c82,c99f73,a97f55|-79A10-43A3B10A3-38A2B16A2-35AB18C2A-33AB19C3A-31AB12C7B2C2DA-29AB10C15DA-27AB9C17D2A-25AB8C19D3A-24AB7C14AC5D3A-23AB7C13A2EA2C4D3A-22AB6C13AE5AC3D3A-21AB6C14AE6AC3D3A-20AB5C15AE6AC5DA-20AB4A4C12AE6AC6A-19AB4AE4AC11AE5AC8A-18AB3AE5AC12A2E2AC9A-17A2B3AE6AC13A2C10A2-14A2B5AE6AC27A2-11AB7AE6AC28DA-9AB9AE4AC30DA-7AB10CA4C31D2A-5AB9C7D2C29D3A-3AB8C40D4A-2AB7C31A3C7D4A-AB7C16A3C12AE3AC5D6A2B6C3A2C11AE3AC10AE5AC4D6A2B5C3AE2A2C8AE5AC8AE6AC3D7A2B4C3AE5AC7AE6AC7AE6AC3D7A2C6AE6AC7AE6AC8AE5AC2D8A2C6AE6AC7AE6AC8AE4AC2D9A-AC5AE6AC3DC4AE4AC8D2A4CD10A-2ADC5AE4AC2D8A4D2C9D2CD12A-3AD4C2A4D21C5D14A-5AD48A-6AD48A-7A2D44A2-10AD15A4D4A4D15A-13A3D10A2-AF2A4G2A-A2D10A3-17A10-3AF4G4A-3A10-33AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-46AF4G4A-47A8"],
  stump: ["切り株のいす",40,"40,34|5b4a42,f8e6c8,c99f73,a9d89a,d9b48a,b98f61|-132A16-21A3B16A3-17AB22A-15AB8C8B8A-13AB6C14B6A-11AB6C3B10C3B6A-10AB5C3B12C3B5A-10AB6C2B12C2B6A3-8AB7C5B4C5B5A2D3A-7A2B8C10B6AD6A-6AEA2B22AD6A-6AE3A3B16A4D6A-6AE6A5B6A5E3FAD4A-7AE11A6E8F2A4-7AE26F4A-8AE26F4A-8AE26F4A-8AE27F3A-7AE28F4A-6AE28F4A-6AE28F4A-6AE29F3A-5AE30F4A-4AE30F4A-4AE30F4A-4AE31F3A-3AE32F4A-2AE32F4A-2AE32F4A-2AF36A-3A36"],
  kinoko: ["きのこのいえ",48,"48,52|5b4a42,ffcfc8,f7a89e,ffffff,dd857c,fff7e8,e6d3b5,c99f73,a97f55|-70A4-39A5B4A5-32A2B14A2-28A2B18A2-24A2B22A2-21AB13C6B6CA-19AB10C5D4C5B3CA-17AB8C7D6C9A-15AB7C9D6C10A-13AB7C10D6C10EA-11AB7C12D4C12EA-10AB6C29EA-9AB6C2D3C26EA-7AB6CD6C25E2A-6AB5C2D7C24E2A-6AB4C3D7C24E2A-5AB5C3D7C17DC7E2A-4AC9D5C16D5C5E2A-4AC29D7C4E2A-3AC30D7C4E3A-2AC31D5C5E3A-2AC32D3C6E3A-2AE44A-2AE44A-2AE44A-2AE44A-3A44-13AF20G4A-22AF20G4A-22AF20G4A-22AF20G4A-22AF20G4A-22AF20G4A-22AF20G4A-22AF9A6F5G4A-22AF8AH3I3AF4G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF3G4A-22AF7AH5I3AF4G3A-21AF8AH5I3AF4G4A-20AF8AH5I3AF4G4A-20AF8AH5I3AF5G3A-19AF9AH5I3AF5G4A-18AF10AH3I3AF6G4A-19A28"],
  pond: ["小さな池",64,"64,30|5b4a42,d5dce4,86c3df,a9dcf0,ffffff,f9a9b8,a9d89a,a9b5c3|-148A24-36A4B24A4-28A4B9A14B9A4-22A2B6A7C14A7B6A2-18A2B5A3C28A3B5A2-14A2B4A3C34A3B4A2-11AB4A2C15D10C15A2B4A-9AB4AC9D26C9AB4A-7AB3A2C6D34C6A2B3A-5AB3AC5D40C5AB3A-3AB4AC3D9E8D12A3F3AD8C3AB4A-2AB3AC3D28A2G3F3GAD8C3AB3A-AHB3AC2D28AG5F3G2AD8C2AB3HA2HB4AD29AG10AD9AB4HA2H2B3AD30AG9AD9AB3H2A-AH2B3AD30AG6A2D9AB3H2A-2AH3B3A2D29A6D9A2B3H3A-3AH4B3A2D40A2B3H4A-5AH5B3A2D36A2B3H5A-7AH6B3A4D28A4B3H6A-9A2H7B4A5D18A5B4H7A2-12AH10B5A18B5H10A-15A2H14B16H14A2-18A3H38A3-23A4H30A4-30A5H20A5-39A20"],
  fountain: ["ふんすい",56,"56,54|c9ebf8,5b4a42,d5dce4,a9b5c3,eef2f6,a9dcf0|-250A4-50A8-46A12-44A3-A4-A3-43A3-2A4-2A3-41A4-2A4-2A4-40A3-3A4-3A3-39A4-3A4-3A4-38A3-4A4-4A3-37A4-4A4-4A4-36A3-5A4-5A3-35A4-5A4-5A4-34A4-5A4-5A4-34A3-6A4-6A3-33A4-5B6-5A4-32A4-4BC4D2B-4A4-32A3-5BC4D2B-5A3-31A4-5BC4D2B-5A4-30A4-5BC4D2B-5A4-30A3-6BC4D2B-6A3-29A4-6BC4D2B-6A4-28A4-6BC4D2B-6A4-28A3-7BC4D2B-7A3-28A3-7BC4D2B-7A3-27A4-7BC4D2B-7A4-26A4-7BC4D2B-7A4-26A3-7B10-7A3-25A3B8E3B4E3B8A3-23B4EB10F4B10EB4-19B3EB4F24B4CB3-14B2EB3F32B3CB2-11BE2BF38BC2B-9BE2BF40BC2B-7BE2BF42BC2B-5BC3BF42BC3B-3BDC3BF42BC3DB-2BD2C3B2F38B2C3D2B-2BD4C3B2F34B2C3D4B-3BD5C3B4F26B4C3D5B-5BD6C5B8F10B8C5D6B-7BD9C9B10C9D9B-9B2D13C16D13B2-12B2D38B2-16B4D30B4-22B4D22B4-30B22"],
  boat: ["ボート",56,"56,32|5b4a42,d9a871,ebc391,c99f73,a97f55|-126A-54ABA2-51AB4A2-50AB5A2-49A2B5A-50A2B4A2-50A2B4A2-50AB5A2-45A8B3A2-3A7-32AC8AB4A-AC7A-16A16C8A7C8A15-AC15AC8AC5AC8ACD12EA2C15AC7AC7AC7AD12E2A2C16A7C9A7D13E2A-AE2D48E2A-2AE3D46E3A-3AE2D46E2A-4AE3D44E3A-5AE2D44E2A-6AE3D42E3A-7AE2D42E2A-8AE3D40E3A-9AE2D40E2A-11AE2D38E2A-12AE42A-13AE40A-14AE40A-15AE38A-17A38"],
  parasol: ["パラソル",50,"50,58|5b4a42,fff3cf,f28c82,d66d66,fffdf6|-70A10-36A4B10A4-30A2CB7C2B7DA2-26A2C3B7C2B7D3A2-22A2C5B7C2B7C2D3A2-19AC7B7C2B7C4D3A-17AC7B7C4B7C4D3A-15AC8B7C4B7C5D3A-13AC9B7C4B7C6D3A-11AC10B6C6B6C7D3A-9AC10B7C6B7C7D3A-8AC10B7C6B7C7D3A-7AC11B7C6B7C8D3A-6AC10B7C8B7C7D3A-5AC11B7C8B7C8D3A-4AC11B7C8B7C8D3A-3AC12B7C8B7C9D3A-2AC11B7C10B7C8D3A-2AC11B7C10B7C8D3A-2AC11B7C10B7C8D3A-2AC11B7C10B7C8D3A-2AC10B7C12B7C7D3A-2AC10B7C12B7C7D3A-3A46-25AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-46AE2A-47A2"],
  flag: ["星の旗",38,"38,56|5b4a42,bb8850,9fc7ea,ffe38a,7aa8d2|-43A-15A5-16ABA-10A4C5A4-12ABA-6A4C13A3-9ABA7C20A3-6A2C30A-5A2C14DC15A-5A2C14DC15A-5A2C13D3C14A-5A2C13D3C14A-5A2C9D11C10A-5A2C10D9C11A-5A2C11D7C12A-5A2C12D5C13A-5A2C11D7C12A-5A2C11D3CD3C12A-5A2C11DC5DC12A-5A2C12E11C7A-5A2C9E17C4A-5A2C5E8A8E9A-5A2E10A3-8A4E5A-5A2E6A4-15A4EA-5ABA6-23A-6ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-35ABA-36A"],
  lantern: ["外のあかり",30,"30,60|5b4a42,8b776c,ffffff,fff0b0,ffd977,6f5c52|-13AB2A-24A2B4A2-20A2B8A2-17AB12A-14A2B14A2-10A2B18A2-7AB22A-7A22-10AC11D3E2A-12AC2D12E2A-12AC2D12E2A-12AC2D12E2A-12AC2D12E2A-12AC2D12E2A-12AC2D12E2A-12AC2D12E2A-12AD14E2A-12AD14E2A-12AE16A-12A18-11AB18A-10AB18A-10AB18A-11A18-18AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-24AB2F2A-21A12-17AB12A-16AB12A-16AB12A-16AB12A-17A12"],
  fence: ["さく",56,"56,28|5b4a42,dcd3c4,fffdf6|-64A2-11A-11A-11A2-16AB2A-9ABA-9ABA-9AB2A-14AB4A-7AB3A-7AB3A-7AB4A-12AC2B3A-6ACB4A-5AC2B3A-5AC2B3A-12AC3B3A-4AC3B4A-3AC4B3A-4AC3B3A-10AC5B3A-2AC5B4A-AC6B3A-2AC5B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-6A3C6B3A4C5B4A3C6B3A3C6B3A5-AC2AC6B3AC2AC5B4ACAC6B3ACAC6B3AC4A2C2AC6B3AC2AC5B4ACAC6B3ACAC6B3AC4A2B2AC6B3AB2AC5B4ABAC6B3ABAC6B3AB4A-A3C6B3A4C5B4A3C6B3A3C6B3A5-4AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-6A3C6B3A4C5B4A3C6B3A3C6B3A5-AC2AC6B3AC2AC5B4ACAC6B3ACAC6B3AC4A2C2AC6B3AC2AC5B4ACAC6B3ACAC6B3AC4A2B2AC6B3AB2AC5B4ABAC6B3ABAC6B3AB4A-A3C6B3A4C5B4A3C6B3A3C6B3A5-4AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-8AC6B3A-2AC5B4A-AC6B3A-AC6B3A-9A9-4A9-3A9-3A9"],
  tulip: ["チューリップ",40,"40,34|5b4a42,eec05a,ffe38a,e0879a,a68bd3,f9a9b8,c9b2ec,83bf7b,a9d89a|-135A-3A2-3A-29ABA-ABCA-ABA-28AC2A2C2A2B2A-17A-3A-4A-AC7B3A-A-3A-4A-5ADA-ADA-2ADA2C7B3A2EA-AEA-2AEA-4AF2A2F2A2D2A2C7B3A2G2A2G2A2E2A-4AF2A2F2A2D2A2C7B3A2G2A2G2A2E2A-4AF7D3A2C7B3A2G7E3A-4AF7D3A2C7B3A2G7E3A-4AF7D3A-AC5B3A-AG7E3A-4AF7D3A-AC4B4A-AG7E3A-4AF7D3A-2AB6A-2AG7E3A-5AF5D3A-4AB4A-4AG5E3A-6AF5D3A-5A4-5AG5E3A-6AF3D5A-6H2-6AG3E5A-7AD6A-7H2-7AE6A-9A2D2A2-8H2-8A2E2A2-12A2-10H2-10A2-14H2A3-7H2A3-7H2A3-11HAI3A-6HAI3A-6HAI3A-10HAI4A-5HAI4A-5HAI4A-9AI5A-5AI5A-5AI5A-9AI5A-5AI5A-5AI5A-9AI5A-5AI5A-5AI5A-9HAI4A-5HAI4A-5HAI4A-9HAI3A-6HAI3A-6HAI3A-10H2AIA-7H2AIA-7H2AIA-11H2-A-8H2-A-8H2-A-12H2-10H2-10H2-14H2-10H2-10H2"],
  scope: ["ぼうえんきょう",44,"44,48|5b4a42,7f8cc0,9fc7ea,7aa8d2,c99f73|-36A4-38A2B4A-36AB7A-33A2B9A-31AB12A-29AB13A-29AB13A-28AB14A-26A3B14A-25AC2AB13A-24A2C3AB12A-24AC6AB10A-23A2C8AB7A2-23AC9D2AB5A-23A2C8D5A5-23AC9D5A2-25A2C8D6A-26AC9D6A-25A2C8D6A2-25AC9D6A-26AC8D6A2-25A2C8D6A-26AC8D6A4-24AC2A2C4D6AE2A2-24A3B2ACD6A3E2AEA-22A2B5AD5A2EAE2AEA-21AB7AD3A3E2AE2AE2A-19AB8AD2A-2AE2AE2AE2A-19AB7ADA2-2AE2A2E2A2E2A-18AB5A4-4AE2A2E2A2E2A-19AB2A2-7AE2A-AE2A-AE2A-19A2-9AE2A-AE2A-AE2A-29AE2A-2AE2A-2AE2A-28AE2A-2AE2A-2AE2A-27AE2A-3AE2A-3AE2A-26AE2A-3AE2A-3AE2A-25AE2A-4AE2A-4AE2A-24AE2A-4AE2A-4AE2A-23AE2A-5AE2A-5AE2A-22AE2A-5AE2A-5AE2A-21AE2A-6AE2A-6AE2A-20AE2A-6AE2A-6AE2A-19AE2A-7AE2A-7AE2A-18AE2A-7AE2A-7AE2A-17AE2A-8AE2A-8AE2A-16AE2A-8AE2A-8AE2A-16AEA-9AE2A-9AEA-17A-11A2-11A"],
  rocket: ["ロケット",44,"44,62|5b4a42,f28c82,d66d66,fffdf6,dce6ee,a9dcf0|-64A4-38A2BC3A2-35AB5C3A-33AB7C3A-31AB9C3A-29AB11C3A-27AB13C3A-26AB13C3A-25AB15C3A-23AB16C4A-22AB17C3A-22AB17C3A-21ADA20EA-20AD18E4A-20AD18E4A-20AD18E4A-19AD20E4A-18AD9A6D5E4A-18AD8AF6AD4E4A-18AD7AF8AD3E4A-18AD6AF10AD2E4A-18AD6AF10AD2E4A-18AD6AF10AD2E4A-18AD6AF10AD2E4A-18AD6AF10AD2E4A-18AD6AF10AD2E4A-19AD6AF8AD3E3A-20AD7A2F4A2D3E4A-20AD9A4D5E4A-20AD18E4A-20AD18E4A-20AD18E4A-21AD16E4A-22AD16E4A-22AD16E4A-22AD16E4A-22A2D14E4A2-21ACAD14E4ACA-20ACAD14E4ACA-19AC3AD12E4AC3A-17ABC3AD12E4ABC3A-16AB2C2AD12E4AB2C2A-15AB3C2A2D10E4A2B2C3A-14AB3C2A2D10E4A2B3C2A-13AB4C3AD10E4AB4C3A-11AB5C3A2D8E4A2B5C3A-10AB5C3A2D8E4A2B6C2A-9AB6C3A2D8E4A2B6C3A-7AB3C3A4-2AD6E4A-2A4B3C3A-6AC2A4-6AD6E4A-6A4C2A-7A2-10AD6E4A-10A2-21A10"],
  crater: ["クレーター",54,"54,24|5b4a42,ece8d6,a8a284,d8d3bc,c2bc9f,b9b394|-179A20-29A5B20A5-21A3B13A4B13A3-15A3B7A9C4A9B5D2A3-10A2B6A4C22A4D6A2-7AB5DA2C30A2D6A-5AB4D2AC34AD6A-3AB3D3AC36AD6A-AD7AE2C32E2AD7A2FD6AE5C26E5AD6FA2F2D6A2E8C16E8A2D6F2A2F3D7A2E28A2D7F3A-AF4D7A5E18A5D7F4A-3AF5D10A18D10F5A-5AF7D32F7A-7A2F10D22F10A2-10A3F36A3-15A3F30A3-21A5F20A5-29A20"],
  sakura: ["桜の木",58,"58,66|5b4a42,ffe6ed,fbc6d4,f0a2b8,ffffff,b98a72,966a55|-82A10-45A3B10A3-41AB15CA-38A2B16C2A2-35AB19C2DA-33AB13C4B5CDA-31AB10C13B2DA-29AB9C16DB2A-28AB8C18DBA-27AB7C20D3A-26AB6C24A-25AB6C13E2C11A-24AB6C13E2C11A-23AB6C28A-22AB5C29A-19A3B6C30A3-14A2B8C3E2C29A2-11AB10C3E2C30DA-9AB11C35D2A-7AB11C37D2A-5AB10C39D3A-4AB8C41D3A-3AB7C43D4A-2AB6C43D5A-AB6C44D6A2B5C45D6A2B5C35E2C7D7A2B4C7E2C27E2C6D8A2C11E2C12E2C21D8A-AC24E2C20D8A-2AC14D4C7D4C15D10A-2ADC11D19C11D12A-3AD4C4D26C4D14A-4AD52A-5AD50A-7AD17AD12AD17A-9A2D14A-A3D6A3-AD14A2-12A2D10A2-4A8-4A2D10A2-16A10-6AF2G4A-6A10-34AF2G4A-50AF2G4A-50AF2G4A-50AF2G4A-50AF2G4A-50AF2G5A-16D2-31AF3G4A-49AF3G4A-49AF3G4A-49AF3G4A-34D2-13AF3G4A-48AF4G4A-48AF4G4A-48AF4G4A-11D2-35AF4G5A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G5A-45AF7G4A-45AF7G4A",[3,4,5]],
  koi: ["こいのぼり",56,"56,62|5b4a42,ffe38a,d9a871,bb8850,9fc7ea,7aa8d2,ffffff,4b3e39,f9a9b8,e0879a|-4A3-52AB3A-50AB5A-49AB5A-50AB3A-51A5-51AC2DA-19A2-23A-6AC2DA-13A6E2A6-16AFA-5AC2DA2-3A9E14A4-10A2FA-6AC2DAEA3E27A3-5A2EFA-7AC2DAE4A3E27A-2A2E2F2A-7AC2DAE3AG3AE27A2E3F2A-8AC2DAE2AG5AE4GE5GE4GE10AE5A-9AC2DAE2AG2H2GAE4G2E4G2E3G2E15A-9AC2DAE2AG2H2GAE4G2E4G2E3G2E9F2E3A-10AC2DAE2AG5AE4GE5GE4GE10F4E2A-9AC2DAE3AG3AE14F13AF4EA-9AC2DAE4A3E9F19A2F5A-8AC2DAE9F20A6-2A2F4A-7AC2DAF21A8-10A2F2A-7AC2DAF14A7-20AF2A-6AC2DAF8A6-28A2-7AC2DA9-43AC2DA-18A5-28AC2DA-11A7I5A5-14A2-7AC2DA12I17A3-10AJ2A-6AC2DAI31A3-5A2J2A-7AC2DAI4A3I27A-2A2I2J2A-7AC2DAI3AG3AI27A2I3J2A-8AC2DAI2AG5AI4GI5GI4GI16A-9AC2DAI2AG2H2GAI4G2I4G2I3G2I9JI5A-9AC2DAI2AG2H2GAI4G2I4G2I3G2I9J2I3A-10AC2DAI2AG5AI4GI5GI4GI4J10I2A-9AC2DAI3A2GA2I13J14AJ5A-9AC2DAI5AI8J21A3J4A-8AC2DAI8J18A9-3AJ4A-7AC2DAJ20A6-13A2J2A-7AC2DAJ13A7-21A2JA-6AC2DAJ6A7-30AJA-5AC2DA7-38A-6AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA-51AC2DA",[4,5]],
  himawari: ["ひまわり",40,"40,60|5b4a42,ffd95a,efb83c,b98a5c,96693f,83bf7b,669f5f,a9d89a|-14A3-6A3-27AB2CA-4AC3A-26AB3A-4AC3A-26AB4A-2ABC3A-26AB5A2B2CB2A-20A3-3AB5A2B5A-3A3-13AB3A2-AB12A-A2C3A-12AB5A3B10A3C5A-12ACB9A6B4C6A-13AB7A2D6A2BC6A-15AB5AD9EAB4CA-17AB3AD10E2AB3A-19AB2AD10E2AB2A-16A4B2AD11E3AB2A4-10A2B6AD11E3ABC5A2-7AC4B4AD11E3AC8A-6AC3B5AD10E4AC8A-7A2B6AD9E5AC6A2-10A4B2AD8E6ABCA4-16AB2AE2D2E8AB2A-19AC2BAE12AB3A-17AC3B2AE10AB4CA-15AC4B3A2E6A2C7A-13AC4B5CA6C10A-12AC4BA3BC3B4C2A3C5A-12AC3A2-ABC4B4C3A-A2C3A-13A3-3AC5A2B2C3A-3A3-20AC5A2BC4A-26AC4AFGAC4A-26AC3A2FGA2C3A-26AC3A2FGA2C3A-27A3-AFGA-A3-32AFGA-36AFGA-A10-25AFGA2H10A-24AFGAH12A-23AFAFH12FA-14A4-4AFAF3H8F3A-11A3H4A3-AFGAF12A-11AH10A2FGA3F8A2-11AH12AFGA-2A8-12AF2H10F2AGA-22AF4H6F4AGA-23A2F10A2FGA-25A2F6A2-AFGA-27A6-3AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-36AFGA-37A2",[6,7,8]],
  suika: ["すいか",44,"44,32|5b4a42,83bf7b,fff3cf,f28c82,de6f68,669f5f,4b3e39|-309A42-AB4C2D27E3C2B2F2A2B4C2D26E4C2B2F2A2B4C2D26E4C2BF3A-AB3C2D26E4C2BF2A-2AB3C2D8GD13GD2E5C2BF2A-2AB4C2D7GD13GDE5C2BF3A-2AB4C2D23E5C2BF3A-3AB3C2D14GD7E6C2BF2A-4AB4C2D13GD6E6C2BF3A-4AB4C3D17E7C3F4A-5AB4C2E2D14E8C2BF3A-6AB5C2E3D4GD5E2GE6C2BF4A-7AB5C2E6GE7GE5C2BF4A-9AB5C3E16C3BF4A-11AB5C3E14C3BF4A-12AF2B4C5E8C5BF5A-13AF2B5C14BF6A-15A2F2B6C8B2F6A2-18AF4B11F7A-21A2F18A2-24A2F14A2-28A3F8A3-33A8",[6,7,8]],
  kabocha: ["かぼちゃのランプ",46,"46,42|5b4a42,83bf7b,669f5f,ffd5a3,f3a45c,f9b974,eb9a50,dd853d,fff0b0|-21A4-41AB2C2A-40AB2C2A-40AB2C2A-40AB2C2A-40AB2C2A-40ABA2CA-31A4-4A3D2A3-4A4-20A2E4A2-AD7FA-A2E4A2-16A2E8AD8F2AE8A2-13AE9AD9F3AE9A-11AE9AD7F6GAE8HA-9AE9AD6F9GAE8HA-8AE8AD6F10G2AE7HA-7AE9AD5F11G2AE7H2A-6AE8AD2AD2F12AG2AE7HA-5AE9ADAIADF11AIAGAE7H2A-4AE9A2I3AF10AI3A2E7H2A-4AE9AI5AF8AI5AE7H2A-3AE9A2I6AF6AI6A2E6H3A-2AE9AI7AF6AI7AE6H3A-2AE9A8F8A8E6H3A-2AE9AD3F16G3AE6H3A-2AE9AD3F16G3AE6H3A-2AE9AD3F15G4AE5H4A-2AE9ADA20GAE5H4A-2AE9A2I20A2E5H4A-2AE9A2I20A2E5H4A-2AE9A2I3AI12A3IA2E4H5A-3AE9A2I2A3I10AG2A2E5H4A-4AE9ADA2F2AI4A3I3AG3AE4H5A-4AE9AD2F4A2I2AF2A3G4AE3H6A-5AE9AF7A2F4G5AE3H6A-6AE9AF12G6AE2H7A-7AHE7HAF10G6AE2H7A-8AH9AGF7G8AH9A-9AH9AG14AH9A-11AH9AG12AH9A-13A2H8AG10AH8A2-16A3H2A3-AG8A-A3H2A3-21A2-5A8-5A2",[9,10,11]],
  momiji: ["もみじの木",58,"58,66|5b4a42,ffcf9a,f7a56a,e58049,f28c82,b98a72,966a55|-82A10-45A3B10A3-41AB15CA-38A2B16C2A2-35AB19C2DA-33AB13C4B5CDA-31AB10C13B2DA-29AB9C16DB2A-28AB8C18DBA-27AB7C20D3A-26AB6C24A-25AB6C13E2C11A-24AB6C13E2C11A-23AB6C28A-22AB5C29A-19A3B6C30A3-14A2B8C3E2C29A2-11AB10C3E2C30DA-9AB11C35D2A-7AB11C37D2A-5AB10C39D3A-4AB8C41D3A-3AB7C43D4A-2AB6C43D5A-AB6C44D6A2B5C45D6A2B5C35E2C7D7A2B4C7E2C27E2C6D8A2C11E2C12E2C21D8A-AC24E2C20D8A-2AC14D4C7D4C15D10A-2ADC11D19C11D12A-3AD4C4D26C4D14A-4AD52A-5AD50A-7AD17AD12AD17A-9A2D14A-A3D6A3-AD14A2-12A2D10A2-4A8-4A2D10A2-16A10-6AF2G4A-6A10-34AF2G4A-50AF2G4A-50AF2G4A-50AF2G4A-50AF2G4A-50AF2G5A-49AF3G4A-49AF3G4A-49AF3G4A-49AF3G4A-17D2-30AF3G4A-48AF4G4A-48AF4G4A-34D2-12AF4G4A-48AF4G5A-47AF5G4A-47AF5G4A-10D2-35AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G4A-47AF5G5A-45AF7G4A-45AF7G4A",[9,10,11]],
  yuki: ["雪だるま",40,"40,58|5b4a42,7f8cc0,ffffff,dce6ee,f28c82,d66d66,4b3e39|-14A12-27AB12A-26AB12A-26AB12A-26AB12A-24A3B12A3-21AB2AB12AB2A-20AB3A12B3A-20AB18A-21A18-25A3C6A3-27AC12A-25AC14A-23AC16A-21AC17DA-19AC19DA-17AC20D2A-16AC20D2A-16AC20D2A-16AC20D2A-15AC20D4A-14AC20D4A-14AC20D4A-15AC18D4A-16AC17D5A-16AC16D6A-17AC14D6A-18ADA18DA-19AE18A-19AE15A4EA-18AE14AE2F2A2-18AF14AE2F2A2-17A2F14AE2F2A3-15AC2A15E2F2AC2A-13AC17AE2F2AC2DA-11AC18AE2F2AC3DA-10AC18AE2F2AC3DA-9AC19AE2F2AC3D2A-8AC19AE2F2AC3D2A-7AC15G2C3AE2F2AC3D3A-6AC15G2C4A4C4D3A-6AC29D3A-6AC29D3A-6AC28D4A-6AC15G2C11D4A-6AC15G2C11D4A-7AC26D4A-8AC25D5A-8AC24D6A-9AC22D6A-10ADC20D7A-11AD2C17D7A-13AD3C12D9A-15AD6C4D12A-17A2D18A2-20AD16A-23A3D10A3-27A10",[12,1,2]],
  usagi: ["雪うさぎ",42,"42,34|5b4a42,a9d89a,83bf7b,ffffff,dce6ee,e5747f|-95A3-8A3-27AB2CA-6ABC2A-26AB3CA-4AB3CA-26AB4A-4AB3CA-26AB4CA-2AB4CA-26AB4CA-2AB3C2A-26AB5CA2B4C2A-26AB5CA9-26AB2A4D8A4-24A2D16A2-20A2D20A2-17AD24A-14A2D26A2-11AD30A-10AD30A-9AD32A-7AD33EA-5AD34E2A-4AD34E2A-3AD35E3A-2AD8F2D6F3D16E3A-2AD7F4D5F3D16E3A-2AD8F2D6F3D16E3A-2AD35E3A-2AD35E3A-2AD34E4A-2AD34E4A-2AE38A-2AE38A-3AE36A-4AE36A-5A36",[12,1,2]]
};
const SMALL = {"star":"14,14|5b4a42,ffe38a,f2bf4e,fff6cf|-6A2-11ABCA-10ABDA-9AD2C2A-5A4D2B2A4-AD6B4C2A2B9C3A-ACB6C3A-3A2B5CA2-5AB6A-5AB2C2B3CA-4AC3A2CBCA-4AC2A-2AC2A-5A2-4A2","drop":"24,24|5b4a42,f2c358,fff4c4,ffe38a,ffffff|-59A2-21AB2A-20AC2A-20AC2A-19AC3DA-15A3C4D2A3-7A5C6D4CDA5-AC10D5CD3B3A-AC9D8B3A-2AC3D2E2D9B4A-3AD4E3D8B3A-4ACD3E2D9B3A-5AD14B2A-6ACD13B2A-6AC2D12B2A-6AD14B2A-6AD14B2A-6AB3D6B7A-6AB16A-7A4B8A4-12A8","drop2":"24,24|5b4a42,e891b4,ffe0ec,f9b9d3,ffffff|-59A2-21AB2A-20AC2A-20AC2A-19AC3DA-15A3C4D2A3-7A5C6D4CDA5-AC10D5CD3B3A-AC9D8B3A-2AC3D2E2D9B4A-3AD4E3D8B3A-4ACD3E2D9B3A-5AD14B2A-6ACD13B2A-6AC2D12B2A-6AD14B2A-6AD14B2A-6AB3D6B7A-6AB16A-7A4B8A4-12A8","hart":"14,13|5b4a42,ffc9d2,f28fa0|-2A4-2A4-3AB4A2B3CA-AB3C3B3C3A2B2C10A2BC11A2BC11A2BC11A-ABC9A-3AC8A-5AC6A-7AC4A-9AC2A-11A2","hart0":"14,13|c9a9b5,ffffff|-2A4-2A4-3AB4A2B4A-AB12A2B12A2B12A2B12A2B12A-AB10A-3AB8A-5AB6A-7AB4A-9AB2A-11A2","rice":"26,24|5b4a42,ffffff,dce6ee,c5ebe2,a5d8cc,7fbcae|-61A8-16A2B7CA2-13AB10C2A-11AB13CA-9AB14C2A-7AB16C2A-6AB16C2A-6AB17CA-6AB17CA-4A24-AD24A2D24A-A24-2AE19F3A-2AE19F3A-3AE17F3A-5AE15F3A-7AE12F4A-9AE9F5A-11AF12A-13A3F6A3-17A6","hoshi":"26,26|5b4a42,ffe6ed,fbc3d3,ee9db4|-38A2-23AB2A-22AB2A-16A3-2AB3CA-2A3-9AB3A-AB2C2A-ACD2A-8AB4A2B2C2A2CD3A-8ABC3B4C4B3DA-9AC5BC5BD2A-11AC12A-10A3C12A3-6A2B4C14A2-3AB7C10D5A-2AB3C12D7A-3A2DC13D4A2-6A3C11DA3-10AC12A-11ACB2C4D2C4DA-9AD4C4D4C2D2A-8AD4A2C2D2A2D4A-8AD3A-AC2D2A-AD3A-9A3-2ACD3A-2A3-16AD2A-22AD2A-23A2","mika":"26,26|5b4a42,fbe3a1,c4946a,f28c82,e3b98e|-34A4-20AB3C2A-18AB3C2A-18B5CA-18AB4CA-18AB5CA-17AB6DA-17AB6A-18AB6A-17AEB3DB2A-17AEB6A-17AEB6CA-16AEB7A-16AEB8A-15AEB9-16AEB4DB4A-9A-4AE11A2-4A3CA-3ACE12A4EC3A-4ACE15C3A-6ACE12C4A-8AC2E9C4A-10AC13A-12A2C9A2-15A9","man":"26,28|5b4a42,ffffff,dce6ee,f0d3a2,ddb985|-10A6-19AB4C2A-12A7B4C2A7-5AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4AB4C2AB4C2AB4C2A-4A22-4AD18E2A-4AD18E2A-4AD18E2A-4AD18E2A-4AD17E3A-4AD17E3A-5AD15E3A-6AD14E4A-7AD12E4A-9AED8E5A-11AE12A-13A2E8A2-16A3E2A3-21A2","purin":"28,26|5b4a42,f28c82,c99368,fff0b8,efd58a,dacdf2,b4a0db|-13A2-25AB2A-23AB4A-22AB4A-22AB4A-22AB4A-20A10-17AC10A-15AC12A-14AC12A-14AC12A-14AC5AC6A-13ADA2C2ADA2C2A2EA-12AD3A2D4A2E3A-12AD12E2A-11AD13E3A-8A3D13E3A3-5AF2AD14E2AF2A-3AF4A16F4A-AF26A2GF24GA2G3F20G3A-A2G5F12G5A2-4A2G18A2-8A6G6A6-16A6","shut":"22,26|5b4a42,ffffff,dce6ee,f0d3a2,ddb985|-8A6-11A5B4C2A5-5AB3CAB4CAB3C2A-3AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB4CAB4CAB4C2A-2AB2A14C2A-2ABAD13EACA-3A2D13EA2-5AD12E2A-6AD12E2A-6AD11E3A-7AD9E3A-8AED7E4A-9AE10A-11A2E6A2-14A6","note":"28,24|5b4a42,fffdf6,8b776c,f28fa0,e6d8c0|-30A24-3AB24A-AC2B22C2A2BC2B20C2BA2B3CB18CB3A2B4CB16CB4A2B5CB14CB5A2B6C2B10C2B6A2B8CB3A2B3CB8A2B9CBAD2ABCB9A2B10AD4AB10A2B9AD6AB9A2B9AD6AB9A2B10AD4AB10A2B11A4B11A2B26A2B26A2B26A2E26A2E26A-A26","gift":"34,34|5b4a42,ffe38a,f9a9b8,fff3cf,e0879a,ffd0d9|-41A7-6A7-13AB7A2-2A2B7A-11AB10A2B10A-9AB5A2B4A2B4A2B5A-8AB4A-2AB3AB4A-2AB4A-8AB4A4B3AB4A4B4A-9AB10A2B10A-11AB8A-2AB8A-7A8B4A8B4A8-AC8A4C2D4C2A4C8A2C14D4C14A2C14D4C14A2E14D4E14A2E14D4E14A-A14D4A14-3AF3C9D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AF2C10D4C9E3A-4AC12D4C9E3A-4AC12D4C9E3A-4AC12D4C8E4A-4AE12D4E12A-4AE12D4E12A-4AE12D4E12A-5A28","play":"28,26|8b776c,5b4a42,e5d8f8,c9b2ec,a68bd3,ffffff,f28c82,ffe38a|-69A2-26A2-26A2-26A2-17B9A2B9-7BC18D2B-5BC19D3B-3BC4D19EB-2BC3D2F3D15EB-2BC2D3F3D11G3DEB-2BC2D3F3D11G3DEB-2BCD2F7D9G3DEB-2BCD2F7D5H3D5EB-2BCD4F3D7H3D5EB-2BCD4F3D7H3D5EB-2BD22E2B-2BED19E4B-2BE24B-3BE22B-5B2E18B2-8B18","kinoo":"34,32|5b4a42,e8daf5,cdb3e4,f6eefc,a98bc9,fff7e8,e6d3b5|-15A4-26A4B4A4-20A2B12A2-16A2B16A2-13AB8C8B3CA-11AB6C8D2C6A-9AB6C8D5C5A-7AB5C9D6C5EA-6AB4C2D2C7D4C6EA-5AB4C2D4C7D2C8EA-4AB3C3D4C17EA-3AB4C3D4C17E2A-2AC28E2A-2AC22D3C3E2A-AC23D4C2E3A2E24D2E6A2E32A2E32A-A32-11AF9G3A-20AF10G2A-20AF10G2A-20AF10G2A-20AF10G2A-20AF10G2A-19AF11G3A-18AF11G3A-18AF11G3A-18AF12G2A-18AF12G2A-18AF12G2A-19A14","kiri":"34,28|5b4a42,f8e6c8,c99f73,d9b48a,b98f61|-48A6-24A4B6A4-18A2B14A2-14A2B7C4B7A2-11AB6C10B6A-10AB4C3B8C3B4A-10AB4C3B8C3B4A-10AB5C12B5A-10A2B7C6B7A2-10ADA2B16A2EA-10AD3A3B10A3DE2A-9AD7A10D4E3A-8AD21E3A-8AD21E3A-7AD23E3A-6AD23E3A-6AD23E3A-6AD24E2A-5AD25E3A-4AD25E3A-4AD25E3A-4AD26E2A-3AD27E3A-2AD27E3A-2AD27E3A-2AE30A-3A30","mizu":"32,30|5b4a42,a9d6f2,7db6dd,dcf1fc,ffffff|-47A2-29ABCA-28ADBA-27AD3BA-25AD4BCA-24AD3B3A-23AD4B4A-22AD3B5A-20A2D3B7A2-16A2D5B8DA2-13AD6B10DBA-11AD6B14A-9AD5B17A-7AD4B2EB16CA-5AD4B2E3B15C2A-4AD3B3E4B14C2A-4AD3B3E4B14C2A-4AD2B4E4B14C2A-4AD2B5E2B15C2A-4AD2B21C3A-4ADB21C4A-4AB21C5A-5AB19C5A-7ACB16C5A-8AC3B12C7A-9A2C18A2-12AC16A-15A2C12A2-18A12","saboo":"30,40|5b4a42,f9a9b8,e0879a,c7ebb8,a9d89a,83bf7b,ffffff|-13A4-25AB4A-23AB5CA-21AB5C3A-20AC8A-20AC8A-20A2C6A2-19AD2A6EFA-17AD5E5F2A-16AD3E8FA-2A3-11AD2E9FA-AE3A-9AD3E9F2AE4FA-3A4-AD2E10F2AE4F2A-AE3FA2D2E10F2AE4F2A2E4F2AD2E3GE6F2AE4F2A2E4F2AD2E3GE6F2AE4F2A2E4F2AD2E10F2AE4F2A2E4F2AD2E10F2A4EF2A2E4F2AD2E10F2AE3AF2A2E3A4D2E10F2AE3AF2A2E2AE3AD2E7GE2F2AF3AFA-AE2AE3AD2E7GE2F2AF3A2-3AEAE3AD2E10F2A5-5A2F3AD2E10F2A-10A5D2E10F2A-14AD2E10F2A-14AD2E3GE6F2A-14AD2E3GE6F2A-14AD2E10F2A-14AD2E10F2A-14AD2E10F2A-14AD2E9F3A-14AD2E7GEF3A-14AD2E7GEF3A-14AD2E8F4A-15AE9F3A-16AE7F5A-17AF10A-19AF8A-21AF6A","ishi":"34,36|5b4a42,e2e8ee,c3cdd8,9aa8b8,eef2f6,d5dce4,a9b5c3|-116A7-25A2B5C2A2-22AB7C4A-20AB6C7A-18AC14DA-17AC14DA-17AC13D2A-17ADC10D4A-18AD4C3D6A-20A2D10A-19A7D3A5-17A2E7A3E3F2A2-14AE14F5A-12AE7F14A-10AFE4F16G2A-9AF21G2A-9AGF18G4A-9AG3F14G5A-11AG5F7G8A-13A2G17A-16A3G11A4-13A3B3A11B4A3-8A2B21C3A2-5AB11C17A-3AB7C22DA-AC5BC24D2A2DC28D3A-ADC25D4A-3AD3C19D6A-5AD8C7D11A-7A2D22A2-10A5D12A5-17A12","kumo":"60,26|a9bdd2,ffffff,d5e2ee|-83A9-49A2B9A3-44A2B14A-42AB17A-40AB19A-38AB21A-A7-28AB23AB7A3-25AB34A2-17A6B37A2-12A3B45A-10AB49A-8AB50A-7AB52A-5AB53A-5AB52CA-4AC2B51CA-4AC2B51CA-5ACB51CA-5AC2B49CA-7AC51A-7AC51A-8AC49A-10AC47A-12A47","kami":"56,34|5b4a42,cbc9e6,a8a6cf,8683b3,ffe38a|-77A10-44A2B10A2-40A2B14A-38AB8C2B7A-36AB4C11B4A-35AB3C14B3A10-24AB2C17B9C3A2-17A5B2C19B8C5A2-12A3B6C21B6C8A-10AB9C36A-8AB9C38A-6AC48A-5AC49DA-3ADC48D2A-3ADC49DA-3AD2C47DA-5ADC47DA-5AD2C45D2A-5AD48A-7AD47A-8AD22A5D18A-10A22E5A18-31AE5A-48AE5A-48AE5A-48AE5A5-44AE11A-42AE10A2-44A4E4A2-49AE3A-50AE2A2-50AEA2-51AEA","omori":"34,30|5b4a42,9aa8b8,ccd5de,8493a5,a9b5c3,ffffff|-48A6-27AB6A-25AB8A-23AB4A2B4A-22AB3A-2AB3A-22AB2A-4AB2A-22AB2A-4AB2A-22AB3A4B3A-20A16-17AC13D3A-16AC13D3A-15AC3E12D3A-14AC3E12D3A-14AC3E12D3A-13AC3E14D3A-12AC3E2F3E4F3E2D3A-12AC3E2F3E4F3E2D3A-11AC3E3F3E4F3E3D3A-10AC3E3F3E4F3E3D3A-10AC3E3F3E4F3E3D3A-9AC3E4F3E4F3E4D3A-8AE7F3E4F3E4D3A-8AE7F3E4F3E5D2A-7AE23D3A-6AE23D3A-5AE25D3A-4AD28A-4AD28A-5A28","fl1":"13,13|c96a7d,f9a9b8,ffd95a|-6A-11ABA-9AB3A-5A4B3A4-AB11A2B4C3B4A-AB3C3B3A-3A2BC3BA2-4AB7A-4AB7A-4AB2A3B2A-5A2-3A2","fl0":"13,13|c9bdb3,ffffff,eee7da|-6A-11ABA-9AB3A-5A4B3A4-AB11A2B4C3B4A-AB3C3B3A-3A2BC3BA2-4AB7A-4AB7A-4AB2A3B2A-5A2-3A2","n_ringo":"28,28|5b4a42,8fcf82,8b776c,ffb0a5,69ad61,f0695c,cc473d|-42A4-23AB4A-22AB5A-21CAB5A-20A3B5A-15A4D2A2EB2EA-14AD8A2E2A-13AD11A2-13AD6F8A-11AD5F10GA-9AD4F12G2A-8AD3F13G2A-7AD4F14G2A-6AD3F15G2A-6AD3F14G3A-6AD2F15G3A-6AD2F15G3A-6AD2F14G4A-6AD2F14G4A-7AF14G4A-8AF13G5A-9AGF9G6A-11AG4FG9A-13A2G10A2-16A2G6A2-20A6","n_mikan":"28,28|5b4a42,8fcf82,ffd08f,69ad61,f9a63f,dd8420|-97A3-24AB3A2-22AB5A-21AB6A-16A4CADB4DA-14AC6AD2BD2A-12A2C8A2D2ACA2-9AC7E5A2E3FA-7AC6E12F2A-6AC4E15FA-5AC4E16F2A-4AC3E17F2A-4AC3E16F3A-4AC2E17F3A-4AC2E17F3A-4AC2E16F4A-5AE16F4A-6AE15F5A-7AFE11F6A-9AF3E5F8A-11AF14A-13A3F8A3-17A8","n_momo":"28,28|5b4a42,8fcf82,69ad61,ffe3dd,ee8c8c,fbb6b0|-71A4-23AB4A-22AB5A-22AB5A-13A10B4CA-11AD7ED2AC4A-10AD8ED3A2CA2-9AD6F3ED3F2AFEA-7AD5F5EF7E2A-6AD4F6EF8EA-5AD4F6EF9E2A-4AD3F7EF9E2A-4AD3F7EF9E2A-4AD2F8EF8E3A-4AD2F17E3A-4AD2F17E3A-4AD2F16E4A-5AF16E4A-6AF15E5A-7AF13E5A-9AE4F3E9A-11AE4FE9A-13A2E10A2-16A4E2A4-22A2","n_saku":"28,28|5b4a42,8fcf82,69ad61,ffa0a4,e8505b,c23440|-45A4-23AB4A-21CAB5A-20CACB5A-18C-CACB4CA-16C2-C-A2C4A-16C-2C-3A4-16C2-3C-22C-4C-21C2-4C-21C-5C-20C-7C-15A6-6C-13A2D4E2A-4A5-9AD5E3FA-2AD4EA2-7AD3E6FA2D5E2FA-5AD3E7FAD3E5FA-5AD2E7FAD3E7FA-4AE9FAD2E7F2A-4AE9FAE9F2A-5AE7F2AE9F2A-5AF2E2F5A2E7F3A-6A2F6A-AFE4F4A-9A6-3AF7A-20A7","n_budo":"28,28|5b4a42,8b776c,8fcf82,69ad61,a383d8,d5c3f2,7f5fb8|-16A3-22B2AC3A-21B2AC4A-20B2AC5A-19B2-AC5A-11A-5A4-ADC2D2A-8A2EA2-2AFE3A-A2D2A2-7AFE4A2FE4GA2FA2E2A-5AE6AE6GAE6GA-4AE6AE6AE7GA-4AE6AE6AE6G2A-4AE5A5EGA5E2G3A-5AG3AFE4A2FE4AG3A-7AGAFE5AFE5GAGA-9A2E6AE6GA2-10AE7AE6G2A-11AE5GAE5G2A-12AGE2GA6G4A-13AG2AF2E3GAG2A-15A3E5GA3-17AE6G2A-18AE6G2A-18AE5G3A-19AGEG4A-21AG4A-23A4","n_lemon":"28,28|5b4a42,fff5bd,ffe066,e5bb37|-205A10-17AB10A-14A2B12A2-11AB6C8BDA-10AB4C12A-8A2B4C14A2-5AB5C15D2A-3AB5C16D3A-2ADB3C15D5A-3AC17D5A-5A2C14D4A2-7AC13D5A-9ADC9D6A-11AD14A-13A2D10A2-16A3D4A3-21A4","n_hosi":"28,28|8b776c,5b4a42,ffe38a,fff8d0,efb83c|-41A2-26A2-26B2-25BC2B-23BD4B-21BD4CEB-20BD3C2EB-19BD3C5B-14B5D3C5B5-8B2D7C11B2-5BD9C11E2B-4BD4C15E3B-4BD2C16E4B-5BDC15E4B-7BC14E4B-9BC13E3B-11BC12E2B-12BDC11E2B-12BC13EB-12BC13EB-11BC5E2C7E2B-10BC3E6C4E3B-11BE6B2E6B-12BE4B2-2B2E4B-13B4-6B4","n_tuki":"28,28|5b4a42,8fcf82,69ad61,fff0b0,e6c860,ffffff|-8A3-24AB3A2-22AB5A-21AB6A-21AB5A-20A3CB3CA-18AD3A2C3A-17AD3E3A3-17AFD3E2A-19AF2D3E2A-19AF3D2E2A-18AF3D3EA-19AF3D3EA-19AF2D5A-19AF2D5EA-18AF2D6A-18AF2D7A-17AFD8A-17AF2D8A2-7A-8AFD10A7EA-7AD16E3A-8AD14E3A-10AED10E4A-12AE3D5E5A-14AE10A2-16A3E5A2-21A5","n_shat":"28,28|5b4a42,ffffff,d5e1ea,ffd199,f0a24a,d3802a|-39A6-21AB4C2A-14A6B5C3A6-7AB3C2AB5C3AB2C3A-5AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB5CAB5C2AB4C3A-4AB2A18C2A-4ABAD13E3F2ACA-4A2D14E3F3A2-4A2D2E15F3A2-5A2DE14F3A2-7ADE14F3A-8AE14F4A-9AE12F4A-11AE9F5A-13AF2E3F7A-15AF10A-17A2F6A2-20A6","n_niji":"28,28|5b4a42,8fcf82,69ad61,f28c82,f9b974,ffffff,ffe38a,a9d89a,9fc7ea,c9b2ec|-42A3-24AB3A2-22AB5A-21ACB5A-20A2CB4CA-15A4D2AC2BC2A-14AD7A2C2A-13A2D10A4-11AD16A-10AE3F2E11A-9AE3F4E11A-7AE5F3E12A-6AG20A-6AG20A-6AG20A-6AH20A-6AH20A-6AH20A-6AH20A-7AI18A-8AI18A-9AI16A-11AJ14A-13AJ12A-15A3J6A3-19A6","n_yuki":"28,28|5b4a42,8fcf82,8b776c,ffffff,69ad61,eef6fd,bcd3e6|-42A4-23AB4A-22AB5A-21CAB5A-20A3B5A-15A4D2A2EB2EA-14AD8A2E2A-13AD11A2-13AD6F8A-11AD5F10GA-9AD4F12G2A-8AD3F13G2A-7AD4F14G2A-6AD3F15G2A-6AD3F14G3A-6AD2F15G3A-6AD2F15G3A-6AD2F14G4A-6AD2F14G4A-7AF14G4A-8AF13G5A-9AGF9G6A-11AG4FG9A-13A2G10A2-16A2G6A2-20A6","n_mizu":"28,28|5b4a42,8fcbee,62a6d3,d8f0fd|-41A2-25ABCA-24ADBA-23AD2BCA-22AD3BA-21AD3B2CA-19AD4B3CA-18AD3B5A-17AD4B6A-15A2D3B7A2-13AD4B10A-11AD5B10CA-10AD3B12CA-9AD3B14CA-8AD3B14CA-8AD2B14C2A-7AD3B14C3A-7AD2B14C2A-8ADB14C3A-8AB14C4A-9AB12C4A-10ACB10C5A-11A2C3B2C7A2-14AC10A-17A3C4A3-21A4","tr0":"56,64|5b4a42,f0d3a2,b98f61,96703f|-2659A2-53AB2A-51AB4A-49AB6A-43A6B6A6-35A3C5AB6AC5A3-30A2C9AB4AC9A2-27AC12AB2AC11DA-25AC14A2C11D3A-23AC27D5A-21AC26D8A-20AD3C20D11A-20AD7C12D15A-21AD32A-23AD30A-25A2D26A2-28A3D20A3","tr1":"56,64|5b4a42,8fcf82,69ad61,b98f61,96703f|-2090A6-8A6-34A2B6A2-4A2B6A2-31AB10A-2AB10A-29ACB11A2B11CA-28AC2B9CA2CB9C2A-28AC5B2C5A2C5B2C5A-29AC10AC2AC10A-31A3C5A2-C2-A2C5A3-35A5-3C2-3A5-46C2-54C2-54C2-54C2-54C2-46A8C2A8-35A3D8C2D8A3-30A2D24A2-27AD27EA-25AD27E3A-23AD27E5A-21AD26E8A-20AE3D20E11A-20AE7D12E15A-21AE32A-23AE30A-25A2E26A2-28A3E20A3","tr2":"56,64|5b4a42,c7ebb8,a9d89a,83bf7b,c99f73,a97f55|-976A8-46A2B8A2-42A2B10C2A2-39AB12C4A-37AB13C5A-35AB12C7DA-33AB9C11D2A-31AB8C13D3A-30AB7C14D3A-29AB7C16D3A-28AB6C16D4A-28AB5C17D4A-28AB5C17D4A-28AB4C18D4A-28AB4C17D5A-28AB3C18D5A-28AB3C17D6A-28AC2BC17D6A-28AC19D7A-29AC17D7A-30ADC15D8A-31ADC12D9A-32AD4C6D12A-33AD20A-35AD18A-37AD16A-39A2D12A2-42A3D6A3-47A6-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-50AE2F2A-51A4","tr3":"56,64|5b4a42,c7ebb8,a9d89a,83bf7b,c99f73,a97f55|-79A10-43A3B10A3-38A2B16A2-35AB18C2A-33AB19C3A-31AB12C7B2C2DA-29AB10C15DA-27AB9C17D2A-25AB8C19D3A-24AB7C20D3A-23AB7C22D3A-22AB6C23D3A-21AB6C25D3A-20AB5C28DA-20AB5C29A-19AB5C31A-18AB5C31A-17A2B4C32A2-14A2B6C34A2-11AB8C35DA-9AB9C36DA-7AB10C36D2A-5AB9C38D3A-3AB8C40D4A-2AB7C41D4A-AB7C41D6A2B6C42D6A2B5C42D7A2B4C43D7A2C46D8A2C45D9A-AC16DC8DC16D10A-2ADC13D14C12D12A-3AD4C5D22C5D14A-5AD48A-6AD48A-7A2D44A2-10AD15A4D4A4D15A-13A3D10A2-AE2A4F2A-A2D10A3-17A10-3AE4F4A-3A10-33AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-46AE4F4A-47A8","gr0":"40,16|4f8a4a,7fc06f,9ad486|-227A-12A-25ABA-11CA-16A-6AB2A-5A-5C2A-14ABA-4AB2A-5ACA-4C2A-6A-6AB2A-4A4-5AC2A-3C3A-4ABA-4AB2A-4A2C2A-6AC2A-2C3A-3AB2A-3AB2A2-3AB2AC2A-5AC3A-C4A-AB2A-4ABACA2-2AB2AC3A-4AC4AC4A2B2A2-3AB2AC3A-AB3AC3A-3AC4AC4AB2AC2A4B3AC3AB4AC4A4C9AB3AC3AB4AC3AB3AC4AB3AC5","gr1":"40,20|4f8a4a,7fc06f,9ad486|-250A-14A-23ABA-12ACA-21ABA-13AC2A-19AB2A-5A2-7ACA-19AB2A-4AC2A-6AC2A-17A2B2A-5ACA-6AC2A-7A-9ACA2-6AC2A-5AC3A-5ABA-7ABAC2A-5AC3A-4AC3A-4AB2A-7ABAC2A-6AC2A-5AC3A-2AB2A-3A2-2AB3AC2A-5AC3A-3A2C3A-AB3A-3C2A-AB3AC3A-4AC3A-2ABAC3A2B2ABA-3C3A2B3AC4A-A3C4A2B2AC4ABACA3-2C4AB3AC4A2B2AC4AB3AC3AB3AC3A2C3AB4AC4AB3AC3AB3AC4AB3AC5","gr2":"40,24|4f8a4a,9ad486,7fc06f|-287A-28A-9ABA-26ACA-8AB2A-25ACA-9ABA-24AC2A-9AB2A-16A-6ACA-3A-6AB2A-15ACA-4AC2A-3BA-5AB3A-13AC2A-4AC2A-3BA-6AB2A-6A-6ACA-4ACACA-3B2A-5AB3A-4ACA-4AC2A-4A2BA2-3B2A-5AB3A-3AC2A-3AC3A-4A2B2A-3B3A-4AB3A-2AC2A-4ACA3-3AC2AB2A-2B3A-4AB4A-AC2A-4A2B2A-3AC2AB3A-B4A-2A2B4A2C3A-3AC2AB2A-2AC2AB3A-B4A-ACAB4AC3A2-3AC2AB3A2C3AB4AB4A2C2AB4AC2AB2A3C4AB3AC3AB4AB4AC3AB4AC3AB3AC4AB3AC3AB9AC3AB3AC4AB3AC3AB4AC3AB5","eg0":"44,54|5b4a42,dff2fd,ffffff,a9d6f2,6fabd6|-458A8-33A3B8A3-28A2B14A2-24A2C2B16A2-21ABC4B17A-19AB2C4B8D3CB5DA-17AB3C4B3D6C5D2BD2A-15AB4C4BD7C6D6A-13AB5C4D8C6D6EA-11AB5C4D9C6D7EA-9AB6C5D9C5D7E2A-8AB5C6D11CD9E2A-7AB6C6D22E2A-6AB6DC5D22E2A-5AB6D2C4D23E3A-4AB6D29E3A-4AB5D30E3A-4AB5D30E3A-3AB5D31E4A-2AB5D24C5D2E4A-2AB4D12C2D11C5D2E4A-2AB4D11C5D8C7DE4A-2AB4D10C6D8C6DE5A-2AB4D10C6D9C5DE5A-3AB3D10C6D10C3D2E4A-4AB3D11C5D14E5A-4AB3D13CD16E5A-4AB3D5CD23E6A-5AB2D3C5D20E6A-6AB2D3C5D20E6A-7AD3C7D18E6A-8AD4C5D11C4D3E7A-9AD3C5D11C5DE7A-11AED3CD12C6E7A-13AE2D14C6E6A-15AE3D13C5E5A-17AE6D5E4C4E5A-19AE22A-21A2E18A2-24A2E14A2-28A5E4A5-35A4","eg1":"44,54|5b4a42,d5f0ca,a9d89a,74b56b,7fc174,ffffff|-151A6-37AB5CA-35AB7CA-33AB8C2A-31AB10CDA-29AB8C5DA-27AB8C6D2A-26AB7C8DA-25AB7C9D2A-24AB6C11DA-23AEF2E17A-22AF4E16A-21AEF4E17A-20AEF4E17A-19AB2F4C15D3A-18AB2F4C16D2A-18AB3F2C17D2A-17AB6C17D3A-16AB5C18D3A-16AB5C19D2A-15AE28A-14AE28A-14AE28A-14AE28A-14AE28A-13AB5C21D4A-13AB4C21D3A-14AB3C22D3A-14AB3C21D4A-14AB3C21D4A-14AB3C21D4A-14AE28A-14AE28A-14AE28A-15AE26A-16AB2C19D5A-16AB3C18D5A-16AB3C17D6A-17AB2C17D5A-18AB2C16D6A-19AB2C15D5A-20AE22A-21AE20A-22AE20A-23AE18A-25AE16A-27AD14A-29AD12A-31AD10A-33A3D4A3-37A4","eg2":"44,54|5b4a42,ffe0e9,fbb9cb,e58ba6,ffffff,e8607f|-283A6-36A2B6A2-33AB10A-30A2B12A2-27AB15CA-25AB12C2B2CDA-23AB9C10DA-22ABE2B5C12A-21ABE4B2C14DA-19AB2E4BC16DA-17AB3E4C17D2A-16AB3E4C18DA-15AB4E4C18D2A-14AB3F2E2F4C16DA-13AB4F8C16D2A-11AB4F9C17D2A-10AB5F8C6F8C3D2A-10AB5F8C6F8C3D2A-9AB6F7C7F9C3D2A-8AB5C2F6C7F8C4D2A-7AB6C3F4C8F8C4D3A-6AB5C17F6C5D3A-6AB5C18F4C6D3A-6AB4C20F2C7D3A-6AB4C29D3A-6AB4C28D4A-6AB3C29D4A-6AB3C29D4A-6AB3C29D4A-6AB3C10F8C10D5A-6AB3C10F9C9D5A-7AB2C10F9C8D5A-8AB2C10F8C9D5A-8AB3C9F8C8D6A-9AB2C10F7C8D5A-10AB2C11F5C8D6A-11ABC12F2C9D6A-12AC23D7A-13AC21D7A-14ADC19D8A-15ADC17D8A-17AD2C13D9A-19AD4C7D11A-21AD20A-23A2D16A2-26A2D12A2-30A3D6A3-35A6","eg3":"44,54|5b4a42,e6dcfb,c3b2ea,ffffff,9279cc,d9ccf6|-412A5-2A5-31AB5A2B5A-29AB13CA-28AB14A-24A5B14A5-19AB2D4B4C3B5C3BE2A-17AB3D4B3C6BC5E4A-16AB3D4B3C15EA-16AB3D4B2C17A-16AB3D4C2F8C9A-15A2B4D2CF12C7A2-13AB6C2F14C6E2A-11AB6C2F16C4E4A-9AB8CF16C4E5A-8AB8F18C4E4A-9AB5C2F18C5E2A-10AB4C2F20C4E2A-10A2B2C3F20C4EA2-9AB4C3F20C4E3A-8AB4C3F20C3E4A-7AB6CF22CE6A-6AB6CF22CE6A-7AB4C3F20C3E4A-9AB2C4F20C3E3A-11ABC4F20C3E2A-11AB2C4F20C3E3A-10AB2C5F18C2E5A-9AB4C4F18E8A-8AB5C4F16CE8A-9AC2B2C4F16C2E6A-11ACBC6F14C2E6A-13A2C8F10C4E4A2-15AC9F8C4E5A-16AE2C15E9A-16AE2C14E10A-16AE3C6EC6E10A-17AE3C4E3C4E10A-19A5E14A5-24AE14A-29AE12A-30AE4A4E4A-31A4-4A4","eg4":"44,54|5b4a42,d3f3f0,8fd6d0,56a9a3,ffffff,5bb3ac|-240A4-39ABC2DA-38AB2CDA-37AB4CDA-35AB5CD2A-34AB6CDA-33AB6C3DA-32AB6C3DA-31AB6C5DA-29AEB6C5D2A-28AEB5C7DA-27AE2B4C9DA-26AE2B4C9DA-25AE3B3C11DA-23ABE2B4C12DA-22AB6C14A-21AB6C16A-19AB7C17A-17AB7C18DA-15AB8C19DA-13AB6F7C15F2A-12AB4F11C11F4A-11AB3F15C7F7A-9AF9C5F17D3A-8AF7C9F13C2D3A-8AF5C13F9C5D2A-7AF3B3C16F3C8D3A-6AB5C27D4A-6AB5C27D4A-6AB4C28D4A-6AB4C7F4C17DF3A-6AB4C4F9C13F6A-6AB4C2F13C9F8A-6AB3F19C3F11A-7AF8C7F15D4A-8AF6C11F11CD5A-8AF4C15F7C2D6A-9ACBC24D6A-10AC25D7A-11AC22D8A-13ADC19D8A-15AD2C15D9A-17AD4C9D11A-19AD22A-21A2D18A2-24A2D14A2-28A3D8A3-33A8","eg5":"44,54|5b4a42,ffe8c6,f9c98a,dd9a48,ffffff,c9803a|-196A4-37A3B4A3-32A2B10A2-29AB12C2A-27AB13C3A-25AB14C3DA-23AB9C9D2A-21AB8C12D2A-20AB7C13D2A-19AB3E2BF4C11D3A-18AB2E4F4C11D3A-18AB2E4F4C11D3A-18AB2E4F3C11D4A-18AB2E4C14D4A-18AB2E4C14D4A-18AB3E2C10F3CD5A-18AB3C11F5D5A-18AB3C11F5C2D3A-19AB2C11F4C4DA-20AB2C20A-20AB2C20A-18A2B4C20A2-15AB6C21DA-13AB7C22DA-12AB8C21DA-11AB8C22D2A-9AB7C25D2A-8AB6C26D2A-7AB6C22F3C2D3A-6AB6C2F4C15F5CD3A-6AB5C3F5C14F5CD3A-6AB4C3F6C14F5CD3A-6AB4C4F4C17FC2D4A-6AB4C28D4A-6AB3C16F3C10D4A-6AB3C15F5C8D5A-6AB3C15F5C8D5A-6AB3C15F5C7D6A-7ACBC17F2C7D6A-8AC27D7A-9AC25D7A-11ADC21D8A-12AD3C17D10A-13A2D3C13D10A2-16AD24A-19AD22A-21A2D18A2-24A3D12A3-29A12","eg6":"44,54|5b4a42,7f8cc6,4a5896,2f3a6b,ffffff,fff0b0|-283A6-36A2B6A2-33AB10A-30A2B12A2-27AB15CA-25AB12C2B2CDA-23AB9C10DA-22ABE2B5C3F2C7A-21ABE4B2C5F2C7DA-19AB2E4BC16DA-17AB3E4C17D2A-16AB3E4C18DA-15AB4E4C18D2A-14AB4FE2F3C17DA-13AB6CF2C19D2A-11AB6C2F2C20D2A-10AB6C24D2A-10AB5C16F2C7D2A-9AB6C16F2C8D2A-8AB5C17F2C8D2A-7AB6C27D3A-6AB5C28D3A-6AB5C28D3A-6AB4C29D3A-6AB4C29D3A-6AB4C28D4A-6AB3C10FC18D4A-6AB3C10FC18D4A-6AB3C8F5C16D4A-6AB3C10FC17D5A-6AB3C10FC17D5A-7AB2C27D5A-8AB2C27D5A-8AB3C22F2CD6A-9AB2C5FC15F3CD5A-10AB2C5FC16F2D6A-11ABC3F5C15D6A-12AC4F5C14D7A-13AC5FC15D7A-14ADC4FC14D8A-15ADC17D8A-17AD2C13D9A-19AD4C7D11A-21AD20A-23A2D16A2-26A2D12A2-30A3D6A3-35A6","eg7":"44,54|5b4a42,f7aaa2,ffc1ba,f28c82,cf5f56,ffffff|-405A26-17AB3C6B7C6B4A-15AB4C6B7C6B5A-13AC5B6C7B6CD3E2A-11AC6BF2B3C7B6CD3E2BA-10AC6F4B2D7B6D4E2BA-9ABC6F4B2D7B6D4E2B2A-8ABC5DF4B2D7B6D4E2B2A-8ABC4D2F4B2D7B6D4E2B2A-8ACB6F4D2B7D6B6E2A-8ACB6DF2D3B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ACB6D6B7D6B6E2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ABC3D3B6D7B6D4E2B2A-8ACB6D6B7D6B6E2A-8ADB6D6B7D6B6E2A-8ADB6D6B7D6B6E2A-8ADB6D6B7D6B6E2A-9AB6D6B7D6B6EA-10AB6E6B7E6B6EA-11AE5B6E7B6E6A-13AE4B6E7B6E5A-15A2E2B6E7B6E3A2-18A24","eg8":"44,54|5b4a42,ffffff,f4f8fc,c3d4e4,a9bfd4|-376A2-40A2B2A-38AB5A-28A4-4AB7A-26AB4A4B9A-24AB18A-24AB15C4A-23AB14C5A5-19AB6CB6C9D2A-17AB6C17D3A-16AB6C17D4A-15AB5E3C15D4A-13A2B3E7C14D4A-12AB5E2C4E2C13D4A-11AB5E2BC5E2C13D2A-11AB6E2BC5E2C14DA-11AB6E2C6E2C15A-11AB7C24DA-11AB4C26DA2-10AB3C27D3A-10ABC27D4A-10AB2C25D6A-9AB2C17E2C5D7A-9AB2C15E6C3D6A-9AB4C13E3C3E2C2D5A-9AB6C12E2C5E2CD4A-10AB6C11E2C6E2CD3A-11AB5C12E2C6E2CD3A-11AB5C13EC6E2CD3A-12AB3C24D3A-13A2BC24D4A-14AC22D6A-15AC17D10A-15AC16D11A-15AC15D11A-17ACD4C9D9A2-18AD7C6D6A4-20AD8C5D5A-24AD10CD7A-25AD4A4D8A-27A4-4AD7A-36AD5A-38A5","eg9":"44,54|5b4a42,fff4bd,ffd95a,dba628,ffffff,fffbe6|-283A6-36A2B6A2-33AB10A-30A2B12A2-27AB15CA-25AB12C2B2CDA-23AB9C10DA-22ABE2B5C12A-21ABE4B2C14DA-19AB2E4BC16DA-17AB3E4C17D2A-16AB3E4C18DA-15AB4E4C12F2C4D2A-14AB5E2C13F2C5DA-13AB6CF2C11F4C4D2A-11AB6C2F2C9F8C3D2A-10AB6C2F2C9F8C3D2A-10AB5C2F4C10F4C5D2A-9AB6F8C9F2C7D2A-8AB5C2F6C10F2C7D2A-7AB6C4F2C21D3A-6AB5C5F2C21D3A-6AB5C5F2C21D3A-6AB4C29D3A-6AB4C29D3A-6AB4C28D4A-6AB3C29D4A-6AB3C29D4A-6AB3C14F2C13D4A-6AB3C14F2C12D5A-6AB3C14F2C12D5A-7AB2C13F4C10D5A-8AB2C11F8C8D5A-8AB3C11F6C8D6A-9AB2C13F2C10D5A-10AB2C13F2C9D6A-11ABC13F2C8D6A-12AC23D7A-13AC21D7A-14ADC19D8A-15ADC17D8A-17AD2C13D9A-19AD4C7D11A-21AD20A-23A2D16A2-26A2D12A2-30A3D6A3-35A6","p0":"16,16|3a3540,fff6cf,ffe38a,efbd4c|-5A6-9AB6A-7AB4C2B2A-5AB3C7A-3AB2C9DA-AB2C11DA2B2C11DA2B2C2AC4AC3DA2BC3AC4AC2D2A2BC11D2A2BC5A2C4D2A-AC10D2A-3AC7D3A-5AD2C2D4A-7AD6A-9A6","p1":"22,22|3a3540,efebe0,d5cfc0,b9b29e,b5ad98|-8A6-14A2B6A2-10A2B10A2-7AB6C6BCA-5AB3DC11EA-4ABD4C11A-3AB2D4C11EA-2AB2D4C6D3C2EA-AB3CD2C7D4CE2A2B2C11D3C2E2A2B2C4AC6AC4E2A2B2C4AC6AC4E2A2B2C16E2A2B2C7A2C6E3A-ABC15E2A-2ABC5D2C7E3A-3AC4D4C5E3A-4AEC2D5C4E4A-5AE2CD4CE6A-7A2ED3E6A2-10A2E6A2-14A6","p2":"28,28|3a3540,ffd3e1,f4a9c4,db7fa1,e07fa5|-10A8-18A2B8A2-14A2B12A2-11AB15CA-9AB6C10BCA-7AB5C14DA-5AE22A-4AE22A-3AB4C18D2A-2AB3C20DA-AB4C20D2A2B3C21D2A2B3C21D2A2B3C5AC8AC6D2A2B2C6AC8AC5D3A2B2C21D3A2B2C10A2C9D3A2B2C20D4A-ABC20D3A-2AB2C18D4A-3AC18D4A-4AE22A-5AE20A-7AD2C10D6A-9AD16A-11A2D12A2-14A2D8A2-18A8","p3":"34,34|3a3540,c9e9fb,8fcbee,8cc98a,62a6d3,ffffff,f28b86|-13A8-23A3B8A3-18A2B14A2-15AB18A-13AB9C7B3CA-11AD3B4C13BCA-9AD7C16EA-7AD10C15EA-5AD11C15E2A-4AD12C15EA-3AD13C15E2A-2ABD12C15E2A-2AB4CD7C16E2A-AB4C3D5C17E3A2B4C25E3A2B3C26E3A2B3C6A2C10A2C6E3A2B3C6FAC10FAC6E3A2B3C6A2C10A2C6E3A2B3C4G2C14G2C3E4A2B3C19D8E2A-AB2C11AC2AC3D10A-2AB2C12A2C3D11A-2AB2C17D11A-3ABC16D11A-4AC18D10A-5AC17D9A-7AECD6C9D7A-9AD9C6E3D4A-11AD9C2E9A-13AD9E9A-15A2D6E8A2-18A3D3E5A3-23A8","p4":"42,42|3a3540,ffd3a0,f4ad64,dd8638,dc8638,ffffff,f28b86|-17A8-30A4B8A4-24A2B16A2-21AB20A-18A2B22A2-15AB11C5D7B2CA-13AB9C3D16A-11AB7D23A-9AD32A-8AD17C11D4A-7AD13C19E2A-5AB5D3C26E2A-4AB6C28E2A-3AB6C29E3A-2AB5C30E3A-2AB5C31E2A-2AB4C32E2A-AB5C32E3A2B4C33E3A2B4C33E3A2B4C8A2C12A2C8E4A2B4C8FAC12FAC8E4A2B3C9A2C12A2C8E4A2B3C7G2C16G2C6E4A2B3C32E5A-AB2C15AC2AC13E4A-2AB2C16A2C13E5A-2AB3C30E5A-2AB3C29E6A-3AB2C28E6A-4ACBC19D8CE6A-5AC14D19EA-7AC8D24A-8AD32A-9AD20C2E2D6A-11AD12C7E9A-13AD6C9E11A-15A2E22A2-18AE20A-21A2E16A2-24A4E8A4-30A8","p5":"52,52|3a3540,dccff6,b49ae6,8f72cc,ffffff,f28b86|-21A10-38A4B10A4-32A2B18A2-28A2B22A2-25AB26A-22A2B28A2-19AB14C13B4CA-17AB12C19BC2A-15AB11C24DA-13AB4D5BC27DA-11AB4D7C27D2A-10AB4D7C28DA-9AB5D7C28D2A-7AB6D7C29D2A-6AB6D7C29D2A-5AB7CD5C30D3A-4AB7C36D3A-3AB7C38D3A-2AB6C39D3A-2AB6C39D3A-2AB5C40D3A-AB6C40D4A2B6C40D4A2B5C41D4A2B5C10A2C16A2C11D4A2B5C9AEA2C14AEA2C9D5A2B5C9A4C14A4C9D5A2B4C10A4C14A4C9D5A2B4C11A2C16A2C10D5A2B4C7F4C21F4C4D6A2B4C7F4C21F4C4D6A-AB3C40D5A-2AB3C18AC4AC15D6A-2AB3C19A4C16D6A-2AB3C38D7A-3AB3C36D7A-4AB3C35D8A-5AB2C28D14A-6AC25D19A-7AC20D22A-9AD6C5D29A-10AD40A-11AD38A-13AD36A-15AD21CD12A-17AD16C2D14A-19A2D28A2-22AD26A-25A2D22A2-28A2D18A2-32A4D10A4-38A10","p6":"62,62|3a3540,ffb5a2,f27a62,d9573f,f9b8a0,cf5039,ffffff,f28b86|-26A10-48A4B10A4-41A3B18A3-36A2B24A2-32A2B28A2-29AB32A-26A2B34A2-23AB17C14B2D4CA-21AB14C12D14A-19AB13C10D19A-17AB12C8D24A-15AB11C5D30A-13AD37C6D5A-12AD30C7E4C6FA-11AD27C10E6C5F2A-9AD24C13E8C4F3A-8AB2D17C18E8C5F2A-7AB9C29E8C5F3A-6AB8C30E8C5F3A-5AB8C31E8C5F4A-4AB8C32E6C7F3A-4AB7C35E2C9F3A-3AB7C47F4A-2AB7C47F4A-2AB6C48F4A-2AB6C48F4A-AB7C48F5A2B6C49F5A2B6C49F5A2B6C12A2C20A2C13F5A2B6C11AGA2C18AGA2C12F5A2B5C12A4C18A4C11F6A2B5C12A4C18A4C11F6A2B5C13A2C20A2C12F6A2B5C9H4C25H4C7F6A2B5C9H4C25H4C6F7A-AB4C48F6A-2AB4C22AC4AC20F6A-2AB4C23A4C20F7A-2AB4C47F7A-3AB3C46F7A-4AB3C45F8A-4AB4C44F8A-5AB3C43F8A-6AB3C42F9A-7ACBC41F9A-8AC2BC39F10A-9AC33D15F2A-11AC27D21A-12AFC22D25A-13AF2C16D28A-15AD2C9D33A-17AD34F6D2A-19AD26F14A-21AD21F17A-23A2D15F19A2-26AD9F23A-29A2F28A2-32A2F24A2-36A3F18A3-41A4F10A4-48A10","p7":"72,72|3a3540,cdf2df,8fd6b4,5cb48d,57ab86,ffffff,f28b86|-30A12-56A4B12A4-49A3B20A3-44A2B26A2-40A2B30A2-36A2B34A2-33AB38A-30A2B25C2B13A2-27AB19C17B6C2A-25AB17C2D11C10B4C2A-23AB16CD17C10BC3A-21AB14C2D21C12EA-19AB14D26C11EA-17AB13D31C8E2A-15AB12D35C7E2A-14ADB7D43C3E2A-13AD25C10D23A-11AD23C16D21A-10AD21C21D18A-9AD20C25D17A-8AD18C29D15A-7ABD15C35D13A-6AB4D9C41D9EA-5AB9C53E4A-4AB9C53E4A-4AB8C45B3C6E4A-3AB9C44B5C5E5A-2AB8C44B7C4E5A-2AB8C44B7C4E5A-2AB7C45B7C4E5A-AB8C45B7C4E6A2B8C46B5C5E6A2B7C57E6A2B7C57E6A2B7C15A2C22A2C16E6A2B6C15AFA2C20AFA2C15E6A2B6C15A4C20A4C15E6A2B6C15A4C20A4C14E7A2B6C16A2C22A2C15E7A2B6C12G4C27G4C10E7A2B6C12G4C27G4C9E8A2B6C56E8A-AB5C26AC4AC24E7A-2AB5C27A4C24E8A-2AB5C55E8A-2AB5C54E9A-3AB4C54E8A-4AB4C53E9A-4AB4C53E9A-5AB3C52E9A-6AB4C50E10A-7AB3C10D7C32E10A-8ACB2C6D15C28E7D3A-9ACB2C3D19C25E6D4A-10AC4D23C22E4D7A-11AD29C18E3D8A-13AD30C15E2D9A-14AD33C10ED12A-15AD54A-17AD52A-19AD5C11D34A-21ADE3C14D30A-23AE6C13D27A-25AE8C12D24A-27A2E13C2E5D20A2-30AE22D15EA-33A2E23D8E3A2-36A2E30A2-40A2E26A2-44A3E20A3-49A4E12A4-56A12","p8":"86,86|3a3540,ffeaf1,f7c9d9,dc93ae,ffffff,f28b86|-37A12-69A5B12A5-61A3B22A3-55A3B28A3-50A2B34A2-46A2B38A2-43AB42A-40A2B44A2-37AB48A-34A2B24C16B9CA2-31AB22C24B6C2A-29AB20C30B3C3A-27AB19C34BC3DA-25AB6E6B5C42DA-23AB6E9B2C34E5C5DA-21AB6E11C33E8C4D2A-19AB6E13C32E9C4D2A-18AB5E14C31E10C4D2A-17AB6E15C30E11C4D2A-15AB7E15C30E10C5D3A-14AB7E15C30E10C5D3A-13AB8E15C31E9C6D3A-11AB9E15C32E7C7D4A-10AB9E15C33E5C8D4A-9AB11E13C48D4A-8AB11E12C49D4A-7AB12CE10C50D5A-6AB11C4E7C51D5A-6AB10C64D4A-5AB11C64D5A-4AB10C65D5A-4AB10C65D5A-3AB10C66D6A-2AB10C66D6A-2AB9C67D6A-2AB9C67D6A-2AB8C68D6A-AB9C68D7A2B9C68D7A2B8C69D7A2B8C69D7A2B8C18A4C24A4C19D7A2B8C18A4C24A4C18D8A2B8C18E2A2C24E2A2C18D8A2B7C19E2A2C24E2A2C18D8A2B7C19A4C24A4C18D8A2B7C19A4C24A4C18D8A2B7C15F4C32F4C13D9A2B7C15F4C32F4C13D9A-AB6C68D8A-2AB6C67D9A-2AB6C31A2C4A2C28D9A-2AB6C31A2C4A2C27D10A-2AB6C33A4C29D10A-3AB5C33A4C28D10A-4AB5C65D10A-4AB5C61E6D8A-5AB4C60E9D5A-6AB5C57E12D4A-6AB5C57E13D3A-7AB4C56E14D2A-8AB4C56E15DA-9AB4C55E15A-10AC2B2C6E6C43E15A-11AC2BC5E8C42E14A-13AC6E10C41E13A-14AC5E11C40DE13A-15AC4E12C38D3E11A-17AC3E12C37D4E10A-18AD2CE12C35D7E9A-19AD2E12C17E5C12D10E6A-21AD2E10C17E7C9D17A-23ADE10C17E8C7D17A-25ADE8C17E9C4D19A-27AD2E4C19E9C2D20A-29AD8C17E8D21A-31A2D10C13E7D20A2-34AD23E5D20A-37A2D44A2-40AD42A-43A2D38A2-46A2D34A2-50A3D28A3-55A3D22A3-61A5D12A5-69A12","p9":"100,100|3a3540,a3b4ec,f4d27a,5f78c9,fff3cf,3f549c,ffffff,f28b86|-43A14-81A5B14A5-73A3B24A3-67A3B30A3-61A3B36A3-56A2B42A2-53AB46A-50A2B48A2-46A2C5B47A2-43AC9B47A-41AC13B17D14B3E4B6DA-38A2C17B9D22E4B7DA2-35AC22B3D25E4DB6D3A-33AB3C23D25E4D4B3D4A-31AB7C23D33BD3FA-29AB11C23D35FA-27AB15C22D33F2A-25AB18C23D31F2A-23AB18D4C23D29F2A-22AB17D8C23D26F2A-21AB17D12C23D24F2A-19AB16D17C23D21F3A-17AB16D21C23D18F4A-16AB17D23C22D17F3A-15AB21D22C23D14F4A-14AB23D23C23D11F4A-13AB14D2B11D23C23D9F4A-11AB14D6B11D23C23D6F5A-10AB14D9B11D23C23D3F5A-9AB14D12B12D23C23DF5A-8AB13D16B12D23C22F4A-8AB12D20B12D22C23FA-7AB13D23B11D23C22A-6AB12D27B11D23C19A-6AB12D30B11D23C16A-5AB12D34B11D23C14A-4AB11D37B12D23C11A-4AB11D40B12D23C8A-3AB11D44B12D22C7A-2AB11D47B11D20F3C4A-2AB11D50B11D17F6CA-2AB10D54B11D14F7A-2AB10D57B11D11F7A-AB11D59B12D8F8A2B10D63B12D5F8A2B10D66B12D2F8A2B10D19A4D32A4D10B11F8A2B9D20A4D32A4D13B11F5A2B9D18A2G2A4D28A2G2A4D14B11F2A2B9D18A2G2A4D28A2G2A4D17B10A2B9D18A8D28A8D18FB8A2B9D18A8D28A8D18F4B5A2B8D19A8D28A8D18F7B2A2B8D19A8D28A8D17F10A2B8D13H8A4D32A4D2H8D9F10A2B8D13H8A4D32A4D2H8D9F10A2B8D79F11A-AB7D79F10A-2AB7D79F10A-2AB7D78F11A-2AB7D78F11A-2AB7D78F11A-3AB6D35A2D8A2D30F11A-4AB6D35A2D8A2D30F11A-4AB6D13E4D20A8D31F12A-5AC2B3D13E4D20A8D30F12A-6AC5BD12E4D58F12A-6AC7D11E4D57F13A-7AC9D69F12A-8AC12D65F13A-8AC15D58E4F13A-9AC17D55E4F12A-10AC20D52E4F12A-11AC22D49E4F11A-13AC23D47F14A-14AC26D43F15A-15AC28D39F15A-16AD2C29D35F16A-17AD4C29D31F16A-19AFD5C29D26F17A-21AFD7C29D22F17A-22AF2D9C28D19F18A-23AF3D10C28D14F19A-25AF4D11C28D9F20A-27AF4D12C29D5F20A-29AF5D13C29F21A-31AF7D13C29F17A-33AF9D13C29F13A-35A2F10D13C28F9A2-38AF14D11C28F5A-41AF27C28FA-43A2F27C25A2-46A2F28C20A2-50AF30C16A-53A2F31C11A2-56A3F31C5A3-61A3F30A3-67A3F24A3-73A5F14A5-81A14","p10":"116,116|3a3540,fff4b8,ffb347,ffd95a,ee9d34,ffffff,f28b86|-50A16-95A5B16A5-86A4B26A4-79A3B16CB17A3-74A2B16C7B17A2-70A2B16C10B18A2-66A2B18C11B19A2-62A2B19C13B20A2-58A2B21C13B22A2-54A2B22C14B24A2-51AB24C14B26A-49AB25C14BD5B20DA-46A2B27C13D14B5C5B3DA2-43AB5C5B19C13D17C8B2D3A-41AB4C9B15D3C11D17C11BD3A-39AB4C11B11D7C9D17C12BD4A-37AB4C13B8D10C7D18C13BD4A-35AB5C13B6D37C13D5EA-33AB6C13B4D38C14D6EA-31AB7C13B2D40C14D6E2A-29AB8C13D43C13D7E2A-27AB9C13D43C13D7E3A-25AB10C13D43C12D9E3A-24AB11C11D45C11D9E3A-23AB12C11D46C9D11E3A-21AB14C9D49C5D13E4A-19AB17C5D70E4A-18AB18D74E4A-17AB18D75E5A-16AB17D77E4A-15AB17D78E5A-14AB16D79E5A-13AB16D81E5A-12AB15D82E5A-11AB15D83E6A-10AB15D83E6A-9AB15D80C6E5A-8AB5C5B4D79C10E3A-7AB4C9B2D78C12E3A-6AB3C11D79C12E3A-6AB3C12D77C14E2A-5AB3C13D77C14E3A-4AB3C13D77C14E3A-4AB3C14D76C14E3A-4AB3C14D76C14E3A-3AB4C13D78C12E5A-2AB4C13D78C12E5A-2AB5C12D79C10E6A-2AB5C11D81C8E7A-2AB6C9D85C2D2E8A-AB9C5D91E9A2B12D93E9A2B12D93E9A2B11D93E10A2B11D24A4D36A4D25E10A2B11D24A4D36A4D25E10A2B11D22A2F2A4D32A2F2A4D23E10A2B10D23A2F2A4D32A2F2A4D23E10A2B10D23A8D32A8D23E10A2B10D23A8D32A8D22E11A2B10D23A8D32A8D22E11A2B10D23A8D32A8D22E11A2B10D25A4D36A4D24E11A2B9D26A4D36A4D23E12A2B9D18G8D46G8D13E12A2B9D18G8D46G8D11C5E9A-AB8D2C2D14G8D46G8D9C9E6A-2AB7C8D11G8D46G8D8C11E5A-2AB6C10D79C12E5A-2AB5C12D78C13E4A-2AB5C12D33A2D8A2D33C13E4A-3AB3C14D32A2D8A2D32C14E3A-4AB3C14D34A8D34C14E3A-4AB3C14D34A8D35C13E3A-4AB3C14D77C13E3A-5AB2C14D77C12E3A-6AB3C12D79C11E3A-6AB3C12D78E2C9E4A-7AB3C10D79E4C5E5A-8AB5C6D80E15A-9AB6D83E15A-10AB6D83E15A-11AB5D82E15A-12AB5D81E16A-13AB5D79E16A-14ADB4D78E17A-15AD2B2D77E17A-16AD4BD75E18A-17AD78E18A-18AD74C5E17A-19AD17C5D49C9E14A-21AD14C9D46C11E12A-23AED11C11D45C11E11A-24AE2D10C12D43C13E10A-25AE2D8C13D43C13E9A-27AE3D6C13D43C13E8A-29AE3D5C14D40E2C13E7A-31AE4D3C14D38E4C13E6A-33AE5DC13D37E6C13E5A-35AE5C13D18C7D10E8C13E4A-37AE5C12D17C9D7E11C11E4A-39AE4C11D17C11D3E15C9E4A-41AE5C8D17C13E19C5E5A-43A2E4C5E5D14C13E27A2-46AE21D5EC14E25A-49AE26C14E24A-51A2E24C14E22A2-54A2E22C13E21A2-58A2E20C13E19A2-62A2E19C11E18A2-66A2E18C10E16A2-70A2E17C7E16A2-74A3E17CE16A3-79A4E26A4-86A5E16A5-95A16","flag1":"13,13|5b4a42,7db4e8,a9d0f5|-A2-11A10-3A2B8A-2A2BC6A-3A2BC5A-4A2BC6A-3A2B8A-2A10-3A2-11A2-11A2-11A2-10A4","flag0":"13,13|c9bdb3,ffffff|-A2-11A10-3A2B8A-2A2B7A-3A2B6A-4A2B7A-3A2B8A-2A10-3A2-11A2-11A2-11A2-10A4","onpu":"13,13|5b4a42,7a5cc0,b79be8|-4A8-5AB6A-5ABC4BA-5ABA4BA-5ABA-2ABA-5ABA-2ABA-5ABA-2ABA-2A4BA-A2BA-AB5A2B3A-ABC2B2ABCB2A-AB4A-AB3A-2A4-3A3","cam":"14,11|5b4a42,d5dce4,e8736f,ffffff,3a3540,7db4e8,a9d0f5|-4A5-8AB5A-5A12-AC2D3A3D4A2D4AE3AD3A2D3AEF3EAD2A2D3AEFGFEAD2A2D3AEF3EAD2A2B3AE5AB2A2B4A5B3A-A12","whb":"84,90|5b4a42,9fb0cf,c9d3e6,7f8cc0,5f6eab|-2897A2-81AB2A-79AC2B2A-78AC3BA-77ACAC2B2A-76ACAC2B2A-75AC3AC2B2A-74AC2BAC2B2A-73AC3BAC3B2A-72AC2B2A2C2B2A-72AC2B2A2C3BA-71AC3BA-2AC2B2A-70AC2B2A-2AC3BA-69AC3BA-4AC2B2A-68AC2B2A-4AC3BA-67AC3BA-6AC2B2A-66AC2B2A-6AC2B2A-65AC3B2A-6AC3B2A-64AC2B2A-8AC2B2A-64AC2B2A-8AC3BA-63AC2B2A-10AC2B2A-62AC2B2A-10AC3BA-61AC3BA-12AC2B2A-60AC2B2A-12AC3BA-59AC3BA-14AC2B2A-58AC2B2A-14AC2B2A-57AC3BA-16AC2B2A-56AC2B2A-16AC2B2A-56AC2B2A-16AC3BA-55AC2B2A-18AC2B2A-54AC2B2A-18AC3BA-53AC3BA-20AC2B2A-52AC2B2A-20AC3BA-51AC3BA-22AC2B2A-50AC2B2A-22AC2B2A-49AC3BA-24AC2B2A-48AC2B2A-24AC2B2A-47AC3B2A-24AC3B2A-46AC2B2A-26AC2B2A-46AC2B2A-26AC3BA-45AC3BA-28AC2B2A-44AC2B2A-28AC3BA-43AC3BA-30AC2B2A-42AC2B2A-30AC3BA-41AC3BA-32AC2B2A-40AC2B2A-32AC2B2A-39AC3B2A-32AC3B2A-38AC2B2A-34AC2B2A-33A56-27AD56A-25AD58A-24AED56EA-24AE2D54E2A-24AE58A-25AE56A-27A56","whr":"64,64|5b4a42,ffe38a,efb83c,dfe6f3,fff3cf,e5c98f|-26A12-48A4B12A4-42A2B20A2-38A2B5C12B7A2-34A2B3C7A8C4B6A2-30A2B3C4A5-3D2-3A5C2B5A2-27AB3C4A2-8D2-8A2CB6A-25AB2C4A2-10D2-10A2CB5A-23AB2C3A2-12D2-12A2B5A-21AB2C3A-14D2-14ACB4A-19AB2C2A2-15D2-15A2B4A-17AB2C2A-17D2-17AB4A-15AB2C2AD-17D2-17DAB4A-13AB2C2AD3-16D2-16D3AB4A-11AB2C2A-2D3-15D2-15D3-2AB3CA-10ABC3A-3D3-14D2-14D3-3AB4A-9AB2C2A-5D3-13D2-13D3-5AB3CA-8ABC2A-7D3-12D2-12D3-7AB3A-7AB2C2A-8D3-11D2-11D3-8AB3CA-6ABC2A-10D3-10D2-10D3-10AB3A-5AB2C2A-11D3-9D2-9D3-11AB3CA-4ABC2A-13D3-8D2-8D3-13AB2CA-3AB2C2A-14D3-7D2-7D3-14AB3CA-2AB2CA-16D3-6D2-6D3-16AB2CA-2AB2CA-17D3-5D2-5D3-17AB2CA-2ABC2A-18D3-4D2-4D3-18AB2CA-AB2C2A-19D3-2A4-2D3-19AB2C2A2B2C2A-20D2A2E2F2A2D2-20AB3CA2B2CA-22AE4F4A-22AB2CA2B2CA-22AE3F5A-22AB2CA2B2CA-21AE3F7A-21AB2CA2B2CAD21AF10AD21AB2CA2B2CAD21AF10AD21AB2CA2B2CA-21AF10A-21AB2CA2B2CA-22AF8A-22AB2CA2B2CA-22AF8A-22ABC2A2B2C2A-20D2A2F4A2D2-20AB2C2A2B3CA-19D3-2A4-2D3-19AB2C2A-AB2CA-18D3-4D2-4D3-18AB2CA-2AB2CA-17D3-5D2-5D3-17ABC2A-2AB3A-16D3-6D2-6D3-16ABC2A-2AB3CA-14D3-7D2-7D3-14AB2C2A-3AB2CA-13D3-8D2-8D3-13ABC2A-4AB3CA-11D3-9D2-9D3-11AB2C2A-5AB3A-10D3-10D2-10D3-10AB2CA-6AB3CA-8D3-11D2-11D3-8AB2C2A-7AB3A-7D3-12D2-12D3-7ABC2A-8AB4A-5D3-13D2-13D3-5AB2C2A-9AB3CA-3D3-14D2-14D3-3AB2C2A-10AB4A-2D3-15D2-15D3-2ABC3A-11AB4AD3-16D2-16D3AB2C2A-13AB4AD-17D2-17DAB2C2A-15AB4A-17D2-17AB2C2A-17AB4A2-15D2-15A2B2C2A-19AB5A-14D2-14AB3C2A-21AB5A2-12D2-12A2B2C3A-23AB6A2-10D2-10A2B3C3A-25ACB6A2-8D2-8A2B3C4A-27A2CB6A5-3D2-3A5B4C3A2-30A2CB9A8B6C4A2-34A2C2B17C5A2-38A2C5B8C7A2-42A4C12A4-48A12","whc":"14,13|5b4a42,f28c82,dff3fb,b9b4c7|-4A6-6A2B6A2-3AB3C4B3A-AB3C6B3A2B2C8B2A2B2C8B2AD28AB12A-AB10A-2AB10A-3A2B6A2-6A6","kago":"16,13|5b4a42,a9784a,e8736f,ffd95a,e3b678,c99a5b|-5A6-9AB6A-7ABA-4ABA-5ABA-C2-3ABA-4ABAC4D2-BA-3A3C4D4A3-AE14A2EFEFEFEFEFEFE2A-AFEFEFEFEFEFEA-2AEFEFEFEFEFEFA-2AFEFEFEFEFEFEA-3AEFEFEFEFEFA-5A10","ck1":"44,54|5b4a42|-726A2-43A2-41A2-43A2-43A2","ck2":"44,54|5b4a42|-726A2-43A2-41A2-43A2-43A2-42A2-43A2-41A4-43A2","ck3":"44,54|5b4a42|-726A2-43A2-41A2-43A2-43A2-41A3-36A2-A2-2A2-34A2-A2-2A4-43A4-41A2","ck4":"44,54|5b4a42|-726A2-43A2-41A2-43A2-43A2-41A3-36A2-A2-2A2-28A2-A2-A2-A2-2A4-26A2-A2-A2-9A4-A2-A2-35A4-A2-A2","ck5":"44,54|5b4a42|-726A2-43A2-41A2-43A2-43A2-41A3-36A2-A2-2A2-28A2-A2-A2-A2-2A4-26A2-A2-A2-2A2-3A6-A2-A2-26A2-5A6-A2-A2-26A2-3A2-36A2-5A2-34A2-7A2-41A2"};
const SIGN = {"stars":["星空のおび","#ffffff","188,20|2f3a6b,cfd3f3,5b4a42,fff0b0,ffe38a,fff6cf,f2bf4e,3a4780,4a5896|A272BA150BA92BA73CA43BA90CA30DA20CECA94BA37CECA18BA30CF2GCA9DA21BA88BA9CF2GCA46C3F2EC3A126C3F2EC3A22H21CF2CFE2CE2CH124CF2CFE2CE2CH5BH29BH5CEF4E4G2CH98DH23CEF4E4G2CH41CE7G2CH124CE7G2CH43CE5G2CH21DH104CE5G2CH44CFE5GCH5DH108DH11CFE5GCH44CE2GE3GCH33DH92CE2GE3GCH19BH2I9BI12CG3CGEGCI126CG3CGEGCI44CG2CICG2CI95BI30CG2CICG2CI45C2I3C2I12BI115C2I3C2I11DI68BI58DI35BI171BI153BI273"],"wood":["木の看板","#3a2a1e","188,20|5b4a42,ebc391,d9a871,c0905a,83bf7b,a9d89a,bb8850,69ad61,a97f55|-222A120-68AB118A-68AB118A-68AB2A2B110A2B2A-68AC2A2C110A2C2A-68AC118A-68AC97D11C10A-68AC8D10C100A-68AC118A-68AC118A-68AC103D6C9A-62E3-3AC11D6C101A-4E3-55E3-3AC118A-4E3-53F7-AG118A-2F7-51F3HF3-AG118A-2F3HF3-51F3HF3-A120-2F3HF3-53EHE-17I5-83I5-17EHE-55EHE-17I5-83I5-17EHE-56H-18I5-83I5-18H"],"ribbon":["リボン","#3a3540","188,20|5b4a42,ffd0d9,f9a9b8,e0879a,ee95a7|-224A116-72AB114A-72AB114A-72AB114A-72AC114A-56A17C114A17-40AD15AC114AD15A-40AD15AC114AD15A-40AD15AC114AD15A-42D14AC114AD14-46D12AC114AD12-50D10AC114AD10-50D12AE114AD12-46D14AE114AD14-42AD15A116D15A-40AD20A-104AD20A-40AD20A-104AD20A-40A22-104A22"],"flower":["花と草","#3a3540","188,20|c9b2ec,f9a9b8,ffe38a,fffdf6,efb83c,69ad61,83bf7b,a9d89a|-785A3-116B3-44B3-18A5-114B5-18C3-21B5-16A2D3A2-112B2D3B2-16C5-19B2D3B2-15A2DEDA2-112B2DEDB2-15C2D3C2-18B2DEDB2-6C3-6A2D3A2-112B2D3B2-6A3-6C2DEDC2-18B2D3B2-5C5-6A5-114B5-6A5-5C2D3C2-19B5-5C2D3C2-6A3-116B3-6A2D3A2-5C5-21B3-6C2DEDC2-7F-118F-7A2DEDA2-6C3-23F-7C2D3C2-7F-118F-7A2D3A2-7F-24F-8C5-8F-118F-8A5-8F-18G-5F-3G-5C3-G-7F-G-9G-9G-9G-9G-9G-9G-9G-9G-9G-9G-9G-6F-2G-6A3G-8FG-9G-2G-4G-4GF-3G-4G-F-2G-4G-2F-G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-F-2G-4G-2F-G-4G-3FG-4G-4G-2G-4G-4GF-3G-4G-F-2G-4G-2F-G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-4G-F-2G-4G-2F-G-4G-3FG-4G-4G-HGH4GH4GFH3GH4GHFH2GH4GH2FHGH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GH4GHFH2GH4GH2FHGH4GH3FGH4GH4GH13FH10FH140FH10FH35FH140FH23"]};
const SKY = {"sora":["ひるの空","128,78|a9d8f5,ffffff,bbe1f8,dcebf6,cfeafa,e3f3fc,b4deb0|A1113B14A114B14A114B14A114B14A40B11A59B26A32B11A59B26A32B11A59B26A29B20A53B26A29B20A50B34A24B20A50B34A22B26A46B34A22B26A46B34A12C10B26C49D27C28D21C1426B11C117B11C117B11C114B20C108B20C108B20C106B26C56E46B26E102B26E104D21E2235F780G7F117G16F110G22F103G53F68G4FG58F42G89F35G95F30G100F25G105F21G110F15G116F8G302"],"sunset":["夕やけ空","128,78|b79ad6,fbe0dc,d6a6cf,efc6c9,f0b3b5,fac8a0,fff0b0,fddcae,c58ea8|A1628B13A115B13A115B13A115B13A23C88B24C104B24C29B11C64B24C29B11C62B31C24B11C62B31C21B20C56B31C21B20C56B31C21B20C58D26C22B26C102B26C102B26C104D21C481E2048F574G8F117G14F113G16F110G20F107G22F105G24F104G24F103G26F101G28F100G28F100G28F48H51G30H98G30H98G30H59I7H32G30H55I16H27G30H53I22H23G30H50I53G25H43I4HI58G22H20I89G18H17I95G16H14I100G14H11I105G11H10I110G7H8I116G4H4I302"],"hoshi":["星空","128,78|2f3a6b,cfd3f3,fff0b0,3a4780,4a5896,5f6eab,34436f|A30B2A126B2A87BA88BA88CA88BA305BA49CA38C2A88C2A36C2A88C4A125C4A124C4A124C5A123C5A123C6A122C6A8BA88BA23C7A58BA62C7A19C2A99C8A19C2A98C9A69BA48C9A19D12BD78CA6C11D111C16D82BD29C16D113C14D116C10D120C6D537BD216CD88BD88BD216B2D87CD38B2D48BD216BD88BD55E817CE88BE216BE88BE88CE216BE88B2E87BE38B2E176CE646F315B2F87BF38B2F176CF88BF69G7F12BF104G16F96BF13G22F53CF49G53F68G4FG58F42G89F35G95F30G100F25G105F21G110F15G116F8G302"],"space":["宇宙","128,78|292650,cfd3f3,fff0b0,f3b8a8,d99585,fce3bd,322d5e,3e3670,a9dcf0,86c3df,4b4183|A30B2A126B2A87BA88BA88CA88BA216BA88BA88C2A126C2A461D8A7BA88BA21D12A55CA20C4A34D16A73C6A32D17EA13BA58C6A24BA6D19EA62BA8C6A30D20E2A22C2A46C6A30D20E2A11F2A9C2A47C4A30D21E3A7F5A59BA32D21E3A3F7A10G12BG70D22E3F7G96D22F6G79BG20D18F7EG102D15F7E4G102D12F6D3E5G102D8F7D6E5G102D5F7D9E5G102D2F6D12E6G8C2G87BG2F7D14E6G9C2G48BG38F7D16E7G20BG74F6G4D15E7G94F5G7E2D11E9G71BG22F2G11E3D6E11G33BG75E18G111E16G85CG28E12G48BG69E8G139BG88BG55H422BH216BH88B2H59I6H22CH38B2H48BH9I8H119I10H70BH46I11JH30BH84I12J2H114I12J2H79BH34I12J2H40B2H72I11J3HBH38B2H72I11J3H90CH23I10J4H115I8J4H117JI4J5H119J8H121J6H21BH79K9CK216BK88B2K87BK38B2K176CK88BK88BK216BK88CK88B2K87BK38B2K654BK88BK216BK88CK58"],"forest":["森","128,78|cdeadb,aed8b4,dcf2e0,8cc596,72ae7f,b5dfba,eaf8e4,a98665,8f6e50|A2951B2A20B2A21B2A21B2A21B2A21B2A12B2A20B2A21B2A21B2A21B2A21B2A12B2A20B2A21B2A21B2A21B2A21B2A5C6B4C18B4C19B4C19B4C19B4C19B4C10B4C18B4C19B4C19B4C19B4C19B4C9B6C16B6C17B6C17B6C17B6C17B6C8B6C16B6C17B6C17B6C17B6C17B6C7B8C14B8C15B8C15B8C15B8C15B8C6B6D8C8B8C4D8C3B8C7D8B8C14D8BC15D8C6B3D14C5B8CD14B8C4D14B5C11D14C10D13C3B3D16C3B9D16B8C2D16B5C9D16C8D14C3BD20CB7D20B6D20B3C7D20C4D16C2BD21EB6D21EB4D21EB3C5D21EC2D17C2D22E2B4D22E2B2D22E2B2C4D22E2D18CBD23EB4D23EB2D23EB3C3D23ED18CD5F4D15E2B2D5F4D15E2D5F4D15E2B2C2D5F4D20F4D16F4D15E3D6F4D15ED6F4D15E3BCD6F4D20F4D35E3D25ED25E3B2D69E3D25ED25E3B2D69E2D52E4D70E2D52E4D70E2D52E4D69E3D25ED25E5D69E3D25ED25E5D69E3D25ED25E5D68E4D24E2D24E6D67E5D23E3D23E7D23ED43E6D22E4D22E6B2D22E2D41E7D21E5D21E7B2D21E3D40E8D20E6D20E8B2D20E4D20BED16E9B2ED16E10D16E9B4ED16E8D16E2B2ED14E9B4ED14E9B2ED14E9B6ED14E10D14E3B2E4D8E12B4E4D8E12B2E4D8E12B6E4D8E16D8E6B3E22B6E22B4E22B7GE22G2E17B4E20B8E20B6E20B9GE20B2GBE16B6E16B12E16B10E16B11GB2E16B4GB3E14B7E14B14E14B12E14B16E14B10E13B10E8B20E8B18E8B22E8B16E8B14H3I2B23H3I2B21H3I2B25H3I2B19H3I2B15H3I2B23H3I2B21H3I2B25H3I2B19H3I2B15H3I2B23H3I2B21H3I2B25H3I2B19H3I2B3G12H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G15H3I2G23H3I2G21H3I2G25H3I2G19H3I2G3"],"yama":["山","128,78|bfe0f3,ffffff,dcebf6,d3eaf7,b7ced9,9db8c6,a5bfcd,8daabb,e8f5fb|A1291B11A117B11A117B11A114B20A108B20A108B20A63B2A41B26A58B4A40B26A57B6A39B26A56B8A40C21A58B9A119B10A117B12A115B14A113B16A111B18A110B18A27D82B20D107E3B4E4B4F4B3D105E4B4E4B4F4B4D61B2D40BE4B4E4B4F4B4FD59B4D38B2E4B4E4B4F4B4FD58B6D37E17F11D56B8D35E18F12D54B10D33E19F13D52B11D32E20F14D51B12D30E22F14D49B14D29E22F14D48B16D27E23F15D46B18D25E24F16D44B20D23E25F17D42B22D21E26F18D41GB4G4B4H4B4HD20E27F18D40G2B4G4B4H4B4H2D19E28F18D38G3B4G4B4GH3B4H3D17E29F19D36G4B4G4B4GH3B4H4D15E30F20D34G18H12D13E31F21D32G19H13D11E32F22D30G20H13D11E32F22D30G20H14D9E34F22D28G22H14D7E35F23D26G23H15D5E36F24D24G24H16D3E37F25D5I17G25H17IE38F25I21G26H18E38F26I20G26H17E40F26I18G28H15E41F27I16G29H14E42F28I14G30H13E43F29I12G31H13E43F29I11G32H12E44F29I10G33H11E46F28I10G34H9E47F28I9G35H8E48F28I8G36H7E49F28I7G37H7E49F28I6G38H6E50F28I5G40H4E52F27I5G40H3E53F27I4G41H2E54F27I3G42H2E54F27I2G43HE55F27IG44E56F27G44E58F26G43E59F26G42E60F26G42E60F26G41E61F26G40E62F26"],"sea":["海","128,78|bfe3f6,fff0b0,ffffff,dcebf6,d3edf9,8b776c,f28c82,fffdf6,d3effa,8fccea,c9ebf8|A1251B6A120B10A117B12A115B14A113B16A71C11A30B16A71C11A29B18A70C11A29B18A67C20A23B18A67C20A23B18A67C20A23B18A65C26A19B18A65C26A20B16A66C26A20B16A68D21A24B14A115B12A117B10A21E31FE67B6E54FE127FE127FEGE125FEGE125FEG2E124FEG3E121HEFEG3E121HEFEG4E119H2EFEG4E118H3EFEG5E117H3EFEG6E115H4EFEG6E115H4EFEG7E113H5EFEG7E113H5EFEG8E111H6EFEG9E110H6EFEG9E109H7EFEG10E107H8EFEG10E85I22H8IFIG11I105H9IFIG12I83J31FJ127FJ127FJ127FJ116H24J105H22J93K10J4H20J108H19J37K10J63H18J111H16J113H14J257K10J566K10J416K10J288K10J954"],"gake":["がけの上から","128,78|bfe0f3,ffffff,d3eaf7,dcebf6,a5d67f,dcb68e,c49b74,86ba62,e8f5fb,b58c63,cfa880,f6f3e4|A1825B11A117B11A117B11A114B20A108B20A108B20A78C28B26C102B26C102B26C104D21C569E20C108E20C108E20C108E20C109F2GH16C109F3H16C109F3G16C72B12C24F5G15C72B12C24F6G14C72B12C24F6G14E16C52B22C17F6G15E16C52B22C17F6G15E16I52B22I16F6G16E16I52B22I16F6G16H13J2I51B29I11F6G16H13J3I50B29I10F6G17K8J8I50B29I10F6G17K8J9I51D23I14F5G18K9J8I87F6G18K9J9I85F6G19K10J8I83F8G19K11J7I80F10G20K11J8I77F12G20K12J7I76F13G20K12J8I75F12G21K13J8I74F12G21K13J9I73F11G22K14J10I71F11G22K15J10I69F12G22K15J11I68F11G23K16J10I68F11G23K16J10I68F11G23K16J11L67F11G23K17J10L67F10G24K17J10L67F10G24K17J10L67F10G24K17J10L67F10G24K18J9L67F10G24K18J10L65F10G25K18J10L65F10G25K19J9L65F10G25K19J9L65F10G25K19J9L65F9G26K19J9L65F9G26K20J9L64F9G26K20J9L64F9G26K20J9L64F8G27K20J9L64F8G27K21J8L63F9G27K21J8L63F9G27K21J9L62F9G27"],"morn":["","128,78|bcd9f0,ffffff,d6e4f2,dcebf6,f3dfdc,fbe3cc,b4deb0|A2067B11A117B11A117B11A114B20A92C16B20C108B20C106B26C102B26C102B26C104D21C181B12C116B12C116B12C112B22C106B22C106B22C106B22C104B29C99B29C99B29C101D23C275E2560F780G7F117G16F110G22F103G53F68G4FG58F42G89F35G95F30G100F25G105F21G110F15G116F8G302"]};
const GND = {"grass":["草地","128,52|c6eaa4,a5d67f,7db863,ffffff,ffd95a|A256B580CB127CB43DB27CB53CBCBCB40DEDB26CB53CBCBCB41DB25CBCBCB123CBCBCB267DB126DEDB126DB201CB127CB125CBCBCB123CBCBCB319CB127CB125CBCBCB123CBCBCB303DB126DEDB126DB483DB126DEDB58CB67DB59CB29CB95CBCBCB27CB95CBCBCB25CBCBCB57CB65CBCBCB57CB125CBCBCB123CBCBCB353CB127CB125CBCBCB79DB43CBCBCB78DEDB126DB375"],"tuti":["土の地面","128,52|ebd2b0,dcbb93,cfa87b,b98f61|A256B984C2B125C5DB50C5B66C6D2B48C7DB64DC4D3B47C8D2B64D6B48DC7D2B119D8B122D4B1052C6DB119C10DB117C11DB115C12D2B114DC11D2B115DC8D3B117D10B120D6B561C7DB119C9DB117C10D2B116DC9D2B117D2C5D3B119D8B44C2B125C5DB121C6D2B37C5B78DC4D3B36C7DB77D6B36C8D2B118DC7D2B119D8B122D4B436"],"morim":["森の小道","128,52|bbe0a8,c9a878,e3c9a2,9ccb8c,74a868,f28c82,ffffff,d3b186,bb9565,fff7e8|A55BC16B2A109BC17B2A53D55BC18B2D107BC19B2D105B2C20B2D104B2C22BD103B2C23BD22ED79BC25BD21ED79BC26BD18EDEDED76B2C27BD17EDEDED33ED42B2C28BD54ED42BC30BD51EDEDED39B2C30B2D26ED23EDEDED39B2C31B2D25ED67BC33B2D22EDEDED64B2C34BD22EDEDED27F5D32BC36BD52F2G2F3D30B2C36B2D51F7D30BC7H3C28BD51F7D29BC7H4I2C27BD52J3D30B2C7I2HI3C27B2D51J3D30BC10I2C30BD51J3D29BC43B2D9F5D36J3D28BC45BD8F2G2F3D65B2C45B2D7F7D64B2C46B2D7F7D63B2C48BD9J3D64B2C49B2D8J3D48ED14B2C50B2D8J3D48ED13B2C52BD8J3D46EDEDED10B2C53BD57EDEDED9B2C54BD70B2C55B2D24ED43B2C56B2D24ED42B2C57B2D22EDEDED39B2C59BD22EDEDED38BC61BD64BC37H2C23BD63BC37H5IC20BD62BC37H6I2C19B2D60BC38IH4I3C19B2D58B2C40I6C20B2D39ED17B2C68BD39ED16B2C69BD37EDEDED13B2C70BD37EDEDED12B2C71B2D52B2C72B2D51B2C74BD50B2C75BD49B2C76B2D47B2C78BD47BC79BD29"],"gakef":["がけ","128,52|c6eaa4,a5d67f,7db863,86ba62,cfa880,9f774c,b98f61|A256B376CB127CB81CB43CBCBCB79CB43CBCBCB17CB59CBCBCB63CB59CBCBCB61CBCBCB123CBCBCB155CB127CB125CBCBCB61CB61CBCBCB61CB125CBCBCB123CBCBCB951D6B6DB47D6B62D18B34D2B3D13B2D3B17D3B24D3BD5E6D6ED6B29D12E6D12B14D6B18D12E18D5BD5B18D5E2D3E13D2E3D5B4DB7E3D5B4D6B3D6E3DE24D11B6D12E30D12B2E6D18E35DE5D18E33D4ED7E8D4E6D3E45D6E54D2E218F8E44F8E75FE51FE75FE51FE28F8E39FE51FE35FE51G2E44G3EGE4G3E18FE47GE2G4F8E32G18E15FE40G18E3FE29G22E5GE12G5E6G4E20G23FGE24GE3G34E3GEG20E4G3EG2E3G26FG4E4G3E11G112E2G6E6G115EG8E2G532F8G127FG127FG36F8G83FG43FG46"],"sand":["砂はま","128,52|bfe6f5,ffffff,f3dfae,f9c9d4,dcc083,f7a89e|A163B25A38B25A5B4A25B11C15B12A24B12C15B44C27B36C27B4C3B26C37B26C45B14C49B14C920D4C122D8C92E2C25D10C118D10C25E2C69EC21D10C118D10C30EC556E2C259EC548E2C192E2C65EC193EC261F2C125F4C124F4C120F12C116F12C116F12C118F8C121F6C121F8C120F8C98E2C20F3C2F3C32E2C86FC6FC103EC61EC670"],"snowf":["雪の地面","128,52|ffffff,eef5fb,d5e3ef|A441B28A94B41A36B4A41B53A30B10A28B66A24B721CB7C2B129CB129CB128CB107CB19C2B58CB67C2B60CB45CB19C2B62CB43C2B17C3B46CB15C2B43C2B15C3B63C2B44C3B10C5B48CB15C2B46C14B50C2B13C3B48C10B53C3B9C4B114C12B118C8B1187CB129CB128CB109CB17C2B46CB79C2B48CB59CB17C2B34CB13C2B58C2B15C3B48C2B59C2B13C3B35CB13C2B60C5B5C6B36C2B11C3B62C12B39C4B5C5B116C10B781"],"moon":["月の地面","128,52|ece8d6,d8d3bc,c5bfa3,aca585|A256B1130C6DB31C7DB80C10DB26C12DB78C11DB24C15DB75C12D2B22DC15D2B74DC11D2B22C16D2B75DC8D3B23DC15D2B76D10B24D2C13D3B78D6B27D3C9D4B114D12B39D2C5D3B69D8B38C15DB110C19DB107C21DB105C23DB103C24D2B102C24D2B102DC23D2B102DC22D3B103DC20D3B105D2C17D3B107D4C10D6B110D16B115D10B915C11DB53C9DB51C15DB49C13DB48C17DB47DC13D2B46DC17D2B46C14D2B46C18D2B46DC13D2B46DC17D2B46D2C11D3B46D2C15D3B47D4C5D5B48D2C13D3B50D10B51D5C5D6B114D12B406"],"cloud":["雲の上","128,52|ffffff,e3effa,cfe0f0|A1160BA18BA12BA18BA12BA18BA12BA18BA10B4A16B4A8B4A16B4A8B4A16B4A8B4A16B4A2B12A12B20A12B20A12B20A12B22A8B24A8B24A8B24A8B1166A8B32A8B32A8B32A4BA14B26A14B26A14B26A24B22A18B22A18B22A27B6A8B6A20B6A8B6A20B6A8B6A29B2A14B2A22B2A14B2A22B2A14B2A559CA39CA39CA47C2A38C2A38C2A47C2A38C2A38C2A9CA14C2A21C3A14C2A21C3A14C2A21C3A7C4A8C6A20C6A8C6A20C6A8C6A20C6A4BC14B2C2A18C2B2C14B2C2A18C2B2C14B2C2A18C2B2C7B4C8B6C3A14C3B6C8B6C3A14C3B6C8B6C3A14C3B6C4B19C5A8C5B22C5A8C5B22C5A8C5B32C14B26C14B26C14B37C8B32C8B32C8B1424"],"court":["バドミントンコート","128,52|6bab87,ffffff,7fc09b|A3B236A3B14C12B2C49B2C33A3C13B2C24B2C49B2C20A3C26B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C12B256C12B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C23A3C23B2C49B2C24B2C10A3C36B2C49B2C23A3C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C9A3C37B2C24B2C47A3BC49B2C24B2C34A3C12B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C12B256C12B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C24B2C49B2C49B2C12"]};
const SGND = {"spr":"128,52|d3efb6,b7dd92,8ec272,f9a9b8,ffd95a|A256B580CB103DB23CB43DB27CB30DEDB20CBCBCB40DEDB26CB31DB21CBCBCB41DB25CBCBCB123CBCBCB267DB126DEDB126DB201CB127CB125CBCBCB123CBCBCB319CB127CB125CBCBCB123CBCBCB303DB126DEDB126DB483DB126DEDB58CB67DB59CB29CB95CBCBCB27CB95CBCBCB25CBCBCB57CB65CBCBCB57CB125CBCBCB123CBCBCB353CB127CB45DB79CBCBCB42DEDB34DB43CBCBCB43DB34DEDB126DB375","sum":"128,52|bde69a,98cf75,6fae57|A256B580CB127CB71CB53CBCBCB69CB53CBCBCB67CBCBCB123CBCBCB725CB127CB125CBCBCB123CBCBCB319CB127CB125CBCBCB123CBCBCB1231CB127CB29CB95CBCBCB27CB95CBCBCB25CBCBCB57CB65CBCBCB57CB125CBCBCB123CBCBCB353CB127CB125CBCBCB123CBCBCB583","aut":"128,52|e8dfaa,d6c98a,b5a562,f28c5c,f9b954|A256B580CB127CB71CB53CBCBCB41D3B25CB53CBCBCB41D3B23CBCBCB123CBCBCB395E3B125E3B199CB127CB71D3B51CBCBCB69D3B51CBCBCB319CB127CB125CBCBCB123CBCBCB431D3B125D3B609E3B57CB67E3B57CB29CB95CBCBCB27CB95CBCBCB25CBCBCB57CB65CBCBCB57CB125CBCBCB123CBCBCB353CB127CB125CBCBCB123CBCBCB79E3B125E3B373","win":"128,52|ffffff,eef5fb,d5e3ef|A441B28A94B41A36B4A41B53A30B10A28B66A24B721CB7C2B129CB129CB128CB107CB19C2B58CB67C2B60CB45CB19C2B62CB43C2B17C3B46CB15C2B43C2B15C3B63C2B44C3B10C5B48CB15C2B46C14B50C2B13C3B48C10B53C3B9C4B114C12B118C8B1187CB129CB128CB109CB17C2B46CB79C2B48CB59CB17C2B34CB13C2B58C2B15C3B48C2B59C2B13C3B35CB13C2B60C5B5C6B36C2B11C3B62C12B39C4B5C5B116C10B781"};
/*END ART*/
/* ドット絵。「幅,高さ|色|記号と個数」の文字から、マス目の絵を作る */
const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', PXC = new Map(), PXU = new Map();
function pxCanvas(s) {
  if (PXC.has(s)) return PXC.get(s);
  const [a, b, d] = s.split('|'), [w, h] = a.split(',').map(Number), pal = b.split(','), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; let p = 0;
  d.replace(/([A-Za-z-])(\d*)/g, (m, k, n) => { let r = +n || 1, q = p; p += r; if (k !== '-') { x.fillStyle = '#' + pal[CODE.indexOf(k)]; while (r) { const l = Math.min(r, w - q % w); x.fillRect(q % w, Math.floor(q / w), l, 1); q += l; r -= l; } } });
  if (PXC.size > 400) { PXC.clear(); PXU.clear(); } PXC.set(s, c); return c;
}
const pxUrl = s => { if (!PXU.has(s)) PXU.set(s, pxCanvas(s).toDataURL()); return PXU.get(s) || PXU.set(s, pxCanvas(s).toDataURL()).get(s); };
const px = (s, cls) => { const [w, h] = s.split('|', 1)[0].split(','); return `<img class="${cls}" src="${pxUrl(s)}" width="${w}" height="${h}" alt="" draggable="false">`; };
const SNACK = { hoshi: '星のこんぺいとう', mika: '三日月ドーナツ', man: 'シャトルまんじゅう', purin: 'UFOプリン' };
const snackPic = k => px(SMALL[k], 'snk'), ricePic = px(SMALL.rice, 'snk'), starPic = px(SMALL.star, 'str');
const heart = on => px(SMALL[on ? 'hart' : 'hart0'], 'hrt'), hearts = n => [0, 1, 2, 3, 4].map(i => heart(i < n)).join('');
const HUE = [[0, 'いちご'], [25, 'みかん'], [46, 'レモン'], [75, 'わかば'], [120, 'もり'], [155, 'ミント'], [180, 'みずいろ'], [205, 'そら'], [230, 'あお'], [262, 'ぶどう'], [295, 'ふじ'], [335, 'もも']];
/** 絵の色を変える。目・ほっぺ・輪郭・シャトル・絆創膏の色はそのまま。shift=色みをずらす(おもちゃ)、なし=その色にそろえる(宇宙人) */
const FIXED = new Set(['ffffff', 'f79a9a', '4b3e39', '5b4a42', '94766a', 'e06a6a', 'f0d3a2', 'f5ddb4', 'ddb985', 'dce6ee', 'fbddb8', 'c49a72', 'c9bdb3', '8b776c', '6f5c52', 'fffdf6', '3a3540', '7d6a61', 'f28b86', 'e0564a', 'f9c930', 'd5e1ea', 'f0cf98', 'd9ae6c', 'e98078', 'ebcb95']);
function tintHex(x, h, shift) {
  if (FIXED.has(x)) return x;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (l > .975) return x;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, o = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4, H = shift ? (o * 60 + h) % 360 : h, Sx = shift ? s : Math.max(.5, s), a = Sx * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => { const k = (n + H / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
}
const tint = (s, h, shift) => { const [a, b, c] = s.split('|'); return `${a}|${b.split(',').map(x => tintHex(x, h, shift)).join(',')}|${c}`; };
const itemStr = (k, c) => (Number.isInteger(c) ? tint(ITEM[k][2], c * 30, true) : ITEM[k][2]), itemPic = (k, c) => px(itemStr(k, c), 'itp');
/** 色の丸に出す色。その絵でいちばん広い色 */
const itemTone = (k, c) => { const [, b, d] = itemStr(k, c).split('|'), o = ITEM[k][2].split('|')[1].split(','), n = {}; d.replace(/([A-Za-z])(\d*)/g, (m, x, q) => { const i = CODE.indexOf(x); if (!FIXED.has(o[i]) && Math.min(...[0, 2, 4].map(v => parseInt(o[i].slice(v, v + 2), 16))) < 225) n[i] = (n[i] || 0) + (+q || 1); }); const top = Object.keys(n).sort((x, y) => n[y] - n[x])[0]; return top === undefined ? '#ffffff' : '#' + b.split(',')[top]; };
const TONES = [undefined, 2, 4, 6, 8, 10];
const poopPic = v => px(SMALL[v > 1 ? 'drop2' : 'drop'], 'pop0');
const CAKE = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="48" fill="#c98a9c" opacity=".45"/><circle cx="50" cy="49" r="48" fill="#fff"/><circle cx="50" cy="49" r="42.5" fill="none" stroke="#f1e6ea" stroke-width="1"/><circle cx="50" cy="53" r="43.5" fill="#ee6fa4"/><circle cx="50" cy="46" r="43.5" fill="#ffb0d0"/><circle cx="56.9" cy="7.6" r="5.2" fill="#fff"/><circle cx="65.5" cy="10.2" r="5.2" fill="#fff"/><circle cx="73.3" cy="14.7" r="5.2" fill="#fff"/><circle cx="79.8" cy="20.8" r="5.2" fill="#fff"/><circle cx="86.7" cy="32.8" r="5.2" fill="#fff"/><circle cx="88.7" cy="41.5" r="5.2" fill="#fff"/><circle cx="88.7" cy="50.5" r="5.2" fill="#fff"/><circle cx="86.7" cy="59.2" r="5.2" fill="#fff"/><circle cx="79.8" cy="71.2" r="5.2" fill="#fff"/><circle cx="73.3" cy="77.3" r="5.2" fill="#fff"/><circle cx="65.5" cy="81.8" r="5.2" fill="#fff"/><circle cx="56.9" cy="84.4" r="5.2" fill="#fff"/><circle cx="43.1" cy="84.4" r="5.2" fill="#fff"/><circle cx="34.5" cy="81.8" r="5.2" fill="#fff"/><circle cx="26.7" cy="77.3" r="5.2" fill="#fff"/><circle cx="20.2" cy="71.2" r="5.2" fill="#fff"/><circle cx="13.3" cy="59.2" r="5.2" fill="#fff"/><circle cx="11.3" cy="50.5" r="5.2" fill="#fff"/><circle cx="11.3" cy="41.5" r="5.2" fill="#fff"/><circle cx="13.3" cy="32.8" r="5.2" fill="#fff"/><circle cx="20.2" cy="20.8" r="5.2" fill="#fff"/><circle cx="26.7" cy="14.7" r="5.2" fill="#fff"/><circle cx="34.5" cy="10.2" r="5.2" fill="#fff"/><circle cx="43.1" cy="7.6" r="5.2" fill="#fff"/><g transform="translate(68,14.823085463760211) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(86,46) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(68,77.17691453623979) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(32.00000000000001,77.17691453623979) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(14,46.00000000000001) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(31.999999999999986,14.823085463760219) scale(.92)"><path d="M0-8C10-12 13 0 0 10C-13 0-10-12 0-8Z" fill="#ff4766"/><path d="M-4-2v1M4-2v1M0 3v1" stroke="#ffe0a8" stroke-width="1.7" stroke-linecap="round"/><path d="M-7-9Q-3-5 0-8Q3-5 7-9Q3-13 0-11Q-3-13-7-9Z" fill="#62c46a"/></g><g transform="translate(50 47) scale(2.3)"><ellipse cx="-6.6" cy="2" rx="2" ry="1.4" fill="#ff7d9c" opacity=".75"/><ellipse cx="6.6" cy="2" rx="2" ry="1.4" fill="#ff7d9c" opacity=".75"/><circle cx="-4" cy="-1" r="1.9" fill="#5a2430"/><circle cx="-4.6" cy="-1.7" r=".65" fill="#fff"/><circle cx="4" cy="-1" r="1.9" fill="#5a2430"/><circle cx="3.4" cy="-1.7" r=".65" fill="#fff"/><path d="M-1.8 1.3Q0 3.5 1.8 1.3" fill="none" stroke="#5a2430" stroke-width="1.2" stroke-linecap="round"/></g></svg>'; // cake.html の whole(0)
const GAME = {
  merge: ['くっつき惑星', 'p4', [['p2', '指を左右に動かして、<b>はなすと落ちる</b>', 'c1'], ['p3', '<b>同じ惑星</b>がくっつくと、1つ大きくなる', 'c2'], ['p10', 'いちばん大きい惑星ができると、<b>100点</b>', 'c3'], ['omori', '赤い線より上まで積もると、<b>おわり</b>', 'c4']]],
  fly: ['ふわふわ飛行', 'EGG', [['EGG', '<b>押している間</b>だけ、上がる', 'c1'], ['star', '星を取ると<b>10点</b>', 'c2'], ['kami', '<b>かみなり雲</b>とシャトルに当たると、おわり', 'c4']]],
  cake: ['ケーキそろえ', 'CAKE', []],
};
const ALHELP = [
  [() => px(SMALL.gift, 'snk'), '練習に来る', '練習が終わると、<b>かけら30こ</b>と<b>ごはん3こ</b>の入った箱が届きます。<b>箱を押すと、おやつを食べて大きくなります</b>。<b>次の練習までに開けてください。</b>ためても、もらえるのは1回分です。箱の1回目で生まれて(このときは、ごはんだけ)、2回目で子ども、4回目で大人になります。'],
  [() => ricePic, 'ごはん', 'ごはんは、開いた日に<b>3こ</b>、練習に来ると<b>3こ</b>もらえます。持てるのは10こまでです。自分の子にも、友達の子にもあげられます。'],
  [() => heart(true), 'ハートは「げんき」', '1日に1つ減ります。開かない間も減ります。ごはんで2つ、練習の箱のおやつで全部もどります。<b>5つのときは、おなかいっぱい</b>で食べません。0になっても、おなかがすくだけです。弱ったり、いなくなったりはしません。'],
  [() => px(SMALL.kago, 'snk'), 'きのみと木', '下の「きのみ」のかごに入ります。<b>食べる・植える・かけらに換える・友達にあげる</b>ができます。植えると、遊び場に来た日だけ育ち、8日で大きな木になります。実がなったら、木を押してください。木は3本までです。違う木を植えたり、季節や夜に来たり、練習に来たりすると、めずらしい実が見つかることがあります。'],
  [() => px(SMALL.gr2, 'snk'), '草', '3日より長く来ないと、草がのびます。押すと抜けます。<b>草がのびても、なくなる物はありません</b>。遊びに来た友達にも見えて、抜いてもらえます。友達の星の草も、押すと抜いてあげられます。'],
  [() => `<img class="snk" src="${eggUrl(2, 2)}" alt="">`, '友達の卵', '友達の子に20日ごはんをあげると、お礼に卵をもらえます。1日1回つつくと少し、練習に来るともっと育ちます。生まれるまで、2週間から1か月くらいです。来ない日は、止まって待っています。準備ができたら、<b>今の子が旅に出たあとに生まれます</b>。3つまで持てて、「きのみ」のかごで入れ替えられます。'],
  [() => px(SMALL.drop, 'snk'), '星のしずく', '食べてしばらくすると落とします。じつは、うんちです。押すと片づいて、<b>かけら</b>になります。遊びに来た人が、先に拾うこともあります。12こを超えた分は、自動でかけらになります。'],
  [() => px(SMALL.play, 'snk'), 'ゲーム', '3つあります。かけらは、ぜんぶ合わせて<b>1日3こ</b>までもらえます。<b>最高記録を更新すると、おまけで3こ</b>もらえます(ゲームごとに1日1回)。画面を押すと始まります。ふわふわ飛行は、上の「かんたん」を押すと、ゆっくりになります。ケーキそろえは、5ホール作るごとに、かけら1こです。'],
  [() => px(ITEM.slide[2], 'snk'), 'かけらと交換する', '<b>おもちゃ・景色・からだの色</b>と交換できます。星の名前のかざりもあります。右上の丸を押すと、違う色が見られます。季節だけの物は、一度もらえばずっと使えます。'],
  [() => px(ITEM.swing[2], 'snk'), 'おもちゃで遊ぶ', '置いたおもちゃを押すと、宇宙人が遊びます。動かすときは、「交換」のいちばん上の<b>「模様替え」</b>を押します。置く物も、まとめて選べます。'],
  [() => px(EGG.ok, 'snk'), 'おでかけ', '自分の星を公開すると、メンバーの星へ遊びに行けます。<b>ごはん</b>をあげると、自分のごはんが1つ減って、なかよしの花が1つ咲きます(1つの星に1日1回)。10こ咲くと、その宇宙人のシールをくれます。大きな木がある星では、お礼にきのみももらえます。落ちている物を拾うと、<b>かけら</b>になって、その星からなくなります。1つの星で1日1こ、ごはんと合わせてかけら1日3こまでです。'],
  [() => px(SMALL.onpu, 'snk'), 'なでる', '友達の宇宙人を押すと、相手に<b>かけらが1こ</b>届きます(1つの星に1日1回)。だれがなでたかは、相手には出ません。もらえるのは1日5こまでです。'],
  [() => px(SMALL.flag1, 'snk'), 'お気に入り', '友達の星の右上の旗を押すと、お気に入りになります。よく行く人から順に並びます。「…」から外せます。相手には知らせません。'],
  [() => px(SMALL.note, 'snk'), 'お手紙', '遊びに行くと、<b>ひとこと</b>を残せます。相手には、お手紙で届きます。返事は、お手紙の下で言葉を選ぶだけです。お手紙の宇宙人を押すと、その人の星へ行けます。「バドミントンしよう〜」は、自分が参加する練習を付けて誘えます。'],
  [() => px(EGG.happy, 'snk'), '宇宙大会', 'その子が来てから、練習のあとに箱を<b>12回</b>開けると、宇宙バドミントン大会の招待状が届きます。「行っておいで!」を押すと、旅に出ます。<b>もう戻ってきません</b>が、旅先からお手紙が届きます。「もう少し一緒にいて」を選べば、いつまでも一緒にいられます。そのあとは、右上の歯車の「宇宙大会へ送り出す」で、いつでも送り出せます。勝手にいなくなることはありません。'],
  [() => px(SMALL.star, 'snk'), '自分で送り返す', '大人になったら、大会の招待状が来る前でも、右上の歯車から星へ送り返せます。UFOの燃料に、<b>かけら100こ</b>を使います。'],
  [() => px(SMALL.cam, 'snk'), '星の写真', '遊び場の左上のカメラで、今の様子を写真に撮れます。40枚まで残せます。見るときは、<b>「アルバム」の「写真」</b>を押します。写真には、メモも書けます。ほかの人には見えません。'],
  [() => px(SMALL.hart0, 'snk'), '当日キャンセル', '絆創膏を貼って、しょんぼりします。次に練習に来てはがすまで、<b>交換はお休み</b>です。急病などで管理者が「数えない」にすると、すぐに元にもどります。星を公開していると、遊びに来た人にも見えます。'],
];
const ALHOW = ALHELP.map(x => `<b>${x[1]}</b>: ${x[2]}`);
const ART = 'ccb.art3', HIDE = 'ccb.nopet';
const mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* 覚えられなくても動作に影響なし */ } } };
const alShown = () => S.alien && !mem.get(HIDE);
const alArt = () => { if (!S.art) { try { S.art = JSON.parse(mem.get(ART)) || {}; } catch (e) { S.art = {}; } } return S.art; };
const isEgg = k => k === 'egg' || k.startsWith('nest');
const alStr = (k, m = 'ok', c = '') => { if (k.startsWith('nest')) return SMALL['eg' + k.slice(4)]; const a = k === 'egg' ? EGG : alArt()[k] || EGG, x = a[m] || a.ok; return c === '' || c === undefined || k === 'egg' || !HUE[c] ? x : tint(x, HUE[c][0]); };
/** 置いていった卵。宇宙人と同じ大きさの紙(72x72)に描いて、どこでも同じように出す */
const nestUrl = k => { const id = 'pad' + k; if (!PXU.has(id)) { const c = document.createElement('canvas'), a = pxCanvas(alStr(k)); c.width = c.height = 72; c.getContext('2d').drawImage(a, 14, 16); PXU.set(id, c.toDataURL()); } return PXU.get(id); };
const alPic = (k, m, c) => (k.startsWith('nest') ? `<img class="al" src="${nestUrl(k)}" width="72" height="72" alt="" draggable="false">` : px(alStr(k, m, c), 'al'));
/** シールの絵。ドットではなく、なめらかな絵 */
const alSeal = (k, c = '') => { const x = (alArt()[k] || {}).seal || alPic(k, 'ok', c); return c === '' || c === undefined || !HUE[c] || !x.startsWith('<svg') ? x : x.replace(/(fill|stroke)="#([0-9a-fA-F]{6})"/g, (m, k2, h) => `${k2}="#${tintHex(h.toLowerCase(), HUE[c][0])}"`); };
const pickOne = l => l[Math.floor(Math.random() * l.length)];
/** Google側とのやりとり。持っている絵は伝えて、新しい絵だけもらう */
async function alCall(action, data) {
  if (!(data && data.auto)) await alSave();
  const a = alArt(), v = await call(action, { ...data, have: Object.keys(a).flatMap(k => [a[k].happy ? k + '*' : a[k].ok ? k : '', a[k].seal ? k + '~' : '']).filter(Boolean) });
  if (v.art && Object.keys(v.art).length) { Object.keys(v.art).forEach(k => { a[k] = { ...a[k], ...v.art[k] }; }); mem.set(ART, JSON.stringify(a)); }
  return v;
}
const alDo = (op, data) => alCall('alien.do', { op, ...data });
async function loadAlien() {
  try {
    const v = await alCall('alien.open', {}), old = S.al; S.al = v; if (S.tab !== 'alien') return;
    if (!old) S.alSay = ''; render(); alGain(v.gain); if (S.alTab === 'town') alTown();
  } catch (e) { if (S.tab === 'alien') { if (S.al) toast(e.message); else $('main').innerHTML = `<header class="head"><h1>宇宙人</h1></header><div class="sec"><p class="note bad">${esc(e.message)}</p></div>`; } }
}
const sumOf = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
function alGain(g) { if (!g) return; if (g.crew) toast('休んでいた仲間は、宇宙大会へ旅立ちました。キラキラのシールが届いています'); else if (g.back) toast(`前の家具や背景を、かけら${g.back}こにして返しました`); else if (g.rice) toast(`ごはんが${g.rice}こ届きました`); if (g.seed) toast(`${NUT[g.seed]}を1こ見つけました。「きのみ」から植えられます`); if (S.al.egg && Math.random() < .3) { S.alRoll = true; alScene(); setTimeout(() => { S.alRoll = false; }, 3200); } if (g.ate) { toast(`持っていたおやつ${g.ate.n}個を、まとめて食べました`); if (g.ate.grew) alEvent({ type: g.ate.grew }); } if (g.weeds && S.al.stage) setTimeout(() => alMove('hop', 3600, 'だれかが、草を抜いてくれたよ!'), g.pats ? 4400 : 0); if (g.pats && S.al.stage) alMove('hop', 4200, `${g.pats.n}人がなでてくれたよ!${g.pats.stars ? ` かけら+${g.pats.stars}` : ''}`); }

/* 遊び場 */
const jstPart = o => Number(new Intl.DateTimeFormat('en', { ...o, hourCycle: 'h23', timeZone: 'Asia/Tokyo' }).format(new Date()));
/** 景色と地面。選んでいなければ、空は時刻、地面は季節で変わる */
const skyNow = h => (h < 5 || h >= 19 ? 'hoshi' : h < 10 ? 'morn' : h < 16 ? 'sora' : 'sunset'), gndNow = m => (m === 12 || m < 3 ? 'win' : m < 6 ? 'spr' : m < 9 ? 'sum' : 'aut');
const alSky = w => SKY[SKY[w] ? w : skyNow(jstPart({ hour: 'numeric' }))][1];
const alGnd = f => (GND[f] ? GND[f][1] : SGND[f && f[0] === '_' ? f.slice(1) : gndNow(jstPart({ month: 'numeric' }))]);
const alBack = (w, f) => px(alSky(w), 'bk0') + px(alGnd(f), 'bk1');
/* きのみ・木・草・卵 */
const NUT = { ringo: 'りんご', mikan: 'みかん', lemon: 'レモン', budo: 'ぶどう', momo: 'もも', saku: 'さくらんぼ', mizu: 'しずくのみ', yuki: 'ゆきのみ', hosi: 'ほしのみ', tuki: 'つきのみ', shat: 'シャトルのみ', niji: 'にじのみ' };
const nutPic = (k, cls = 'ntp') => px(SMALL['n_' + k] || SMALL.kago, cls), nutSum = () => sumOf(S.al.nuts);
const TRW = [19, 19, 21, 33], HANGAT = [[24, 40], [70, 44], [47, 22]];
const treeHtml = (t, mine) => `<span class="it tre ${mine && S.alSel === t.id ? 'sel' : ''}" ${mine ? `data-a="alTree" role="button" tabindex="0" aria-label="${NUT[t.k]}の木${t.n.length ? `。実が${t.n.length}こなっています` : ''}"` : ''} data-id="${t.id}" style="left:${t.x}%;top:${t.y}%;width:${TRW[t.s]}%">${px(SMALL['tr' + t.s], 'itp')}${t.n.map((k, i) => `<i style="left:${HANGAT[i][0]}%;top:${HANGAT[i][1]}%">${nutPic(k, 'hng')}</i>`).join('')}</span>`;
/** 草の場所[x, y, 絵]。手前ほど後ろの番号 */
const GRS = [[12, 96, 0], [70, 98, 1], [40, 99, 0], [90, 94, 2], [25, 88, 1], [57, 91, 0], [80, 85, 1], [5, 86, 2], [48, 84, 1], [33, 97, 2], [62, 99, 2], [96, 99, 1], [18, 99, 2], [74, 91, 2], [52, 98, 1], [36, 90, 0]];
/** 草。根元が足より上(奥)なら宇宙人の後ろ、下(手前)なら前に描く */
const grsHtml = (l, a, foot) => l.map(i => { const g = GRS[i]; return g ? `<button class="grs" data-a="${a}" data-i="${i}" style="left:${g[0]}%;top:${g[1]}%;z-index:${g[1] > 97 ? 6 : g[1] > foot ? 4 : 2}" aria-label="草をぬく">${px(SMALL['gr' + g[2]], 'gri')}</button>` : ''; }).join('');
/** 押した所の後ろに隠れている草。宇宙人や拾えない星の後ろの草も抜けるようにする */
const grsUnder = () => { const e = window.event; return e && e.clientX ? document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList.contains('grs') && x.dataset.a) : null; };
/** 卵の絵。ひびは、卵からはみ出さないように重ねる */
const EGC = new Map();
function eggCan(p, n) {
  const id = p + ':' + n; if (EGC.has(id)) return EGC.get(id);
  const a = pxCanvas(SMALL['eg' + p]), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = a.width; c.height = a.height; x.drawImage(a, 0, 0); if (n) { x.globalCompositeOperation = 'source-atop'; x.drawImage(pxCanvas(SMALL['ck' + n]), 0, 0); }
  EGC.set(id, c); return c;
}
const eggUrl = (p, n) => { const c = eggCan(p, n); return (c.url = c.url || c.toDataURL()); };
const eggPic = (e, cls) => `<img class="${cls}" src="${eggUrl(e.p, e.s)}" alt="" draggable="false">`;
/** 「◯◯の星」のかざり */
const alSign = (name, k) => { const g = SIGN[k] || SIGN.stars; return `<p class="sgn" style="color:${g[1]}">${px(g[2], 'sgi')}<b>${esc(name)}の星</b></p>`; };
/** 遊び場での見た目。観覧車は回り、火山はときどき噴火する */
const toyPic = (k, c) => {
  if (k === 'volcano') return `<span class="vlc ${S.alOn === 'volcano' ? 'bom' : ''}">${itemPic(k, c)}${itemPic(k, c)}</span>`;
  if (k !== 'wheel') return itemPic(k, c);
  const cab = i => px(tint(SMALL.whc, i * 45 + (c || 0) * 30, true), 'itp'); return `<span class="whl">${px(SMALL.whb, 'itp')}<i class="whr">${px(SMALL.whr, 'itp')}</i>${Array.from({ length: 8 }, (_, i) => `<i class="whc" style="--a:${i * 45}deg">${cab(i)}</i>`).join('')}</span>`;
};
const alItems = (l, mine) => l.filter(i => i.on && ITEM[i.id]).map(i => `<span class="it ${i.f ? 'fr' : ''} ${mine && S.alSel === i.id ? 'sel' : ''}" ${mine ? `data-a="alToy" role="button" tabindex="0" aria-label="${ITEM[i.id][0]}で遊ぶ"` : ''} data-id="${i.id}" style="left:${i.x}%;top:${i.y}%;width:${ITEM[i.id][1] * .66}%">${toyPic(i.id, i.c)}</span>`).join('');
const notePop = px(SMALL.onpu, 'hrt').repeat(3);
const SPOT = [[32, 98], [66, 99], [49, 99], [30, 83], [68, 84], [16, 76], [84, 72], [40, 91], [58, 91], [6, 79], [94, 74], [24, 90]]; // 封筒(左下)と箱(右下)に重ならない順
/** おもちゃごとの乗り方: [どれだけ上に乗るか(%), 動き, ひとこと] */
const RIDE = { wheel: [20, 'orb', 'たか〜い! 星がいっぱい!'], swing: [8, 'swg', 'ゆら〜り、ゆら〜り。'], slide: [16, 'sld', 'すい〜っ!'], trampo: [9, 'jmp', 'ぴょーん! ぴょーん!'], hammock: [7, 'swg', 'すやすや……。'], seesaw: [6, 'sway', 'ぎったん、ばっこん。'], horse: [11, 'sway', 'ぱっか、ぱっか!'], jungle: [24, 'hop', 'いちばん高いところ!'], boat: [5, 'sway', 'しゅっぱーつ!'], bench: [7, 'chew', 'ひとやすみ。'], stump: [12, 'chew', 'ちょうどいい高さだね。'], tent: [0, 'chew', 'ひみつきちだよ。'], pipe: [0, 'jmp', 'どこにつながってるの?'], rocket: [10, 'jmp', '3、2、1……!'], sand: [4, 'chew', 'お山、できた!'], net: [0, 'hop', 'スマッシュ!'], racket: [0, 'hop', 'バドミントン、しよう!'], pond: [2, 'sway', 'つめたーい!'], fountain: [4, 'hop', 'きゃー、ぬれちゃう!'], campfire: [-4, 'chew', 'あったかいね。'], scope: [0, 'chew', 'わたしの星、見えるかな。'] };
const SIDE = { volcano: 'どっかーん!' }; // 横に立って見るおもちゃ
const BUBT = '<svg viewBox="0 0 12 7" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0H12V1H11V2H10V3H9V4H8V5H7V6H5V5H4V4H3V3H2V2H1V1H0Z" fill="#3A3540"/><path d="M1 0H11V1H10V2H9V3H8V4H7V5H5V4H4V3H3V2H2V1H1Z" fill="#fff"/></svg>';
/* 星の写真。何がどこにあったかの記録から、そのつど絵にする */
function photoCan(p, z, bare) {
  const memo = bare ? [] : [...(p.memo || '')].reduce((a, ch, i) => { if (i % 20 === 0) a.push(''); a[a.length - 1] += ch; return a; }, []), tall = bare ? 730 : 885 + memo.length * 52, wide = bare ? 750 : 800;
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = 750, H = 730; c.width = Math.round(wide * z); c.height = Math.round(tall * z); x.scale(z, z); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, wide, tall);
  x.save(); if (!bare) x.translate(25, 25); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.imageSmoothingEnabled = false;
  const at = (i, cx, y, w, up) => { const h = w * i.height / i.width; x.drawImage(i, cx - w / 2, y - h * up, w, h); }, C = s => pxCanvas(s);
  at(C(alSky(p.w)), W / 2, 0, W, 0); at(C(alGnd(p.f)), W / 2, H, W, 1);
  p.t.forEach(([k, s, a, b, n]) => { const i = C(SMALL['tr' + s]), w = TRW[s] / 100 * W, h = w * i.height / i.width, y = b / 100 * H; at(i, a / 100 * W, y, w, .94); n.forEach((q, j) => at(C(SMALL['n_' + q] || SMALL.kago), a / 100 * W - w / 2 + HANGAT[j][0] / 100 * w, y - h * .94 + HANGAT[j][1] / 100 * h, w * .23, .5)); });
  const toys = f => p.o.filter(o => o[4] === f && ITEM[o[0]]).forEach(([k, a, b, t]) => at(C(itemStr(k, t === '' ? undefined : t)), a / 100 * W, b / 100 * H, ITEM[k][1] * .0066 * W, .94));
  toys(0); const w = p.s / 100 * W, y = H - p.b / 100 * H, nest = p.k.startsWith('nest'); at(C(alStr(p.k, p.m, p.c)), p.x / 100 * W, y, nest ? w * .58 : w, 1); if (p.e) at(eggCan(p.e[0], p.e[1]), .12 * W, .97 * H, (15 + p.e[1]) / 100 * W, 1); toys(1); x.restore(); if (bare) return c;
  const f = getComputedStyle(document.body).fontFamily; x.fillStyle = '#3A2A1E'; x.textBaseline = 'middle'; x.font = `700 36px ${f}`; memo.forEach((t, k) => x.fillText(t, 30, 800 + k * 52, 740)); const b = memo.length ? 800 + memo.length * 52 + 4 : 822;
  x.font = `700 ${memo.length ? 30 : 42}px ${f}`; if (memo.length) x.fillStyle = '#6E5A45'; x.fillText(`${p.n}の星`, 30, b, 480); x.textAlign = 'right'; x.font = `${memo.length ? 28 : 32}px ${f}`; x.fillStyle = '#6E5A45'; const [Y, M, D] = p.at.slice(0, 10).split('-'); x.fillText(`${Y}年${+M}月${+D}日`, 770, b); return c;
}
const photoUrl = (p, z = 1) => photoCan(p, z).toDataURL();
/** 一覧に出す小さい絵。1度描いたら覚えておく */
const PHT = new Map(), photoSmall = p => { if (!PHT.has(p.i)) PHT.set(p.i, photoCan(p, .45, true).toDataURL()); return PHT.get(p.i); };
/** 写真を1枚見る。メモは写真の下に入る。スマホに残すときは、送るボタンか、長押し */
function alPhoto(p, fresh) {
  S.alPhNow = p; S.alPhNew = fresh;
  openSheet(fresh ? '撮れました' : '写真', `<img class="phb" src="${photoUrl(p)}" alt="${esc(p.n)}の星の写真${p.memo ? `。メモ: ${esc(p.memo)}` : ''}"><form data-f="alMemo" class="mmf"><input id="ph-memo" name="memo" maxlength="40" value="${esc(p.memo || '')}" placeholder="メモを書く(40文字まで)" aria-label="写真のメモ" enterkeyhint="done"><button class="btn">残す</button><p class="err" role="alert"></p></form><div class="stack two2"><button class="btn line" data-a="alPhotoDel" data-id="${p.i}">消す</button>${fresh ? '<button class="btn line" data-a="alAlbum">写真を全部見る</button>' : ''}</div><p class="sub ctr">写真を長く押すと、スマホにも残せます。</p>`);
  S.alPhF = null; if (!navigator.canShare) return;
  photoCan(p, 1).toBlob(q => { const f = new File([q], `hoshi_${p.at.slice(0, 10)}.png`, { type: 'image/png' }), t = $('.two2'); if (!t || S.alPhNow !== p || S.alPhF || !navigator.canShare({ files: [f] })) return; S.alPhF = f; t.insertAdjacentHTML('beforeend', '<button class="btn line" data-a="alPhotoSend">スマホに保存・送る</button>'); });
}
/** アルバムの写真のページ。1ページに4枚。シールのページと同じ大きさ */
const PHN = 4;
const alPhotoPage = v => {
  const l = S.alPh; if (!l) return loading; const last = Math.max(1, Math.ceil(l.length / PHN)), p = S.alPP = Math.min(S.alPP || 0, last - 1);
  return `${alBar(p, last, 'alPPage')}<div class="alpg pgg">${l.length ? `<div class="abg">${l.slice(p * PHN, p * PHN + PHN).map(x => `<button class="abp" data-a="alPhotoOpen" data-id="${x.i}"><img src="${photoSmall(x)}" alt=""><b>${esc(x.memo || `${x.n}の星`)}</b><small>${md(x.at)}</small></button>`).join('')}</div>` : `<div class="phm">${px(SMALL.cam, 'itp')}<p>まだ写真がありません。<br>遊び場の左上のカメラを押すと、撮れます。</p><button class="btn" data-a="alTab" data-k="room">遊び場へ行く</button></div>`}</div>`;
};
/** アルバムの上の段。左でシールと写真を切り替え、右でページをめくる */
const alBar = (p, last, a) => `<div class="mon abh"><div class="seg" role="tablist">${[['seal', 'シール'], ['photo', '写真']].map(([k, n]) => `<button role="tab" aria-selected="${(S.alAb || 'seal') === k}" data-a="alAbTab" data-k="${k}">${n}</button>`).join('')}</div><span><button class="ib" data-a="${a}" data-n="-1" aria-label="前のページ" ${p ? '' : 'disabled'}>${icon('left')}</button><b class="num" aria-label="${p + 1}ページ">${p + 1}<small>/${last}</small></b><button class="ib" data-a="${a}" data-n="1" aria-label="次のページ" ${p < last - 1 ? '' : 'disabled'}>${icon('right')}</button></span></div>`;
/** 宇宙人のひとこと */
const alTalk = () => { const v = S.al; return pickOne(v.stage === 'egg' ? (v.k === 'egg' ? ['……', 'だれか、のぞいています。', '小さな音がします。'] : ['コトコト……。', '中で、なにか動いています。', 'あったかい卵です。']) : v.band ? ['いたた……。', 'また、来てくれる?', 'ちょっと、しょんぼり。'] : !v.energy ? ['おなか、ぺこぺこ……。', 'ごはん、ある?', 'ぐうぅ……。'] : [...(v.grass.length > 4 ? ['草が、ボーボーだね。', '草、ぬいてくれる?'] : []), ...(v.egg ? ['卵、あったかいね。', '中に、だれがいるのかな。'] : []), ...(v.trees.some(t => t.n.length) ? ['きのみ、なってるよ!'] : []), '今日も、いい日だね。', '羽がある球、すきだな。', 'ふわふわするね。', 'ケーキ、そろえよう。', 'わたしの星は、あっちだよ。', 'ラケットって、おいしい?', '地球の空は、青いんだね。', 'なでなで、もっと。', 'しずく、きれいでしょ。', 'そとは、気持ちいいね。', 'あの雲、おいしそう。']); };
function alState(v) {
  return v.gift ? '練習、おつかれさま!' : v.stage === 'egg' ? (v.k === 'egg' ? 'だれか乗っているみたいです。練習に来ると、出てきます。' : '置いていった卵です。練習に来ると、生まれます。') : v.peel ? 'また来てくれたね! 絆創膏、はがして。' : v.band ? 'いたた……。次に来てくれたら、元気になるよ。' : !v.energy ? 'おなかがぺこぺこ……。ごはんがほしいな。' : v.cup ? '宇宙大会の招待状が来た! 行ってもいい?' : v.itch ? '最近、強くなった気がする!' : v.near ? 'もうすこしで、大きくなりそうです。' : alTalk();
}
const alFresh = v => v.notes.filter(n => n.fresh).length + (v.cup ? 1 : 0);
function alSceneHtml() {
  const v = S.al, act = S.alAct || '', deco = S.alDock === 'deco', mood = v.band ? 'sad' : act ? 'happy' : 'ok', weak = !v.energy && v.stage !== 'egg' && !act; S.alSay = S.alSay || alState(v);
  const on = S.alOn && act && v.items.find(i => i.id === S.alOn && i.on), r = on && (RIDE[on.id] || [0]), h = on && ITEM[on.id][1] * .66, cx = on && Math.min(88, Math.max(12, on.x + (RIDE[on.id] ? 0 : on.x > 50 ? -h / 2 - 8 : h / 2 + 8)));
  return `${alBack(v.wall, v.floor)}${v.stage === 'egg' ? '' : `<button class="hts" data-a="alHow" aria-label="げんき ${v.energy}。押すと説明が出ます">${hearts(v.energy)}</button>`}<button class="stc sb" data-a="alShop" aria-label="かけら ${v.points}。交換する">${starPic}<b class="num">${v.points}</b><span>交換</span></button>${deco ? '' : `<button class="cmb" data-a="alShot" aria-label="星の写真を撮る">${px(SMALL.cam, 'cmi')}</button>`}
    ${v.trees.map(t => treeHtml(t, true)).join('')}${alItems(v.items, true)}
    ${deco ? '' : v.poops.map((x, i) => (x ? `<button class="pks" data-a="alPoop" data-id="${x.id}" style="left:${SPOT[i % 12][0]}%;top:${SPOT[i % 12][1]}%" aria-label="星のしずくを片づける">${poopPic(x.v)}</button>` : '')).join('')}
    ${deco || !v.egg ? '' : `<button class="egb ${S.alRoll ? 'rol' : ''}" data-a="alEgg" style="width:${15 + v.egg.s}%" aria-label="卵をつつく">${eggPic(v.egg, 'egi')}</button>`}${deco ? '' : grsHtml(v.grass, 'alWeed', on ? on.y : 92)}
    <div class="alwk ${on ? 'ride' : ''}" style="${on ? `left:${cx}%;bottom:${Math.max(0, 101 - on.y + r[0])}%` : alWalk(!!(act || deco || weak))}">${deco ? '' : `<div class="bbw ${S.alOn === 'wheel' && on ? 'mid' : ''}" style="bottom:${(100 - (v.k.startsWith('nest') ? 20 : pxTop(alStr(v.k, mood, v.color)))).toFixed(1)}%"><p class="bub" aria-live="polite" style="left:${50 + (on ? (Math.min(69, Math.max(31, cx)) - cx) / .27 : 0)}%">${esc(S.alSay)}</p>${BUBT}</div>`}<button class="alc ${act || (weak ? 'weak' : '')}" data-a="alPat" aria-label="${esc(v.name || v.names[v.k])}をなでる">${alPic(v.k, mood, v.color)}</button>${act && act !== 'chew' && !on ? `<span class="pop">${notePop}</span>` : ''}</div>
    ${deco ? '' : `${v.gift ? `<button class="gft" data-a="alGift" aria-label="練習${v.gift.n}回分のごほうびを受け取る"><span>ごほうび!${v.gift.n > 1 ? ` ${v.gift.n}回分` : ''}<br>押してね</span>${px(SMALL.gift, 'gfi')}</button>` : v.peel ? '<button class="gft pl" data-a="alPeel"><span>絆創膏を<br>はがす</span></button>' : v.cup ? `<button class="gft" data-a="alCup"><span>招待状です</span>${px(SMALL.note, 'gfi')}</button>` : ''}`}`;
}
/** 歩いている位置。画面を描き直しても、とちゅうから続ける */
const WALK = 18000;
function alWalk(stop, o = S) { const n = performance.now(); if (o.alW0 === undefined) o.alW0 = n; if (stop) { if (o.alWs === undefined) o.alWs = n; } else if (o.alWs !== undefined) { o.alW0 += n - o.alWs; o.alWs = undefined; } return `animation-delay:-${Math.round(((stop ? o.alWs : n) - o.alW0) % WALK)}ms;${stop ? 'animation-play-state:paused' : ''}`; }
/** 絵の上のすき間(%)。吹き出しを頭のすぐ上に出す */
const pxTop = s => { const [a, , d] = s.split('|'), [w, h] = a.split(',').map(Number), m = d.match(/^-(\d+)/); return m ? Math.floor(m[1] / w) / h * 100 : 0; };
const alCls = () => `alsc ${S.alDock === 'deco' ? 'deco' : ''}`;
function alScene() { const b = $('#alsc'); if (b && S.al && S.al.started) { b.className = alCls(); b.innerHTML = alSceneHtml(); } }
/** 少しの間だけ、よろこぶ・食べるなどの動きを見せる */
function alMove(kind, ms = 1800, say, on = '') { clearTimeout(S.alT); S.alAct = kind; S.alOn = on; if (say) S.alSay = say; alScene(); if (ms) S.alT = setTimeout(() => { S.alAct = S.alOn = ''; alScene(); }, ms); }
const GEAR = '<svg viewBox="-1 0 26 27" aria-hidden="true"><path d="M10.300 2.500h3.400l.5 2.700 1.900.8 2.300-1.500 2.400 2.400-1.500 2.300.8 1.900 2.700.5v3.400l-2.700.5-.8 1.900 1.500 2.300-2.400 2.400-2.300-1.500-1.900.8-.5 2.700h-3.400l-.5-2.700-1.900-.8-2.300 1.500-2.400-2.400 1.500-2.300-.8-1.900-2.700-.5v-3.400l2.700-.5.8-1.900-1.500-2.300 2.400-2.400 2.300 1.500 1.900-.8Z"/><circle cx="12" cy="13.200" r="3.300"/></svg>';
const alSeg = () => { const v = S.al, wait = v.book.filter(b => b.p < 0).length, t = S.alTab || 'room'; return `<div class="alh"><div class="seg al3" role="tablist">${[['room', '遊び場', 0], ['note', 'アルバム', wait], ['town', 'おでかけ', alFresh(v)]].map(([k, l, n]) => `<button role="tab" aria-selected="${t === k}" data-a="alTab" data-k="${k}">${l}${n ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div><button class="ib gear" data-a="alMore" aria-label="そのほか">${GEAR}</button></div>`; };
function viewAlien() {
  const v = S.al;
  if (!v) return `<header class="head"><h1>宇宙人</h1></header>${loading}`;
  if (!v.started) return `<header class="head"><h1>宇宙人</h1></header><section class="sec alst"><div class="alsc rm">${alBack('', '')}<div class="alwk stop"><span class="alc">${px(EGG.ok, 'al')}</span></div></div><h2>まいごのUFOがいます</h2><p>練習に来ると、宇宙人が大きくなります。</p><label class="chk"><input type="checkbox" id="al-pub" checked><span>自分の星を公開する<small>友達の星へ行けて、友達も来られます。宇宙人と、あなたの名前が見えます。あとで変えられます</small></span></label><p class="note">やらなくても、練習の申し込みには関係ありません。</p><p class="err" role="alert"></p><div class="stack"><button class="btn xl" data-a="alStart">はじめる</button><button class="lt" data-a="alHide">メニューに出さない</button></div></section>`;
  if (S.alTab === 'note') return `<div class="alfull ntf">${alSeg()}${alNote(v)}</div>`;
  if (S.alTab === 'town') return `${alSeg()}<section class="sec al1">${alTownHtml(v)}</section>`;
  return `<div class="alfull">${alSeg()}${alSign(v.name || v.names[v.k], v.sign)}<div class="${alCls()}" id="alsc">${alSceneHtml()}</div><div class="dock" id="dock">${alDock(v)}</div></div>`;
}
/** 遊び場の下の道具箱。宇宙人が見えたまま選べる。横に流れるものは置かない */
function alDock(v) {
  const egg = v.stage === 'egg', n = alFresh(v);
  if (S.alDock === 'deco') {
    const i = v.items.find(x => x.id === S.alSel && x.on), t = v.trees.find(x => x.id === S.alSel);
    if (t) return `<p class="dkn">${NUT[t.k]}の木</p><div class="dk3 t"><button class="ok" data-a="alDock" data-k="">できた</button><button data-a="alCut">この木を切る</button></div>`;
    return i ? `<p class="dkn">${ITEM[i.id][0]}</p><div class="dk3"><button class="ok" data-a="alDock" data-k="">できた</button><button data-a="alFront" data-n="1">前へ</button><button data-a="alFront" data-n="0">うしろへ</button><button data-a="alStow">しまう</button></div>` : '<p class="dkn">模様替え中です。指で動かせます。</p><div class="dk3 t"><button class="ok" data-a="alDock" data-k="">できた</button><button data-a="alRedo">置く物をえらぶ</button></div>';
  }
  const bt = (a, k, pic, l, c, off) => `<button data-a="${a}" data-k="${k}" ${off ? 'disabled' : ''}>${pic}<span>${l}</span>${c !== '' ? `<b class="${c ? '' : 'z'}">あと${c}</b>` : ''}</button>`;
  return `<div class="dk5">${bt('alRice', '', ricePic, 'ごはん', v.rice, egg)}${bt('alNuts', '', px(SMALL.kago, 'snk'), 'きのみ', nutSum())}${bt('alPlay', '', px(SMALL.play, 'snk'), 'ゲーム', '')}<button data-a="alLetters">${px(SMALL.note, 'snk')}<span>お手紙</span>${n ? `<b class="rd">${n}</b>` : ''}</button></div>`;
}
/** ほかの物と重なるときは、いちばん空いている所に置く */
function alSpot(i) {
  const v = S.al, on = v.items.filter(x => x.on && x !== i).concat(v.trees), far = (x, y) => Math.min(99, ...on.map(o => Math.hypot(o.x - x, (o.y - y) * 1.3))); if (far(i.x, i.y) >= 9) return;
  let b = null; for (const y of [68, 80, 92]) for (const x of [16, 34, 50, 66, 84]) { const d = far(x, y); if (!b || d > b[0]) b = [d, x, y]; } i.x = b[1]; i.y = b[2];
}
/** 置く物に、まとめて印を付ける。印のない物は、しまう */
const tyCell = i => `<button class="shp ${i.on ? 'on' : ''}" data-a="alPut" data-k="${i.id}" aria-pressed="${!!i.on}">${itemPic(i.id, i.c)}<b>${ITEM[i.id][0]}</b><small>${i.on ? '✓ 置く' : 'しまう'}</small></button>`;
function alPick_() {
  const l = S.al.items.filter(i => ITEM[i.id]), t = $('.sheet') ? $('.sheet').scrollTop : 0, n = l.filter(i => i.on).length;
  openSheet('模様替え', `<p class="sub">置く物を押して、印を付けてください。</p><div class="tyg"><button class="btn line" data-a="alPutAll" data-n="1" ${n === l.length ? 'disabled' : ''}>全部置く</button><button class="btn line" data-a="alPutAll" data-n="0" ${n ? '' : 'disabled'}>全部しまう</button></div><div class="shg w2">${l.map(tyCell).join('')}</div>`, { foot: '<button class="btn" data-a="alMoveOn">場所を決める</button>', up: 'alShop' }); $('.sheet').scrollTop = t;
}
const alDraw = () => { if (S.tab === 'alien') render(); };
/** 食べものが、手元から口まで飛んでいって、少しずつ小さくなる */
async function alFly(from, pic, pet, chew) {
  if (!pet || !from) return;
  const a = from.getBoundingClientRect(), b = pet.getBoundingClientRect(), el = document.createElement('div'); el.className = 'fly'; el.innerHTML = pic; document.body.append(el);
  const x0 = a.left + a.width / 2 - 32, y0 = a.top + 4, x1 = b.left + b.width / 2 - 32, y1 = b.top + b.height * .6 - 20, at = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
  const go = (f, o) => (el.animate ? el.animate(f, { fill: 'forwards', ...o }).finished.catch(() => {}) : Promise.resolve());
  await go([{ transform: at(x0, y0, 1) }, { transform: at((x0 + x1) / 2, Math.min(y0, y1) - 50, 1.25), offset: .55 }, { transform: at(x1, y1, 1.1) }], { duration: 650, easing: 'ease-in-out' });
  chew();
  await go([[1.1, 0], [.8, .3], [.5, .6], [.2, .9]].map(([s, o]) => ({ transform: at(x1, y1, s), offset: o, easing: 'steps(1,end)' })).concat({ transform: at(x1, y1, 0) }), { duration: 1500 });
  el.remove();
}
/** 食べる様子を見せながら送る。返事が遅いときは、食べ続ける */
async function alEat(from, pic, op, data) {
  if (S.alBusy) return; S.alBusy = true; const old = S.al;
  try {
    const [v] = await Promise.all([alDo(op, data), alFly(from, pic, $('#alsc .alc'), () => { S.alSay = 'もぐもぐ……'; alMove('chew', 0); })]);
    S.al = v; S.alAct = ''; const e = v.event, box = e.type === 'gift'; S.alSay = box ? (v.cup || v.itch ? alState(v) : '') || pickOne(['おやつだ! おいしい!', 'やったー! ありがとう!', 'しあわせ。']) : 'ごちそうさま!';
    alDraw(); let got = box ? [e.stars && `かけら${e.stars}こ`, e.rice && `ごはん${e.rice}こ`, ...(e.nuts || []).map(k => NUT[k])].filter(Boolean).join('、') : ''; if (got) got += 'をもらいました'; if (e.grew) alEvent({ type: e.grew, got }); else { alMove('hop', box ? 2800 : 1700); if (got) toast(got); }
  } catch (e) { S.alAct = ''; S.alSay = ''; S.al = old; alDraw(); toast(e.message); } finally { S.alBusy = false; document.querySelectorAll('.fly').forEach(x => x.remove()); }
}

/* ゲーム。3つとも、押すだけで遊べる */
let run = null;
const gamePic = (k, cls) => { return k === 'EGG' ? px(EGG.happy, cls) : k === 'CAKE' ? `<span class="${cls}">${CAKE}</span>` : px(SMALL[k], cls); };
const unit = () => '点';
function alGames() {
  const v = S.al;
  openSheet('ゲーム', `<p class="sub">${v.gameLeft ? `今日は、あと<b>かけら${v.gameLeft}こ</b>もらえます。` : '今日のかけらは、ぜんぶもらいました。遊ぶのは何回でもできます。'}</p><div class="gms">${Object.keys(GAME).map(k => `<button class="g_${k}" data-a="alGame" data-k="${k}" >${gamePic(GAME[k][1], 'gpc')}<span><b>${GAME[k][0]}</b><small>${v.bests[k] ? `最高 ${v.bests[k].toLocaleString()}${unit(k)}` : 'まだ遊んでいません'}</small></span></button>`).join('')}</div><button class="btn line" style="width:100%;margin-top:14px" data-a="alRank">みんなの記録</button>`);
}
/** ゲームの遊び方。はじめての時は先に出し、あとは「遊び方」で見られる */
const HOWG = 'ccb.howg';
function alGuide(k) {
  const G = GAME[k]; mem.set(HOWG, [...new Set((mem.get(HOWG) || '').split(',').filter(Boolean).concat(k))].join(','));
  openSheet(`${G[0]}の遊び方`, `<ul class="gdl">${G[2].map(([p, t, c]) => `<li class="${c}">${gamePic(p, 'gpc')}<span>${t}</span></li>`).join('')}</ul><div class="stack"><button class="btn xl" data-a="alPlayNow" data-k="${k}">遊ぶ</button></div>`);
}
/** ふわふわ飛行の速さ。かんたん=ずっと同じ速さで、記録は残らない。このスマホに覚える */
const EASY = 'ccb.easy', easyL = () => { const x = mem.get(EASY) || ''; return x === '1' ? ['fly'] : x.split(',').filter(Boolean); }, easyOn = k => easyL().includes(k), hasEasy = k => k === 'fly';
const easySet = (k, on) => { const l = easyL().filter(x => x !== k).concat(on ? k : []); mem.set(EASY, l.length ? l.join(',') : null); };
function alRun(kind) {
  const v = S.al, G = GAME[kind], best = v.bests[kind], ez = hasEasy(kind) && easyOn(kind);
  const seg = hasEasy(kind) ? `<div class="gsg" role="group" aria-label="速さ">${[['0', 'ふつう'], ['1', 'かんたん']].map(([k, n]) => { const on = ez === (k === '1'); return `<button class="${on ? 'on' : ''}" data-a="alMode" data-k="${kind}:${k}" aria-pressed="${on}">${on ? '✓ ' : ''}${n}</button>`; }).join('')}</div>` : '';
  const lead = [ez ? 'ずっと同じ速さ。記録は残りません' : hasEasy(kind) ? 'だんだん速くなります' : '', best && !ez ? `最高 ${best}${unit(kind)}` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('');
  openSheet(G[0], `<div class="gmr"><button class="gbk" data-a="alGuide" data-k="${kind}">遊び方</button>${seg}</div><div class="rnw rk_${kind}"><canvas id="rnf" class="rnf ${kind === 'merge' ? 'tl' : 'sq'}" aria-label="${G[0]}の画面"></canvas>${ez ? '<b class="ezt">かんたん</b>' : ''}<div class="rns" id="rns" aria-live="polite"><b>画面を押すと、はじまります</b>${lead}</div></div>`, { up: 'alPlay', cls: 'gsh' });
  const cv = $('#rnf'), w = cv.clientWidth, h = cv.clientHeight, q = Math.min(3, devicePixelRatio || 1); cv.width = w * q; cv.height = h * q; const x = cv.getContext('2d'); x.scale(q, q); x.imageSmoothingEnabled = false;
  const egg = {}; ['ok', 'happy', 'ouch'].forEach(m => { egg[m] = pxCanvas(EGG[m]); }); const pet = {}; ['ok', 'happy', 'ouch'].forEach(m => { pet[m] = v.stage === 'egg' ? egg[m] : pxCanvas(alStr(v.k, m, v.color)); });
  const sm = {}; Object.keys(SMALL).forEach(k => { sm[k] = pxCanvas(SMALL[k]); });
  run = { kind, easy: ez, cv, x, w, h, u: w / 200, egg, pet, sm, on: false, over: false, wait: 0, stars: Array.from({ length: 34 }, () => [Math.random(), Math.random(), Math.random()]) };
  PLAY[kind].reset(run); PLAY[kind].draw(run);
}
/** 絵を置く。x,y=まん中の下。k=1マスの大きさ */
const spr = (g, c, x, y, k, rot) => { const W = c.width * k, H = c.height * k; if (rot) { g.x.save(); g.x.translate(x, y - H / 2); g.x.rotate(rot); g.x.drawImage(c, -W / 2, -H / 2, W, H); g.x.restore(); } else g.x.drawImage(c, Math.round(x - W / 2), Math.round(y - H), W, H); };
const box = (g, x, y, w, h, f) => { g.x.fillStyle = f; g.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function score(g, n, col = '#4B3E39') { g.x.fillStyle = col; g.x.font = '700 28px "Barlow Semi Condensed",sans-serif'; g.x.textAlign = 'right'; g.x.fillText(String(n), g.w - 12, 32); g.x.textAlign = 'left'; }
const PLAY = {
  /* くっつき惑星。惑星は11種類で、いちばん大きいものは消えない。箱は画面の幅いっぱい(絵のマス目で228)。同じ物がふれると、1つ大きくなる */
  merge: {
    R: [8, 11, 14, 17, 21, 26, 31, 36, 43, 50, 58], L: 8, RT: 220, B: 293, TOP: 88,
    pick() { return Math.floor(Math.random() * 5); },
    reset(g) { Object.assign(g, { t: 0, pt: 0, list: [], fx: [], met: [], ax: 114, cur: this.pick(), nxt: this.pick(), cool: 0, late: 0, z: g.w / 228 }); }, score: g => g.pt,
    aim(g, cx) { const b = g.cv.getBoundingClientRect(), r = this.R[g.cur]; g.ax = Math.max(this.L + r, Math.min(this.RT - r, (cx - b.left) / b.width * 228)); },
    draw(g) {
      const { w, h, z } = g, img = (c, x, y) => g.x.drawImage(c, Math.round((x - c.width / 2) * z), Math.round((y - c.height / 2) * z), c.width * z, c.height * z), R = (x, y, a, b, f) => box(g, x * z, y * z, a * z, b * z, f);
      ['#2f3a6b', '#3a4780', '#4a5896', '#5f6eab'].forEach((c, i) => box(g, 0, i * h / 4, w, h / 4 + 1, c)); g.stars.forEach(([a, b, c]) => box(g, a * w, b * h, c > .7 ? 3 : 2, c > .7 ? 3 : 2, c > .5 ? '#fff0b0' : '#cfd3f3'));
      R(6, 76, 216, 218, 'rgba(255,255,255,.14)'); R(4, 72, 4, 224, '#fff3cf'); R(220, 72, 4, 224, '#fff3cf'); R(4, 293, 220, 4, '#fff3cf'); for (let x = 12; x < 216; x += 8) R(x, this.TOP - 1, 4, 1.5, g.late > .3 ? '#ff5a4d' : '#f28b86');
      if (g.on && g.cool <= 0) { for (let y = 78; y < 290; y += 9) R(g.ax - .5, y, 1, 4, 'rgba(255,255,255,.35)'); img(g.sm['p' + g.cur], g.ax, 60); } img(g.egg[g.over ? 'ouch' : g.cool > 0 ? 'happy' : 'ok'], g.ax, 30);
      g.list.forEach(o => img(g.sm['p' + o.k], o.x, o.y)); g.fx.forEach(f => { const d = (1 - f.t / .5) * f.r * 1.5; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(f.x + Math.cos(a) * d - 1.5, f.y + Math.sin(a) * d - 1.5, 3, 3, i % 2 ? '#fff0b0' : '#ffffff'); } g.x.fillStyle = '#fff'; g.x.font = `700 ${Math.round(15 * z)}px "Barlow Semi Condensed",sans-serif`; g.x.textAlign = 'center'; g.x.fillText('+' + f.n, f.x * z, (f.y - d * .5) * z); g.x.textAlign = 'left'; });
      g.met.forEach(m => { if (m.t > 1) return; const a = (1 - m.t) * 260; for (let i = 0; i < 7; i++) R(m.x - a + i * 5, m.y + a * .62 - i * 3, i ? 4 - i * .4 : 6, i ? 4 - i * .4 : 6, i % 2 ? '#fff0b0' : '#ffe38a'); });
      score(g, g.pt, '#fff'); g.x.fillStyle = '#fff'; g.x.font = `700 ${Math.round(12 * z)}px sans-serif`; g.x.fillText('つぎ', 8 * z, 16 * z); img(g.sm['p' + g.nxt], 24, 40);
    },
    drop(g) { if (!g.on || g.cool > 0) return; g.list.push({ k: g.cur, x: g.ax, y: 60, ox: g.ax, oy: 60, vx: 0, vy: 40, age: 0 }); g.cur = g.nxt; g.nxt = this.pick(); g.cool = .55; },
    press() {},
    step(g, dt) {
      g.cool -= dt; const R = this.R, l = g.list, n = 4, h = dt / n; g.fx.forEach(f => { f.t -= dt; }); g.fx = g.fx.filter(f => f.t > 0); g.met.forEach(m => { m.t -= dt * 1.1; }); g.met = g.met.filter(m => m.t > 0);
      if (h > 0) for (let s = 0; s < n; s++) {
        l.forEach(o => { o.age += h; o.vy += 620 * h; o.ox = o.x; o.oy = o.y; o.x += o.vx * h; o.y += o.vy * h; });
        for (let q = 0; q < 5; q++) {
          for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
            const a = l[i], b = l[j], r = R[a.k] + R[b.k], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= r * r) continue; const d = Math.sqrt(d2) || .01, ma = R[a.k] ** 2, mb = R[b.k] ** 2, p = (r - d) / d, wa = mb / (ma + mb), wb = ma / (ma + mb);
            if (a.k === b.k && a.k < 10) { a.hit = b.hit = true; a.with = b; b.with = a; }
            a.x -= dx * p * wa; a.y -= dy * p * wa; b.x += dx * p * wb; b.y += dy * p * wb;
          }
          l.forEach(o => { const r = R[o.k]; o.x = Math.max(this.L + r, Math.min(this.RT - r, o.x)); if (o.y > this.B - r) o.y = this.B - r; });
        }
        l.forEach(o => { const c = 420; o.vx = Math.max(-c, Math.min(c, (o.x - o.ox) / h)) * (1 - 2.2 * h); o.vy = Math.max(-c, Math.min(c, (o.y - o.oy) / h)) * (1 - .6 * h); if (Math.abs(o.vx) < 3) o.vx = 0; });
        for (const a of [...l]) { const b = a.with; a.with = null; if (!b || a.gone || b.gone || a.k !== b.k) continue; a.gone = b.gone = true; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, k = a.k + 1, pt = k > 9 ? 100 : k * (k + 1); g.pt += pt; g.fx.push({ x, y, r: R[k], t: .5, n: pt }); if (k > 9) g.met = Array.from({ length: 10 }, (_, i) => ({ x: 70 + Math.random() * 230, y: Math.random() * 110 - 20, t: 1 + i * .13 })); l.push({ k, x, y, ox: x, oy: y, vx: 0, vy: -30, age: .5 }); }
        for (let i = l.length - 1; i >= 0; i--) if (l[i].gone) l.splice(i, 1);
      }
      g.late = l.some(o => o.age > 1.2 && o.y - R[o.k] < this.TOP) ? g.late + dt : 0; return g.late > 1.6;
    },
  },
  /* ふわふわ飛行 */
  fly: {
    reset(g) { Object.assign(g, { t: 0, dist: 0, pt: 0, y: g.h * .45, vy: 0, hold: false, list: [], next: 230, got: [] }); }, score: g => Math.floor(g.dist) + g.pt,
    draw(g) {
      const { w, h, u } = g;['#2f3a6b', '#3a4780', '#4a5896', '#5f6eab'].forEach((c, i) => box(g, 0, i * h / 4, w, h / 4 + 1, c)); g.stars.forEach(([a, b, c]) => { const z = c > .7 ? 3 : 2; box(g, ((a * w - g.dist * 6 * (.3 + c)) % w + w) % w, b * h, z, z, c > .5 ? '#fff0b0' : '#cfd3f3'); });
      g.list.forEach(o => spr(g, g.sm[o.k], o.x, o.y + o.r * (o.k === 'kami' ? .8 : 1), o.z * u, o.k === 'shut' ? Math.PI / 2 : 0)); g.got.forEach(p => { g.x.fillStyle = '#fff0b0'; g.x.font = '700 22px "Barlow Semi Condensed",sans-serif'; g.x.fillText('+10', p.x, p.y); });
      spr(g, g.egg[g.over ? 'ouch' : g.hold ? 'happy' : 'ok'], 48 * u, g.y + 26 * u, .9 * u, g.over ? .2 : Math.max(-.2, Math.min(.2, g.vy / 1400))); if (g.hold && g.on) [0, 1, 2].forEach(i => box(g, 48 * u - 14 * u - i * 5, g.y + 24 * u + i * 7, 5, 5, '#ffe38a')); score(g, this.score(g), '#fff');
    },
    press(g) { g.hold = true; },
    step(g, dt) {
      const sp = (g.easy ? 120 : Math.min(320, 112 + g.dist * .5)) * g.u, u = g.u; g.dist += sp / u * dt / 22; g.vy += (g.hold ? -780 : 620) * u * dt; g.vy = Math.max(-240 * u, Math.min(260 * u, g.vy)); g.y += g.vy * dt; if (g.y < 24 * u) { g.y = 24 * u; g.vy = 0; } if (g.y > g.h - 22 * u) { g.y = g.h - 22 * u; g.vy = 0; }
      g.next -= sp * dt;
      if (g.next <= 0) { const y = 30 * u + Math.random() * (g.h - 60 * u), r = Math.random(); if (r < .4) { for (let i = 0; i < 4; i++) g.list.push({ k: 'star', x: g.w + 20 + i * 24 * u, y: y + Math.sin(i) * 10 * u, r: 9 * u, z: 1.3 }); g.next = 125 * u; } else if (r < .78) { g.list.push({ k: 'kami', x: g.w + 50, y, r: 16 * u, z: 1 }); g.next = (95 + Math.random() * 45) * u; } else { g.list.push({ k: 'shut', x: g.w + 30, y, r: 10 * u, z: 1.1, v: 70 * u, a: (Math.random() - .5) * 40 * u }); g.next = (80 + Math.random() * 50) * u; } }
      g.got.forEach(p => { p.y -= 40 * dt; p.t -= dt; }); g.got = g.got.filter(p => p.t > 0); let hit = false;
      g.list.forEach(o => { o.x -= (sp + (o.v || 0)) * dt; o.y += (o.a || 0) * dt; const dx = Math.abs(o.x - 48 * u), dy = Math.abs(o.y - g.y); if (o.k === 'star') { if (dx < 28 * u && dy < 24 * u) { o.gone = true; g.pt += 10; g.got.push({ x: o.x, y: o.y, t: .6 }); } } else if (dx < (o.k === 'kami' ? 38 : 25) * u && dy < (o.k === 'kami' ? 21 : 17) * u) hit = true; });
      g.list = g.list.filter(o => !o.gone && o.x > -80); return hit;
    },
  },
};
function runGo() { const g = run; PLAY[g.kind].reset(g); g.on = true; g.over = false; g.at = performance.now(); $('#rns').innerHTML = ''; $('#rns').classList.remove('st'); document.querySelectorAll('.shs').forEach(x => x.remove()); requestAnimationFrame(runStep); }
function runStep(now) {
  const g = run; if (!g || !g.on) return; if (!g.cv.isConnected) { run = null; return; }
  const dt = Math.max(0, Math.min(.04, (now - g.at) / 1000)); g.at = now; g.t += dt; const end = PLAY[g.kind].step(g, dt); if (end) { g.on = false; g.over = true; } PLAY[g.kind].draw(g); if (end) return runEnd(); requestAnimationFrame(runStep);
}
function runPress(e) { const g = run; if (!g) return; if (!g.on) { if (performance.now() > g.wait) { runGo(); g.fresh = true; } return; } g.fresh = false; if (g.kind === 'merge') { g.drag = true; if (e && e.target.id === 'rnf') PLAY.merge.aim(g, e.clientX); } else PLAY[g.kind].press(g); }
const runUp = ok => { const g = run; if (!g) return; g.hold = false; if (g.kind === 'merge' && g.drag && ok) PLAY.merge.drop(g); g.drag = false; };
/** 流れ星がn個流れて、「+n」と出る。x,y=着く場所(%) */
function shoot(box, n, x, y, sub) {
  const d = document.createElement('div'), m = Math.min(8, n); d.className = 'shs'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `${Array.from({ length: m }, (_, i) => `<span class="sht" style="left:${x}%;top:${y}%;animation-delay:${(i * .17).toFixed(2)}s">${starPic}</span>`).join('')}<b class="shn num" style="left:${x}%;top:${y}%;animation-delay:${(m * .17 + .45).toFixed(2)}s">+${n}${sub ? `<small>${sub}</small>` : ''}</b>`; box.append(d);
}
async function runEnd() {
  const g = run, k = g.kind, sc = PLAY[k].score(g), v = S.al, old = v.bests[k], top = !g.easy && sc > old, m = $('#rns'); g.wait = performance.now() + 900;
  const up = k === 'fly' && g.y > g.h / 2; m.classList.toggle('up', up); // 文字は、顔から離れた所に出す
  m.innerHTML = `<span><b class="big2">${sc}</b>${unit(k)}${g.easy ? '' : top ? ' 最高記録です!' : ` 最高 ${old}${unit(k)}`}</span><b class="ag">画面を押すと、もう一回</b>`;
  if (!top && !(v.gameLeft > 0 && sc >= (k === 'merge' ? 300 : 150))) return;
  try { const n = await alDo('game', { game: k, score: sc, easy: g.easy }), e = n.event, got = e.points + e.bonus; S.al = n; alDraw(); if (m.isConnected && got && !g.on) { shoot(m.parentNode, got, k === 'merge' ? 50 : 66, up ? 50 : 34, e.bonus ? `最高記録のおまけ +${e.bonus}` : ''); m.insertAdjacentHTML('beforeend', `<i class="vh">かけらを${got}こもらいました</i>`); } } catch (e) { toast(e.message); }
}
document.addEventListener('pointerdown', e => { if (e.target.closest('#rnf')) { e.preventDefault(); runPress(e); } });
document.addEventListener('pointermove', e => { if (run && run.drag && run.on && run.kind === 'merge') PLAY.merge.aim(run, e.clientX); });
document.addEventListener('pointerup', () => runUp(true)); document.addEventListener('pointercancel', () => runUp(false));
document.addEventListener('keydown', e => { if (!$('#rnf') || (e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'Enter') || (e.target.closest && e.target.closest('header,.gbk'))) return; e.preventDefault(); if (!e.repeat) runPress(); });
document.addEventListener('keyup', () => runUp(true));

/* ケーキそろえ。かおりさんが作ったゲーム(cake.html)を、画面いっぱいに重ねて開く。点数だけを受け取る */
let cakeF = null;
function cakeOpen() {
  const d = document.createElement('div'), f = document.createElement('iframe'), html = window.CCB_CAKE; d.className = 'ckl'; f.title = 'ケーキそろえ'; if (html) f.srcdoc = html; else f.src = `cake.html?v=${VERSION}`; d.append(f); document.body.append(d); cakeF = { d, f }; f.focus();
}
function cakeClose() { if (!cakeF) return; cakeF.d.remove(); cakeF = null; if (S.tab === 'alien' && !S.alBusy) alGames(); }
addEventListener('message', async e => {
  if (!cakeF || e.source !== cakeF.f.contentWindow || !e.data || !e.data.cake) return; const m = e.data, v = S.al, back = x => { if (cakeF && cakeF.f.contentWindow === e.source) e.source.postMessage(x, '*'); };
  if (m.type === 'ready') return back({ best: v.bests.cake }); if (m.type === 'exit') return cakeClose();
  if (m.type !== 'score' || !(m.score > v.bests.cake || (m.holes >= 5 && v.gameLeft > 0))) return;
  try { const n = await alDo('game', { game: 'cake', score: m.score, holes: m.holes }), g = n.event; S.al = n; const got = g.points + g.bonus; if (S.tab === 'alien') render(); if (got) { back({ got, bonus: g.bonus }); if (!cakeF) { toast(`かけらを${got}こもらいました`); } } if (!cakeF && $('.gms')) alGames(); } catch (x) { if (!cakeF) toast(x.message); }
});

/* 交換所。おもちゃ・景色・からだの色 */
/** かけらと交換する前の確認 */
function alPay(name, pic, cost, fn) {
  const have = S.al.points; if (S.al.band) return toast('絆創膏をはがすまで、交換はお休みです'); if (have < cost) return toast(`かけらが、あと${cost - have}こ必要です`);
  ask(`${name}と交換しますか?`, `${pic}<p class="note">かけらを${cost}こ使います。今は${have}こあります。</p>`, '交換する', '', fn, { to: 'alShop' });
}
const alTone = k => (S.alC = S.alC || {})[k] || 0;
const alDot = (k, own) => `<button class="cdt" data-a="alTone" data-k="${k}" aria-label="${ITEM[k][0]}の色を変える" style="background:${itemTone(k, TONES[alTone(k)])}"></button>`;
function alShop() {
  const v = S.al, cat = S.alCat || 'toy', own = {}; v.items.forEach(i => { own[i.id] = i; }); const cost = n => `<i class="${v.points < n ? 'lack' : ''}">${starPic}${n}</i>`;
  const cell = (a, k, pic, name, st, cls) => `<button class="shp ${cls || ''}" data-a="${a}" data-k="${k}">${pic}<b>${name}</b>${st}</button>`, sm = t => `<small>${t}</small>`;
  let body = '';
  if (cat === 'toy') {
    const sea = k => !!ITEM[k][3], l = Object.keys(v.toys).filter(k => ITEM[k] && !own[k]).sort((a, b) => sea(b) - sea(a) || v.toys[a] - v.toys[b]), mine = v.items.filter(i => ITEM[i.id]);
    body = `${l.length ? `<div class="shg w2">${l.map(k => `<div class="shc2">${cell('alItem', k, itemPic(k, TONES[alTone(k)]), ITEM[k][0], cost(v.toys[k]))}${sea(k) ? '<em>季節</em>' : ''}${alDot(k)}</div>`).join('')}</div>` : '<p class="sub">今の季節の物は、ぜんぶ持っています。</p>'}${mine.length ? `<h3 class="h">持っているおもちゃ</h3><div class="shg w2">${mine.map(i => cell('alItem', i.id, itemPic(i.id, i.c), ITEM[i.id][0], sm(i.on ? '出している' : 'しまっている'), i.on ? 'on' : '')).join('')}</div>` : ''}`;
  } else if (cat === 'bg') {
    const g = (t, L, pr, now) => `<div class="shg w2">${[cell('alBg', `${t}:`, `<span class="bgp">${t === 'wall' ? alBack('', v.floor) : alBack(v.wall, '')}</span>`, t === 'wall' ? '時間で変わる' : '季節で変わる', sm(now ? '選べます' : '使っています'), now ? '' : 'on')].concat(Object.keys(L).filter(k => pr[k]).sort((a, b) => pr[a] - pr[b]).map(k => cell('alBg', `${t}:${k}`, `<span class="bgp">${t === 'wall' ? alBack(k, v.floor) : alBack(v.wall, k)}</span>`, L[k][0], now === k ? sm('使っています') : v.bgs.includes(k) ? sm('選べます') : cost(pr[k]), now === k ? 'on' : ''))).join('')}</div>`;
    body = `<h3 class="h" style="margin-top:0">うしろの景色</h3>${g('wall', SKY, v.walls, v.wall)}<h3 class="h">地面</h3>${g('floor', GND, v.floors, v.floor)}`;
  } else if (cat === 'sign') {
    const nm = v.name || v.names[v.k]; body = `<p class="sub">「${esc(nm)}の星」のかざりです。遊びに来た人にも見えます。</p><div class="sgl">${Object.keys(SIGN).map(k => { const id = k === 'stars' ? '' : k, on = v.sign === id, own = !id || v.bgs.includes('sign:' + k); return `<button class="${on ? 'on' : ''}" data-a="alSignSet" data-k="${id}">${alSign(nm, k)}<span><b>${SIGN[k][0]}</b>${on ? sm('使っています') : own ? sm('選べます') : cost(v.signs[k])}</span></button>`; }).join('')}</div>`;
  } else body = v.stage === 'egg' ? '<p class="sub">UFOから出てきたら、色を変えられます。</p>' : `<div class="shg">${cell('alColor', '', `<span class="shc">${alPic(v.k)}</span>`, 'もとの色', sm(v.color === '' ? '今の色' : '無料'), v.color === '' ? 'on' : '')}${HUE.map(([, n], i) => cell('alColor', i, `<span class="shc">${alPic(v.k, 'ok', i)}</span>`, n, v.color === String(i) ? sm('今の色') : cost(v.colorCost), v.color === String(i) ? 'on' : '')).join('')}</div>`;
  openSheet('交換', `<button class="mvb" data-a="alRedo"><span><b>模様替え</b><small>置く物をまとめて選ぶ・動かす</small></span>${icon('right')}</button><div class="shh"><div class="seg sh3" role="tablist">${[['toy', 'おもちゃ'], ['bg', '景色'], ['sign', 'かざり'], ['color', '色']].map(([k, n]) => `<button role="tab" aria-selected="${cat === k}" data-a="alCat" data-k="${k}">${n}</button>`).join('')}</div></div>${v.band ? '<p class="note">絆創膏をはがすまで、交換はお休みです。次に練習に来ると、はがせます。</p>' : ''}${body}`, { h: `交換 <span class="stc in" aria-label="今のかけら ${v.points}">${starPic}<b class="num">${v.points}</b></span>` });
}
/** 自分の遊び場に置いて見て、色を選ぶ */
function alTry(k) {
  const v = S.al, cost = v.toys[k], c = TONES[alTone(k)], less = cost - v.points; S.alTryK = k;
  openSheet(ITEM[k][0], `<div class="alsc rm">${alBack(v.wall, v.floor)}${alItems(v.items.filter(i => i.on).concat({ id: k, on: 1, x: 27, y: 80, c }), false)}<div class="alwk stop" style="left:70%"><span class="alc">${alPic(v.k, 'happy', v.color)}</span></div></div>
    <div class="cds" role="group" aria-label="色">${TONES.map((t, i) => `<button class="cdt" data-a="alTone2" data-n="${i}" aria-pressed="${i === alTone(k)}" aria-label="色${i + 1}" style="background:${itemTone(k, t)}"></button>`).join('')}</div><p class="ctr">かけらを<b>${cost}</b>こ使います<br>今は<b>${v.points}</b>こあります</p><p class="err" role="alert"></p>
    <div class="stack">${v.band ? '<p class="note">絆創膏をはがすまで、交換はお休みです。</p>' : less > 0 ? `<p class="note">かけらが、あと${less}こ必要です。</p>` : '<button class="btn" data-a="alBuy">この色と交換する</button>'}<button class="btn line" data-a="alShop">一覧にもどる</button></div>`, { up: 'alShop' });
}

/* おでかけ */
/** 遊びに行くには、自分の星も公開する */
const alPublic = go => ask('自分の星を公開しますか?', '<p class="note">公開すると、友達の星へ遊びに行けます。メンバーも、あなたの星に来られます。</p><p>見えるのは、遊び場、宇宙人、絆創膏、草、ゲームの記録と、あなたの名前です。かけらの数、お手紙、写真は見えません。</p>', '公開して、遊びに行く', '', async () => { S.al = await alDo('open', { on: true }); render(); await go(); });
async function alTown() { try { S.alList = await alCall('alien.list', {}); } catch (e) { S.alList = S.alList || { favs: [], rank: {}, blocked: [], count: 0 }; toast(e.message); } if (S.tab === 'alien' && S.alTab === 'town') render(); }
const favTile = (x, edit) => `<button class="${edit && x.off ? 'off' : ''}" data-a="${edit ? 'alFavOff' : 'alGo'}" data-id="${x.id}" ${edit ? `aria-pressed="${!x.off}"` : ''}>${edit ? px(SMALL[x.off ? 'flag0' : 'flag1'], 'flg') : ''}${alPic(x.k, 'ok', x.color)}<b>${esc(x.name)}</b><small>${esc(x.owner)}さん</small>${x.done && !edit ? '<i>ごはんずみ</i>' : ''}</button>`;
/** 便せん1枚。top=宛名、by=差出人。pic=右下の宇宙人 */
const paper = (cls, top, text, more, by, at, pic, foot = '') => `<div class="ltr ${cls}"><p>${esc(top)}へ</p><h3>${text}</h3>${more}<div class="frm">${pic}<div><p>${esc(by)}より</p>${at ? `<p class="at">${dt(at)}</p>` : ''}</div></div>${foot}</div>`;
/** 自分が送った言葉。来たお手紙(大きい便せん)と見分けられるように、小さい緑のメモにする */
const myMemo = (label, text, at, k, c) => `<div class="mym">${k ? alPic(k, 'ok', c) : myPic()}<span><small>${label}</small>${at ? `<small>${md(at)}</small>` : ''}<b>${text}</b></span></div>`;
const myPic = () => alPic(S.al.k, 'happy', S.al.color), san = n => `${n}さん`;
/** お手紙1通と、自分の返事。返事は、相手の星へ行かずに、ここで言葉を選ぶ */
function letterHtml(n) {
  const p = n.practice, open = p && p.state === 'open', st = p && { cancelled: '中止になりました', finished: '終わりました', gone: 'この練習は、なくなりました' }[p.state], me = S.me.name;
  const line = !p ? '' : `${p.date ? `<p>${mdw(p.date)} ${p.start}〜${p.end}</p><p>${esc(p.place)}</p>` : ''}<p>${st || (p.mine ? 'あなたも参加します' : p.wait ? 'キャンセル待ちをしています' : p.left ? `あと${p.left}人入れます` : '今は満員です')}</p>`;
  const nut = n.nut && NUT[n.nut], pic = n.k ? alPic(n.k, 'ok', n.color) : '', face = n.visit ? `<button class="gst_" data-a="alVisit" data-id="${n.id}" aria-label="${esc(n.name)}さんの星へ行く">${pic}<small>星へ行く</small></button>` : pic;
  const foot = `${open ? `<button class="btn" data-a="alSee" data-id="${p.id}">この練習を見る</button>` : ''}${n.can && S.alRe !== n.id ? `<button class="btn line" data-a="alReply" data-id="${n.id}">お返事をする</button>` : ''}`;
  const words = n.can && S.alRe === n.id ? `<div class="rpw"><p>お返事の言葉を選んでください</p><p class="err" role="alert"></p><div class="say2">${S.al.reply[n.type].map((t, r) => `<button class="btn line ${wide(t)}" data-a="alAnswer" data-id="${n.id}" data-n="${r}">${esc(t)}</button>`).join('')}</div></div>` : '';
    return `<li>${n.fresh ? '<em class="ltf">新しいお手紙</em>' : ''}${paper('c0', n.trip ? me : san(me), `${esc(n.text)}${nut ? nutPic(n.nut, 'ltn') : ''}`, `${nut ? `<p>${nut}を1こもらいました</p>` : ''}${line}`, n.name, n.at, face, foot ? `<div class="lbt">${foot}</div>` : '')}${words}${n.mine ? myMemo('わたしのお返事', esc(n.mine), n.mineAt, n.mk, n.mc) : n.re && n.q ? myMemo('送った言葉', esc(n.q), '', n.mk, n.mc) : ''}</li>`;
}
const wide = t => (t.split(/[、。]/).some(x => x.length > 7) ? 'wd' : '');
/** 大会の招待状。返事をするまで、いちばん上に残る。急がなくていい */
const cupHtml = () => { const v = S.al; return paper('c0', S.me.name, '宇宙大会の招待状が来た! 行ってもいい?', '<p>宇宙バドミントン大会です</p>', v.name || v.names[v.k], '', alPic(v.k, 'happy', v.color), '<div class="lbt"><button class="btn" data-a="alCupGo">行っておいで!</button><button class="btn line" data-a="alCupStay">もう少し一緒にいて</button></div>'); };
function alLetterSheet(keep) {
  const l = S.al.notes, t = keep && $('.sheet') ? $('.sheet').scrollTop : 0;
  openSheet('お手紙', l.length || S.al.cup ? `<ul class="lts">${S.al.cup ? `<li>${cupHtml()}</li>` : ''}${l.map(n => letterHtml(n)).join('')}</ul>` : '<p class="sub">まだ、お手紙はありません。遊びに来た人が残してくれます。</p>'); $('.sheet').scrollTop = t;
}
function alTownHtml(v) {
  const l = S.alList; if (!l) return loading; const f = l.favs, n = alFresh(v);
  return `<div class="gob">${v.open ? '' : '<p class="sub">自分の星も公開すると、遊びに行けます。</p>'}${l.count ? '<button class="btn xl" data-a="alGo">遊びに行く</button>' : '<p class="sub">まだ、星を公開している人がいません。</p>'}<p class="err" role="alert"></p>
    <h3 class="h">お気に入り</h3>${f.length ? `<div class="twn four">${f.slice(0, 4).map(x => favTile(x)).join('')}</div>${f.length > 4 ? `<button class="alb" data-a="alFavs">全部見る(${f.length}人)</button>` : '<button class="alb" data-a="alFavs">一覧を開く</button>'}` : '<p class="sub">行った先で右上の旗を押すと、ここに出ます。</p>'}</div>
    <button class="mlr" data-a="alLetters">${px(SMALL.note, 'snk')}<b>お手紙</b>${n ? `<i class="num">${n}</i>` : ''}${icon('right')}</button>
    ${v.guests.length ? `<h3 class="h">ごはんをくれた人</h3><ul class="gst">${v.guests.slice(0, 5).map(g => `<li><b>${esc(g.name)}さん</b><span>${dt(g.at)}</span></li>`).join('')}</ul>` : ''}`;
}
/** お気に入りの一覧。友達の星から開いたときは、×でその星に戻る */
function alFavSheet(edit) {
  const f = (S.alList || { favs: [] }).favs, up = edit ? 'alFavs' : S.favRoom ? 'alBackRoom' : '';
  openSheet('お気に入り', `<p class="sub">${edit ? '旗を押すと、お気に入りから外れます。もう一度押すと戻ります。' : f.length ? 'よく行く人から順に並びます。' : '友達の星の右上の旗を押すと、ここに出ます。'}</p><p class="err" role="alert"></p><div class="twn four fvs">${f.map(x => favTile(x, edit)).join('')}</div>${edit ? '<div class="stack"><button class="btn" data-a="alFavs">おわる</button></div>' : S.favRoom ? '<div class="stack"><button class="btn line" data-a="alBackRoom">今の星にもどる</button></div>' : ''}`, { up, ...(f.length && !edit ? { h: `<span class="gh"><span>お気に入り</span>${dots('alFavMore')}</span>` } : {}) });
}
const dots = a => `<button class="dts" data-a="${a}" aria-label="そのほか"><svg viewBox="0 0 24 6" width="24" height="6"><circle cx="3" cy="3" r="2.600"/><circle cx="12" cy="3" r="2.600"/><circle cx="21" cy="3" r="2.600"/></svg></button>`;
/** 友達の宇宙人の足を止める・また歩かせる。動いている途中の絵は、遅れの値を変えると飛ぶので、止める印だけ変える */
const alHold = on => { alWalk(on, S.alRoom); const e = $('.alsc.rm .lft'); if (e) e.style.animationPlayState = on ? 'paused' : 'running'; };
/** 友達の宇宙人の動き。画面は作り直さず、その子だけ変える */
function alRoomAct() {
  const r = S.alRoom, pp = $('.alsc.rm .lft'); if (pp && S.alAct2 === 'sway') { const o = pp.querySelector('.pop'); if (o) o.remove(); pp.insertAdjacentHTML('beforeend', `<span class="pop">${notePop}</span>`); }
  const set = a => { const c = $('.alsc.rm .lft .alc'); if (c) { c.className = `alc ${a}`; c.innerHTML = alPic(r.k, a ? 'happy' : r.band ? 'sad' : 'ok', r.color); alHold(!!a || isEgg(r.k)); } };
  set(S.alAct2); clearTimeout(S.alT2); S.alT2 = setTimeout(() => { S.alAct2 = ''; set(''); }, 1800);
}
function alRoomSheet() {
  const r = S.alRoom, me = S.al, act = S.alAct2 || '', egg = isEgg(r.k), bt = (a, pic, l, off, x = '', c = '') => `<button data-a="${a}" ${off ? 'disabled' : ''} ${x}>${pic}<span>${l}</span>${c}</button>`; S.alSel = '';
  openSheet(`${r.name}の星`, `<div class="rmw">${alSign(r.name, r.sign)}<div class="alsc rm">${alBack(r.wall, r.floor)}${egg ? '' : `<span class="hts">${hearts(r.energy)}</span>`}<button class="fvb" data-a="alFav" aria-pressed="${r.fav}">${px(SMALL[r.fav ? 'flag1' : 'flag0'], 'flg')}${r.fav ? '登録ずみ' : '登録する'}</button>${r.trees.map(t => treeHtml(t)).join('')}${alItems(r.items)}${grsHtml(r.grass, 'alWeed2', 92)}${r.drops.map((x, i) => `<button class="pks" data-a="alPick" data-id="${x.id}" style="left:${SPOT[i % 12][0]}%;top:${SPOT[i % 12][1]}%" aria-label="拾う">${poopPic(x.v)}</button>`).join('')}<div class="alwk lft" style="${alWalk(!!act || egg, r)}"><button class="alc ${act}" data-a="alPat2" aria-label="${esc(r.name)}をなでる">${alPic(r.k, act ? 'happy' : r.band ? 'sad' : 'ok', r.color)}</button></div>${me.stage === 'egg' ? '' : `<span class="alme">${alPic(me.k, 'happy', me.color)}</span>`}</div>
    <p class="nky">${egg ? (r.k === 'egg' ? 'まだUFOの中です' : 'まだ卵の中です') : r.small ? 'まだ小さい子です' : `<span>なかよし</span>${Array.from({ length: r.need }, (_, i) => px(SMALL[i < r.near ? 'fl1' : 'fl0'], 'fli')).join('')}`}</p><p class="err" role="alert"></p>
    <div class="dk5 rmb">${r.done || egg ? bt('alGive', px(SMALL.kago, 'snk'), r.nutted ? 'あげました' : 'きのみ', r.nutted, '', r.nutted ? '' : `<b class="${nutSum() ? '' : 'z'}">あと${nutSum()}</b>`) : bt('alCare', ricePic, 'ごはん', false, '', `<b class="${me.rice ? '' : 'z'}">あと${me.rice}</b>`)}${bt('alSay', px(SMALL.note, 'snk'), 'ひとこと')}${bt('alFavList', px(SMALL.flag1, 'snk'), 'お気に入り')}${bt('alGo', px(EGG.ok, 'snk'), '次の星へ', !r.others, `data-not="${r.id}"`)}</div></div>`, { h: `<span class="gh"><button class="bk_" data-a="${S.fromLt ? 'alLetters' : 'close'}">${icon('left')}もどる</button><span>${esc(r.owner)}さん</span>${dots('alRoomMore')}</span>`, cls: 'fsh', up: S.fromLt ? 'alLetters' : '' });
}

/** きのみの一覧。まだ見つけていない種類は「?」 */
const nutGrid = (a, have) => `<div class="ntg">${Object.keys(NUT).filter(k => !have || S.al.nuts[k]).map(k => { const n = S.al.nuts[k] || 0, seen = S.al.seen.includes(k); return `<button data-a="${a}" data-k="${k}" ${n ? '' : 'disabled'}>${seen ? nutPic(k) : '<span class="unk">?</span>'}<b>${seen ? NUT[k] : 'まだ'}</b><i class="num">${seen ? n : ''}</i></button>`; }).join('')}</div>`;
/* シールノート */
/** シールは好きな場所へ動かせる。何種類いるかは出さない */
function alNote(v) {
  if (S.alAb === 'photo') return alPhotoPage(v);
  const last = Math.max(-1, ...v.book.map(b => b.p)), pages = last + 2, p = S.alP = Math.min(S.alP || 0, pages - 1), tray = v.book.filter(b => b.p < 0);
  const more = tray.length > 4, o = more ? (S.alTr || 0) % tray.length : 0, show = more ? [0, 1, 2].map(i => tray[(o + i) % tray.length]) : tray;
  return `${alBar(p, pages, 'alPage')}
    <div class="alpg" id="alpg">${v.book.filter(b => b.p === p).map(b => `<button class="stk ${b.g ? 'gold' : ''}" data-id="${b.id}" style="left:${b.x}%;top:${b.y}%" aria-label="${esc(v.names[b.k])}のシール">${alSeal(b.k, b.c)}</button>`).join('') || `<p>${tray.length ? '下のシールを、指でここまで運んでください' : v.book.length ? 'まだ貼っていないページです' : '仲よくなった子が、シールになります'}</p>`}</div>
    <div class="tray" id="altr">${tray.length ? `<b>まだ貼って<br>いない ${tray.length}枚</b>${show.map(b => `<button class="stk in ${b.g ? 'gold' : ''}" data-id="${b.id}" aria-label="${esc(v.names[b.k])}のシール。指で運んで貼る">${alSeal(b.k, b.c)}</button>`).join('')}${more ? `<button class="ib" data-a="alTrNext" aria-label="ほかのシール">${icon('right')}</button>` : ''}` : '<p>シールをここへ戻すと、はがせます</p>'}</div>`;
}
const alLater = () => { clearTimeout(S.alS); S.alS = setTimeout(() => alSave().catch(e => toast(e.message)), 1500); };
const alMark = b => { S.alDirty = S.alDirty || new Set(); S.alDirty.add(b.id); alLater(); };
/** 動かしたシールや家具、片づけたうんちを、まとめて残す */
async function alSave() {
  clearTimeout(S.alS); if (!S.al || !S.al.started) return;
  const pk = S.alPk && S.alPk.length ? S.alPk : null, ids = S.alDirty && S.alDirty.size ? [...S.alDirty] : null, deco = S.alDecoD, wd = S.alWd && S.alWd.length ? S.alWd : null; S.alWd = [];
  S.alPk = []; S.alDirty = null; S.alDecoD = false;
  try {
    if (pk) { const want = S.al.poops.filter(x => x && pk.includes(x.id)).reduce((a, x) => a + x.v, 0), got = (await alCall('alien.do', { op: 'clean', ids: pk, auto: true })).event.points; S.al.poops = S.al.poops.filter(x => !pk.includes(x.id)); if (got < want) { S.al.points -= want - got; toast('先に、だれかが拾っていたものがありました'); } if (!S.alAct) alScene(); }
    if (wd) await alCall('alien.do', { op: 'weed', auto: true, ids: wd });
    if (deco) await alCall('alien.do', { op: 'deco', auto: true, items: S.al.items, trees: S.al.trees.map(({ i, x, y }) => ({ i, x, y })) });
    if (ids) await alCall('alien.do', { op: 'stick', auto: true, items: S.al.book.filter(b => ids.includes(b.id)).map(({ id, p, x, y }) => ({ id, p, x, y })) });
  } catch (e) { if (ids) S.alDirty = new Set(ids); if (deco) S.alDecoD = true; throw e; }
}
/** 最後にさわったシールを、いちばん上に重ねる */
const alTop = b => { const l = S.al.book; l.splice(l.indexOf(b), 1); l.push(b); };
let grab = null;
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('#alpg .stk, #altr .stk, #alsc.deco .it'); if (!el || (e.pointerType === 'mouse' && e.button)) return;
  const it = el.classList.contains('it'), b = (!it ? S.al.book : el.classList.contains('tre') ? S.al.trees : S.al.items).find(x => x.id === el.dataset.id); grab = { el, b, it, id: e.pointerId, x: e.clientX, y: e.clientY, bx: b.x, by: b.y, box: (it ? $('#alsc') : $('#alpg')).getBoundingClientRect(), on: false }; el.setPointerCapture(e.pointerId);
  if (it && S.alSel !== b.id) { S.alSel = b.id; document.querySelectorAll('#alsc .it').forEach(x => x.classList.toggle('sel', x === el)); $('#dock').innerHTML = alDock(S.al); }
});
document.addEventListener('pointermove', e => {
  if (!grab) return; const { el, b, box, it } = grab, dx = e.clientX - grab.x, dy = e.clientY - grab.y;
  if (!grab.on && Math.hypot(dx, dy) < 6) return;
  if (!it) { // シールは、指についてくる写しを出す。ノートと下の置き場を行き来できる
    if (!grab.on) { grab.on = true; const r = el.getBoundingClientRect(), g = grab.g = el.cloneNode(true); g.className = `stk gho ${b.g ? 'gold' : ''}`; g.style.cssText = `width:${box.width * .27}px`; grab.cx = r.left + r.width / 2; grab.cy = r.top + r.height / 2; document.body.append(g); el.style.opacity = .25; }
    grab.nx = grab.cx + dx; grab.ny = grab.cy + dy; grab.g.style.left = grab.nx + 'px'; grab.g.style.top = grab.ny + 'px'; const t = $('#altr'); if (t) t.classList.toggle('ov', b.p >= 0 && e.clientY > t.getBoundingClientRect().top); grab.py = e.clientY; return;
  }
  grab.on = true; el.classList.add('up'); const c = (v, a, z) => Math.round(Math.min(z, Math.max(a, v)) * 10) / 10;
  b.x = c(grab.bx + dx / box.width * 100, 8, 92); b.y = c(grab.by + dy / box.height * 100, 24, 99); el.style.left = b.x + '%'; el.style.top = b.y + '%';
});
const drop = tap => {
  if (!grab) return; const { el, b, on, it, box, g, nx, ny, py } = grab; grab = null; el.classList.remove('up'); if (it) { if (on) { S.alDecoD = true; alLater(); } return; }
  if (!on) { if (tap) b.p < 0 ? toast('指でつまんで、ノートまで運んでください') : alInfo(b); return; }
  g.remove(); el.style.opacity = ''; const t = $('#altr'), was = b.p, low = t && py > t.getBoundingClientRect().top, c = (v, a, z) => Math.round(Math.min(z, Math.max(a, v)) * 10) / 10;
  if (tap && low) b.p = -1; else if (tap && (was >= 0 || py > box.top - 20)) { b.p = S.alP; b.x = c((nx - box.left) / box.width * 100, 8, 92); b.y = c((ny - box.top) / box.height * 100, 9, 91); alTop(b); }
  if (tap && (b.p >= 0 || was >= 0)) alMark(b); render(); if (was < 0 && b.p >= 0) toast('貼りました'); else if (was >= 0 && b.p < 0) toast('はがしました');
};
document.addEventListener('pointerup', () => drop(true)); document.addEventListener('pointercancel', () => drop(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) alSave().catch(() => {}); });
function alInfo(b) {
  const v = S.al;
  openSheet(v.names[b.k], `<div class="alev ${b.g ? 'gold' : ''}">${alSeal(b.k, b.c)}</div>${b.g ? `<p class="ctr"><b>${b.nick ? `「${esc(b.nick)}」として育てて、` : '育てて、'}旅立った子です</b></p>` : ''}<p class="sub ctr">はじめてもらった日: ${md(b.at)}</p><div class="stack"><button class="btn line" data-a="alOff" data-id="${b.id}">ノートからはがす</button></div>`);
}
/** 生まれた・大きくなった・シールをもらった・帰った を大きく見せる */
function alEvent(e) {
  const more = e.got ? `<p class="note ctr">${e.got}</p>` : '';
  const v = S.al, n = k => esc(v.names[k]), show = (t, k, txt, btn = '', g, c = v.color) => openSheet(t, `<div class="alev in ${g ? 'gold' : ''}">${alPic(k, 'happy', c)}</div>${txt}<div class="stack">${btn}<button class="btn line" data-a="close">閉じる</button></div>`), stick = '<button class="btn" data-a="alTab" data-k="note">シールを貼る</button>';
  const nm = '<button class="btn" data-a="alName">名前をつける</button>';
  if (e.type === 'hatch') return show(e.gold ? '金の卵から、生まれました!' : '生まれました!', v.k, `<p class="ctr">「<b>${n(v.k)}</b>」です。練習に来ると、大きくなります。${e.points ? `<br>かけら${e.points}こも出てきました。` : ''}</p>${more}`, nm, e.gold);
  if (e.type === 'kid') return show('子どもになりました!', v.k, `<p class="ctr">「<b>${n(v.k)}</b>」になりました。大人になると、どんな姿になるかな。</p>${more}`);
  if (e.type === 'grow') return show('大きくなりました!', v.k, `<p class="ctr">「<b>${n(v.k)}</b>」になりました。</p>${more}`);
  /** 旅立ちと交代の場面 */
  const scene = (in_, say) => `<div class="alsc rm cps">${alBack(e.type === 'cup' ? 'hoshi' : v.wall, e.type === 'cup' ? 'moon' : v.floor)}${in_}<p class="cpb">${say}</p></div>`, pp = (k, c, x, w = 34, cl = '') => `<span class="cpp ${cl}" style="left:${x}%;width:${w}%">${alPic(k, 'happy', c)}</span>`;
  const next = v.stage === 'egg' ? '' : `<p class="ctr">次は「<b>${n(v.k)}</b>」の番です。</p>`, gst = '<button class="btn" data-a="alTab" data-k="note">シールを貼る</button>', end = b => `<div class="stack">${b}<button class="btn line" data-a="close">閉じる</button></div>`;
  if (e.type === 'cup') return openSheet('行ってきます!', `${e.hand ? scene(pp(e.k, e.color, 32, 46) + pp(v.k, '', 73, 32), 'あとは、よろしくね!') : scene(`<span class="cpu">${px(EGG.happy, 'al')}</span>${pp(v.k, '', 22, 26)}${pp(e.k, e.color, 66, 40)}`, 'この卵、よろしくね!')}<p class="ctr">「<b>${esc(e.nick) || n(e.k)}</b>」が、宇宙バドミントン大会へ旅立ちました。<br><b>キラキラのシール</b>${e.points ? `と、かけら${e.points}こ` : ''}を置いていきました。</p>${next}${end(gst)}`);
  if (e.type === 'bye') return e.hand ? openSheet('星に帰りました', `${scene(pp(e.k, e.color, 32, 46) + pp(v.k, '', 73, 32), 'あとは、よろしくね!')}<p class="ctr">「<b>${esc(e.nick) || n(e.k)}</b>」は、UFOで星に帰りました。</p>${next}${end(nm)}`) : show('星に帰りました', 'egg', `<p class="ctr">「<b>${esc(e.nick) || n(e.k)}</b>」は、UFOで星に帰りました。</p><p class="ctr">新しいUFOも来ています。</p>`, '', 0, '');
  const eggs = '<p class="note">遊び場に置いておきました。1日1回つつくと、少しずつ育ちます。練習に来ると、もっと育ちます。生まれるのは、今の子が旅に出たあとです。</p>';
  if (e.type === 'care' && e.egg) return openSheet('卵をもらいました!', `<div class="alev in">${eggPic(v.eggs[v.eggs.length - 1], 'egi')}</div><p class="ctr">20日お世話した、お礼です。${e.k ? '<br>シールも1枚もらいました。' : ''}</p>${v.eggs.length > 1 ? '<p class="note">「きのみ」のかごに入れておきました。遊び場の卵と、入れ替えられます。</p>' : eggs}<div class="stack"><button class="btn" data-a="close">うれしい!</button></div>`);
  if (e.type === 'care') return show('仲よくなりました!', e.k, `<p class="ctr">「<b>${n(e.k)}</b>」が、シールをくれました。</p>`, stick, 0, '');
}

function viewAdmin() {
  const d = S.admin; if (!d) return `<header class="head"><h1>管理画面</h1></header>${loading}`;
  const n = d.members.filter(m => m.status === 'pending').length, pn = d.guests.length + d.inbox.offers.length;
  const seg = [['practice', '練習', pn], ['member', 'メンバー', n], ['venue', '会場', 0], ['setting', '設定', 0]].map(([k, l, c]) => `<button role="tab" aria-selected="${S.aTab === k}" data-a="aTab" data-k="${k}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`).join('');
  return `<header class="head"><h1>管理画面</h1><span class="hb">${bellBtn()}<button class="ib" data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></span></header><div class="seg" role="tablist">${seg}</div><section class="sec">${{ practice: aPractices, member: aMembers, venue: aVenues, setting: aSettings }[S.aTab](d)}</section>`;
}
const guestCard = g => `<div class="offer"><b>ゲスト申請: ${esc(g.name)}さん</b><p>${esc(g.practice)}<br>申請した人: ${esc(g.by)}さん${g.at ? `<br>${dt(g.at)} に申請` : ''}${g.note ? `<br>${esc(g.note)}` : ''}</p>${g.full ? '<p class="due">満員のため、承認するとキャンセル待ちに入ります</p>' : ''}<div class="two"><button class="btn" data-a="guestOk" data-g="${g.id}">承認する</button><button class="btn line" data-a="askGuestNo" data-g="${g.id}" data-n="${esc(g.name)}">承認しない</button></div></div>`;
/** ゲスト申請の一覧。上=返事がまだのもの、下=終わったもの */
function drawGuests() {
  const box = $('#gl'), d = S.admin; if (!box) return;
  if (!d) { box.innerHTML = loading; return; }
  const log = d.guestLog || [];
  box.innerHTML = `<h3 class="h" style="margin-top:0">返事がまだの申請 <span class="num">${d.guests.length}</span>件</h3>${d.guests.map(guestCard).join('') || '<p class="sub">ありません。</p>'}
    <h3 class="h">終わった申請 <span class="num">${log.length}</span>件</h3><p class="sub">90日前までの申請です。</p>${log.map(g => `<div class="cx"><div class="ch"><b class="nm">${esc(g.name)}さん</b>${guestTag(g.state)}</div>${g.practiceId ? `<button class="pn" data-a="detail" data-id="${g.practiceId}"><b>${esc(g.venue)}</b> ${mdw(g.date)}</button>` : `<p><b>${esc(g.venue)}</b> ${mdw(g.date)}</p>`}<p>申請した人: ${esc(g.by)}さん</p>${g.note ? `<p class="sub">${esc(g.note)}</p>` : ''}<p class="sub">${dt(g.at)} に申請${g.decidedBy ? `<br>${dt(g.decidedAt)} に ${esc(g.decidedBy)}さんが返事` : ''}</p></div>`).join('')}`;
}
function aPractices(d) {
  const gs = d.guests.map(guestCard).join('');
  const os = d.inbox.offers.map(offerTodo).join('');
  return `${os || gs ? `<div class="offers">${os}${gs}</div>` : ''}<div class="stack" style="margin-top:0"><button class="btn xl" data-a="bulk">${icon('plus')}練習を作成</button><button class="btn line" data-a="mOpen">${icon('share')}予定をLINEで送る</button><button class="btn line" data-a="stats">${icon('cal')}記録と統計</button><button class="btn line" data-a="hostLog">運営と、預かったお金の記録</button><button class="btn line" data-a="guestList">ゲストの申請一覧${d.guests.length ? `<span class="n">${d.guests.length}</span>` : ''}</button><button class="btn line" data-a="delOpen">練習をまとめて削除</button></div>
    <p class="note">編集や中止、参加者の変更は、下のメニューの<b>「練習」</b>から、その練習を開いてください。終わった練習は、カレンダーの日にちを押すと開きます。</p>`;
}
/** 承認待ちの人。ゲストの申請と同じ黄色い枠で、その場で答えられるように出す */
const joinCard = m => `<div class="offer jc"><div class="jh">${avatar(m, 1)}<span><b>${esc(m.name)}さん</b><small>LINE: ${esc(m.lineName)}</small></span></div><p>${dt(m.appliedAt)} に申請${m.returning ? '<br><b>前に使っていた人です</b>' : ''}${m.message ? `<br>「${esc(m.message)}」` : ''}</p><div class="two"><button class="btn" data-a="askMember" data-id="${m.id}" data-op="approve">承認する</button><button class="btn line" data-a="askMember" data-id="${m.id}" data-op="reject">承認しない</button></div>${m.returning ? `<button class="lt sm" data-a="mDetail" data-id="${m.id}">前の記録を見る</button>` : ''}</div>`;
function aMembers(d) {
  const wait = d.members.filter(m => m.status === 'pending');
  const g = (st, title, none) => { const l = memSort(d.members.filter(m => m.status === st)); if (!l.length && !none) return ''; return `<h2 style="font-size:18px;margin-top:28px">${title} <span class="num">${l.length}</span>人</h2>${st === 'active' ? sortSeg(l) : ''}${l.length ? l.map(m => `<button class="plan" style="grid-template-columns:42px 1fr auto" data-a="mDetail" data-id="${m.id}">${avatar(m, 1)}<span><b>${esc(m.name)}${roleTag(m)}</b><span class="sub">${m.rule.limited ? `当日参加のみ(${md(m.rule.until)}まで)<br>` : ''}${memLine(m)}</span></span>${icon('right')}</button>`).join('') : `<p class="sub" style="padding:8px 0">${none}</p>`}`; };
  return `${wait.length ? `<div class="offers"><h2 class="jt">承認待ち <span class="n">${wait.length}</span>人</h2>${wait.map(joinCard).join('')}</div>` : ''}<div class="stack" style="margin:0 0 24px"><button class="btn line" data-a="stOpen" data-k="cancels">キャンセル一覧</button><p class="sub" style="margin-top:10px">回数は${today().slice(0, 4)}年の分です。1月1日に0に戻ります。</p></div>` + g('active', '利用中', '') + g('suspended', '利用停止中', '') + g('rejected', '承認しなかった申請', '') + g('left', '退会した人', '');
}
/** 会場の並び。使った回数が多い順 → 同じ回数なら最近の練習があるほうが上 → 使っていない会場は下。中止した練習は数えない */
function venueUse() {
  const u = {};
  S.admin.practices.forEach(p => { if (p.phase === 'cancelled') return; const x = u[p.venueId] = u[p.venueId] || { n: 0, last: '' }; x.n++; if (p.date + p.start > x.last) x.last = p.date + p.start; });
  return u;
}
function venueList() {
  const u = venueUse(), z = { n: 0, last: '' };
  return S.admin.venues.map((v, i) => ({ v, i, u: u[v.id] || z })).sort((a, b) => b.u.n - a.u.n || (a.u.last < b.u.last ? 1 : a.u.last > b.u.last ? -1 : a.i - b.i)).map(x => x.v);
}
function aVenues(d) {
  const use = venueUse();
  return `<div class="bar2"><h2>登録済みの会場</h2><button class="btn s" data-a="editVenue">${icon('plus')}会場を追加</button></div>${d.venues.length ? `<p class="sub">よく使う学校から順に、自動で並びます。</p>` + venueList().map(v => `<div class="vr"><button class="plan" style="grid-template-columns:1fr" data-a="editVenue" data-id="${v.id}"><span><b class="pl">${esc(place(v))}</b><span class="sub">${v.ward ? `${esc(v.ward)}　` : ''}定員 ${v.capacity}人　${use[v.id] ? `練習 ${use[v.id].n}回` : 'まだ使っていません'}${v.noParking ? '<br>駐車場なし' : ''}${v.address && v.address !== v.school ? '<br>' + esc(v.address) : ''}</span></span></button></div>`).join('') : empty('pin', '会場を登録すると、練習を作るときに選ぶだけで済みます。')}`;
}

/** お知らせの種類。並びは gas/08_Notify.gs の NOTICE_KINDS と同じ */
const KINDS = [['cancel', 'キャンセル', '当日も、前の日までも'], ['answer', '空いた席の返事', '参加する・しない・返事なし'], ['off', '人数不足の中止', ''], ['guest', 'ゲストの申請', ''], ['member', '参加申請と退会', '新しい人の申し込みなど']];
const kindText = l => { const n = c => l.filter(x => x.startsWith(c)).length; return `メール${n('mail')}種類　LINE${n('line')}種類`; };
const monthsHtml = (l, max) => `<div class="mo"><p><span>今月のLINE</span><b class="num">${l[0].line}</b>通${max ? `<small>上限${esc(max)}通</small>` : ''}</p><p><span>今月のメール</span><b class="num">${l[0].mail}</b>通</p></div>${max && l[0].line >= +max ? '<p class="note bad"><b>今月の上限になりました</b><br>LINEは止まっています。メールは届きます。</p>' : ''}${l.slice(1).some(x => x.line + x.mail) ? `<details class="rec"><summary>前の月</summary>${l.slice(1).map(x => `<p class="mr"><span>${+x.ym.slice(0, 4)}年${+x.ym.slice(5)}月</span><span>LINE ${x.line}通　メール ${x.mail}通</span></p>`).join('')}</details>` : ''}`;
const words = (v, n, c, l) => Array.from({ length: n }, (_, i) => `<label class="f an_"><span class="vh">${l}${i + 1}</span><input class="${c}" maxlength="15" value="${esc((v || '').split('|')[i] || '')}"></label>`).join('');
function aSettings(d) {
  const s = d.settings, n = (k, l, u, lo, hi, h = '') => `<label class="set"><span>${l}${h ? `<small>${h}</small>` : ''}</span><span><input id="s-${k}" name="${k}" type="number" inputmode="numeric" min="${lo}" max="${hi}" required value="${esc(s[k])}">${u}</span></label>`;
  const admins = d.members.filter(m => m.admin);
  const sv = '<p class="err" role="alert"></p><button class="btn">設定を保存</button>', sec = (k, sub) => `<details class="stg" data-k="${k}" ${S.stg && S.stg.has(k) ? 'open' : ''}><summary><span>${k}<small>${sub}</small></span></summary><div class="stb">`, end = save => `${save ? sv : ''}</div></details>`;
  const gh = t => `<h2 class="sgh">${t}</h2>`;
  return `<p class="sub">変えたい所を押すと、開きます。</p><form data-f="settings">
    ${gh('練習')}${sec('練習を作るとき', `参加費${s.defaultFee}円・定員${s.defaultCapacity}人・最低${s.defaultMinCount}人`)}<h3 class="h">はじめの値</h3>${n('defaultFee', '参加費', '円', 0, 100000)}${n('defaultCapacity', '定員', '人', 1, 200)}${n('defaultMinCount', '最低開催人数', '人', 1, 200)}<label class="set"><span>中止にする時間のはじめの値<small>前の日のこの時間に、人数が足りなければ中止。練習ごとに変えられます</small></span><input id="s-decideTime" class="tm" name="decideTime" type="time" required value="${esc(s.decideTime)}"></label><h3 class="h">時間のボタン</h3>${slotList().map((x, i) => `<div class="slot"><label><span class="vh">名前</span><input id="sl-n${i}" class="sn" value="${esc(x.n)}" maxlength="6" required></label><label><span class="vh">開始</span><input id="sl-s${i}" class="ss" type="time" value="${x.s}" required></label><label><span class="vh">終了</span><input id="sl-e${i}" class="se" type="time" value="${x.e}" required></label></div>`).join('')}
    ${end(1)}${sec('申し込みとキャンセル', `ゲスト・返事を待つ時間・当日参加のみ(${+s.sameDayLimit ? `${s.sameDayDays}日間に${s.sameDayLimit}回` : 'なし'})`)}<h3 class="h">申し込み</h3>${n('rejoinMinutes', 'キャンセル後の再申し込み', '分後', 0, 1440)}${n('offerHours', '繰り上げの返事を待つ時間', '時間', 1, 72, '前日まで')}${n('offerHoursSameDay', '繰り上げの返事を待つ時間', '時間', 1, 12, '当日')}${n('guestMax', 'ゲストの申請', '人まで', 0, 10, '1人が1回の練習に申請できる数')}<h3 class="h">当日参加のみにする条件</h3>${n('sameDayLimit', '当日キャンセル', '回', 0, 50, '来なかった場合も含みます。0なら自動では制限しません')}${n('sameDayDays', '数える期間', '日間', 1, 365, '過ぎた分は数えず、自動で元に戻ります')}
    ${end(1)}${sec('受付', '「来た」・支払い')}<label class="chk"><input id="s-useCheckin" type="checkbox" name="useCheckin" ${s.useCheckin === 'on' ? 'checked' : ''}>「来た」を使う</label><label class="chk"><input id="s-usePay" type="checkbox" name="usePay" ${s.usePay === 'on' ? 'checked' : ''}><span>支払いを使う<small>現金とチケット</small></span></label>${n('absentMinutes', '「まだ来ていません」を出す', '分後', 0, 180, '練習の開始から数えて。0なら出しません')}
    ${end(1)}${gh('お知らせ')}${sec('メンバーへのお知らせ', `中止: ${[s.offMail === 'on' && 'メール', s.offLine === 'on' && 'LINE'].filter(Boolean).join('と') || '送らない'}`)}<h3 class="h">練習が中止になったとき</h3><label class="chk"><input id="s-offMail" type="checkbox" name="offMail" ${s.offMail === 'on' ? 'checked' : ''}><span>メールで知らせる<small>アドレスを登録した人に届きます。本人が止めることもできます</small></span></label><label class="chk"><input id="s-offLine" type="checkbox" name="offLine" ${s.offLine === 'on' ? 'checked' : ''}><span>LINEで知らせる<small>${d.lineReady ? '' : 'LINEの準備がまだなので、今は届きません。'}公式LINEを友だち追加した人に届きます。参加とキャンセル待ちの人数分、月の通数を使います</small></span></label><h3 class="h">キャンセル待ちの席が空いたとき</h3><p class="sub">メールは、本人がマイページで選びます。</p><label class="chk"><input id="s-offerLine" type="checkbox" name="offerLine" ${s.offerLine === 'on' ? 'checked' : ''}><span>キャンセル待ちの人にLINEを送る(お試し)<small>順番が来たときに1回だけ。マイページで「LINEで受け取るもの」に印を付けた人に届きます</small></span></label>${end(1)}
    ${sec('管理者へのお知らせ', `届く人: ${admins.filter(m => m.notify).map(m => esc(m.name)).join('、') || 'まだいません'}`)}<h3 class="h">届く人</h3><p class="sub">印を付けた人に届きます。どのお知らせを受け取るかは、人ごとに選べます${d.lineReady ? '' : '(LINEはまだ準備中です)'}。</p>
    ${admins.map(m => `<label class="chk"><input type="checkbox" data-c="notify" data-id="${m.id}" id="nt-${m.id}" ${m.notify ? 'checked' : ''}><span>${esc(m.name)}${m.email ? '' : '<small class="warn_">メール未登録。本人のマイページで登録してください</small>'}</span></label>${m.notify && m.kinds ? `<button type="button" class="btn line s gb kd" data-a="kinds" data-id="${m.id}">受け取るお知らせを選ぶ<small>${kindText(m.kinds)}</small></button>` : ''}`).join('')}<h3 class="h">LINEで送る時間</h3>${n('lineHours', '管理者にLINEでも送る', '時間前', 0, 48, '練習の開始から数えて')}
    ${end(1)}${sec('送った数と月の上限', 'LINEとメールの数')}${d.months ? monthsHtml(d.months, s.notifyMonthlyMax) : ''}${n('notifyMonthlyMax', 'LINEの月の上限', '通', 1, 5000, '無料プランは月200通まで')}
    ${end(1)}${gh('連絡先')}${sec('問い合わせ先', esc(s.contactName || '') || 'まだ入っていません')}<p class="sub">「使い方」の「困ったとき・問い合わせ」に出ます。承認したメンバーだけに見えます。</p><label class="f"><span>名前<small>任意</small></span><input id="s-contactName" name="contactName" maxlength="20" value="${esc(s.contactName || '')}"></label><label class="f"><span>LINEのリンク<small>空にすると、ボタンは出ません</small></span><input id="s-contactUrl" name="contactUrl" maxlength="400" value="${esc(s.contactUrl || '')}" placeholder="https://line.me/ti/p/…"></label><p class="sub">リンクは、LINEの「ホーム」→ 友だち追加 →「QRコード」→「マイQRコード」→「リンクをコピー」で取れます。</p>
    ${end(1)}${S.me.dev ? `${sec('ほかのサークルの方への連絡先', s.otherUrl ? esc(s.otherName || '') : 'LINEのリンクがまだです')}<p class="sub">「使い方」の「ほかのサークルで使いたい方へ」に出ます。変えられるのは、開発者だけです。</p><label class="f"><span>名前</span><input id="s-otherName" name="otherName" maxlength="20" value="${esc(s.otherName || '')}"></label><label class="f"><span>LINEのリンク<small>空にすると、ボタンは出ません</small></span><input id="s-otherUrl" name="otherUrl" maxlength="400" value="${esc(s.otherUrl || '')}" placeholder="https://line.me/ti/p/…"></label>${end(1)}` : ''}
    ${s.useAlien ? gh('遊び') : ''}${s.useAlien ? `${sec('宇宙人', s.useAlien === 'on' ? '使っています' : 'お休み中')}<label class="chk"><input id="s-useAlien" type="checkbox" name="useAlien" ${s.useAlien === 'on' ? 'checked' : ''}><span>宇宙人を育てる遊びを使う<small>外すと、全員のメニューから消えます。育てた記録は残ります</small></span></label><h3 class="h">遊びに行ったときの「ひとこと」</h3><p class="sub">15文字まで。空にすると、選べなくなります。前に送った言葉は変わりません。「バドミントンしよう〜」は変えられません。</p>${words(s.alienNotes, 7, 'an', 'ひとこと')}<h3 class="h">練習に誘われたときの返事</h3><p class="sub">「行くね!」は、いつも出ます。</p>${words(s.alienReplyInvite, 4, 'ra', '返事')}<h3 class="h">ひとことをもらったときの返事</h3>${words(s.alienReplyNote, 5, 'rb', '返事')}<h3 class="h">きのみをもらったときの返事</h3>${words(s.alienReplyNut, 5, 'rc', '返事')}${end(1)}` : ''}</form>
    ${verHtml()}`;
}
/** 画面(GitHub)とプログラム(Google)の版。片方だけ入れ替え忘れると、管理者に知らせる */
const newer = (a, b) => { const [x, y] = [a, b].map(v => v.split('.').map(Number)); return x[0] !== y[0] ? x[0] > y[0] : x[1] > y[1]; }; // 1.10 は 1.9 より新しい
const mixed = () => (S.me.staff && S.practices && S.ver !== SERVER ? `<p class="note bad mix"><b>入れ替えがそろっていません</b><br>画面(GitHub)は ${VERSION}、プログラム(Google)は ${esc(S.ver || '古い版')}です(${SERVER} が必要です)。${!S.me.admin ? '管理者に知らせてください。' : S.ver && newer(S.ver, SERVER) ? 'GitHubのファイルを入れ替えてください。' : 'コードを貼っただけでは変わりません。Apps Scriptの「デプロイを管理」→ えんぴつ →「新バージョン」→「デプロイ」をしてください。'}${S.me.admin ? `<br><a href="${esc((window.CCB_CONFIG || {}).API_URL || '')}" target="_blank" rel="noopener">今公開されている版を見る</a>` : ''}</p>` : '');
const verHtml = () => `<p class="ver">バージョン ${VERSION}(${UPDATED} 更新)</p>${mixed()}`;
const slotList = () => S.admin.settings.slots.split('|').map(x => { const [n, s, e] = x.split(','); return { n, s, e }; });

/* ---------- 開いたら真っ先に見せる画面 ---------- */
const offerTodo = o => `<div class="offer"><b>${esc(o.name)}さんの返事待ち</b><p>${esc(o.practice)}</p><p class="due">返事の期限 ${hm(o.until)}(残り ${countdown(o.until)})</p><div class="stack">${share(`${esc(o.name)}さんに連絡する`, o.share, '', true)}<div class="two"><button class="btn line" data-a="answerFor" data-w="${o.waitId}" data-n="${esc(o.name)}" data-yes="1">代わりに参加</button><button class="btn line" data-a="answerFor" data-w="${o.waitId}" data-n="${esc(o.name)}">代わりに断る</button></div></div></div>`;
/** 管理者には、対応が残っている間ずっと上に出す */
function todoBar() {
  const x = S.inbox; if (!x) return '';
  const l = [x.offers.length && `返事待ち ${x.offers.length}件`, x.guests && `ゲスト申請 ${x.guests}件`, x.members && `参加申請 ${x.members}件`].filter(Boolean);
  const un = x.alerts.length ? `<button class="todo un" data-a="alerts">${icon('bell')}<span><b>まだ見ていないお知らせ</b><br>${x.alerts.length}件。押すと見られます</span>${icon('right')}</button>` : '';
  return un + (l.length ? `<button class="todo" data-a="toAdmin">${icon('bell')}<span><b>管理者の対応待ちがあります</b><br>${l.join('、')}</span>${icon('right')}</button>` : '');
}
const syncTag = () => (S.sync && S.sync !== '更新中' ? `<span class="sync" role="status">${S.sync}</span>` : '');
/* ベル。自分へのお知らせと、宇宙人のお手紙(始めている人だけ。ベルの中で消せる)。管理者は、管理者へのお知らせも数える */
const BELAL = 'ccb.belal', belAl = () => alShown() && S.bell && S.bell.letters, belOn = () => belAl() && mem.get(BELAL) !== 'off';
const belList = () => { const b = S.bell || { at: '', items: [] }; return b.items.map(x => ({ ...x, un: x.at > b.at })).concat(belOn() ? b.letters.map(x => ({ at: x.at, t: `${x.n}さんから、お手紙が届きました`, lt: true, un: x.un && x.at > b.at })) : []).sort((x, y) => (x.at < y.at ? 1 : -1)); };
const belNew = () => belList().filter(x => x.un).length;
const bellBtn = () => { if (!S.bell && !S.inbox) return ''; const n = belNew() + (S.inbox ? S.inbox.alerts.length : 0); return `<button class="ib bell" data-a="alerts" aria-label="お知らせ${n ? `、新しいもの${n}件` : ''}">${icon('bell')}${n ? `<span class="num">${n}</span>` : ''}</button>`; };
const belHtml = () => `${(S.belShow || []).map(x => `<button class="blt ${x.un ? 'unr' : ''}" ${x.lt ? 'data-a="toLetters"' : x.p ? `data-a="detail" data-id="${x.p}"` : 'disabled'}>${x.lt ? px(SMALL.note, 'snk') : `<i>${icon('bell')}</i>`}<span><b>${esc(x.t)}</b><small>${dt(x.at)}${x.un ? '　新着' : ''}</small></span></button>`).join('') || empty('bell', 'お知らせはまだありません。')}${belAl() ? `<label class="chk"><input type="checkbox" id="bel-al" data-c="belal" ${belOn() ? 'checked' : ''}><span>宇宙人のお手紙も出す<small>外すと、練習のお知らせだけになります</small></span></label>` : ''}<p class="sub" style="margin-top:14px">メールで受け取るものは、「マイページ」で選べます。</p>`;
const guestAlert = a => (a.title === 'ゲストの申請があります' ? '<button class="btn line s gb" data-a="guestList">申請を見る</button>' : '');
function alertsHtml() {
  const k = S.ahTab || 'in', seg = `<div class="seg ah3" style="margin:0 0 10px" role="tablist">${[['me', '自分へ'], ['in', '管理者へ'], ['out', '送ったもの']].map(([v, l]) => `<button role="tab" aria-selected="${k === v}" data-a="ahTab" data-k="${v}">${l}</button>`).join('')}</div>`; if (k === 'me') return seg + belHtml(); if (!S.ah) return seg + loading;
  const { alerts, sent } = S.ah, ST = { queued: '送信待ち', sending: '送信中', sent: '送信済み', failed: '送れませんでした', skipped: '送っていません' };
  return `${seg}<p class="sub">${k === 'in' ? '60日前までのお知らせです。' : 'アプリが送ったメールとLINEです。'}</p>${k === 'out' && S.ah.months ? monthsHtml(S.ah.months) : ''}${k === 'in'
    ? alerts.map(a => `<div class="cx ${a.unread ? 'unr' : ''}"><div class="ch"><b class="nm">${esc(a.title)}</b>${a.unread ? tag('cancelled', '新着') : ''}</div><p class="memo">${esc(a.body)}</p><p class="sub">${dt(a.at)}</p>${a.practiceId ? `<button class="pn" data-a="detail" data-id="${a.practiceId}">この練習を見る</button>` : ''}${guestAlert(a)}</div>`).join('') || empty('bell', 'お知らせはまだありません。')
    : sent.map(x => `<div class="cx"><div class="ch"><b>${esc(x.to)}さん</b>${tag(x.status === 'sent' ? 'held' : x.status === 'failed' || x.status === 'skipped' ? 'cancelled' : 'waiting', ST[x.status])}</div><p>${esc(x.title)}</p><p class="sub">${dt(x.at)} ${x.channel === 'line' ? 'LINE' : 'メール'}${x.error ? `<br>${esc(x.error)}` : ''}</p></div>`).join('') || empty('mail', '送ったお知らせはまだありません。')}`;
}
/** 繰り上げの案内(本人)と、新しいお知らせ(管理者)を画面いっぱいに出す。返事か「あとで」を選ぶまで消えない */
function popup() {
  if (layer.innerHTML || !S.practices || S.me.status !== 'active') return;
  const all = S.practices.filter(live).flatMap(p => p.offers.map(o => ({ p, o }))).filter(x => !S.later.has(x.o.waitId)), mine = all.find(x => x.p.id === S.want) || all[0];
  if (mine) {
    const { p, o } = mine;
    return full(`<div class="big">${icon('bell')}</div><h2>席が空きました!</h2>${o.guest ? `<p class="gl">ゲスト ${esc(o.guest)}さんの分</p>` : ''}<div class="card">${evb(p)}<b class="pl">${esc(place(p))}</b>${when(p)}</div><h3>参加しますか?</h3><p>返事は <b>${hm(o.until)}</b> まで<br>残り ${countdown(o.until)}</p>
      <p class="err" role="alert"></p><button class="btn xl" data-a="answer" data-w="${o.waitId}">参加する</button><button class="btn line xl" data-a="decline" data-w="${o.waitId}">参加しない</button><button class="lt" data-a="later" data-w="${o.waitId}">あとで答える</button>`, '席が空きました');
  }
  const al = S.inbox ? S.inbox.alerts.filter(a => !S.later.has(a.id) && !a.title.startsWith('バージョン ')) : [];
  if (al.length) full(`<div class="big">${icon('bell')}</div><h2>管理者へのお知らせ<br><span class="num">${al.length}</span>件</h2>${al.map(a => `<div class="card al"><b>${esc(a.title)}</b><span>${esc(a.body)}</span><small>${dt(a.at)}</small>${a.share ? share('LINEで連絡文を送る', a.share, '', true) : ''}${guestAlert(a)}</div>`).join('')}<p class="err" role="alert"></p><button class="btn xl" data-a="seen" data-u="${al[0].at}">確認しました</button><button class="lt" data-a="later" data-w="${al.map(a => a.id).join(',')}">あとで見る</button>`, '管理者へのお知らせ', 'adm');
}
function full(body, label, cls = '') {
  $('#toast').classList.remove('on');
  layer.innerHTML = `<div class="full ${cls}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1"><div>${body}</div></div>`;
  document.body.style.overflow = 'hidden'; $('.full').focus();
}

/* ---------- まとめて作成 ---------- */
const DRAFT = 'ccb.bulk';
/** 作りかけを、このスマホに残す。アプリを閉じても続きから作れる */
const bulkKeep = () => { try { S.bulk && S.bulk.items.length ? localStorage.setItem(DRAFT, JSON.stringify({ uid: S.uid, b: S.bulk })) : localStorage.removeItem(DRAFT); } catch (e) { /* 残せなくても動作に影響なし */ } };
const bulkRecall = () => { try { const c = JSON.parse(localStorage.getItem(DRAFT)); return c && c.uid === S.uid && Array.isArray(c.b.items) ? c.b : null; } catch (e) { return null; } };
function bulkStart() {
  const s = S.admin.settings, sl = slotList(), k = sl.length - 1, v = venueList()[0], ym = today().slice(8) > '20' ? addMonth(today().slice(0, 7), 1) : today().slice(0, 7);
  S.bulk = S.bulk || bulkRecall() || { venueId: v.id, s: sl[k].s, e: sl[k].e, cap: v.capacity, min: s.defaultMinCount, ym, items: [], openAt: '', note: '', fee: s.defaultFee, event: false };
  const b = S.bulk, ok = id => S.admin.venues.some(x => x.id === id);
  if (!ok(b.venueId)) { b.venueId = v.id; b.cap = v.capacity; }
  b.items = b.items.filter(x => ok(x.venueId) && x.date >= today()); b.gone = null; b.more = false;
  if (b.ym < today().slice(0, 7)) b.ym = ym;
  b.view = b.items.length ? 'list' : 'pick';
  openSheet('練習を作成', '<div id="bulk"></div>', { foot: '<div id="bfoot"></div>' }); drawBulk();
}
/** 時刻を選んでいる途中で画面を描き直すと、iPhoneの選択欄が閉じてしまう。印と下の帯だけを付け替える */
function markBulk() {
  const b = S.bulk, sl = slotList();
  document.querySelectorAll('[data-a=bSlot]').forEach(x => x.setAttribute('aria-pressed', !b.free && sl[x.dataset.i].s === b.s && sl[x.dataset.i].e === b.e));
  if ($('#b-ng')) $('#b-ng').hidden = !bulkNg();
  bulkKeep(); bulkFoot();
}
const bulkNg = () => !!S.bulk.free && !(S.bulk.s && S.bulk.e && S.bulk.s < S.bulk.e);
/** いま選んでいる日(cur)に、上で選んだ時間・学校・参加費を入れる。追加ずみの分は変えない */
const bulkApply = () => S.bulk.items.forEach(x => { const b = S.bulk; if (x.cur) Object.assign(x, { venueId: b.venueId, start: b.s, end: b.e, capacity: b.cap, fee: b.fee, event: b.event }); });
const addMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
const bulkSort = l => l.sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
/** 重なりなど、このままでは作れない理由。なければ空 */
function bulkIssue(x) {
  if (!(x.start && x.end && x.start < x.end)) return '終了が、開始より早くなっています。';
  const hit = y => y !== x && y.date === x.date && y.venueId === x.venueId && y.start < x.end && x.start < y.end;
  if (S.bulk.items.some(hit)) return '同じ日・同じ学校で、時間が重なっています。';
  const c = bulkCut(x), st = `${x.date} ${x.start}`; if (c.at && c.at > st) return '中止にする時間が、練習の開始より後になっています。'; if (c.at && c.at <= jst().slice(0, 16)) return '中止にする時間が、もう過ぎています。';
  const p = S.admin.practices.find(y => y.phase !== 'cancelled' && hit(y));
  return p ? `もう登録してある練習と重なっています(${p.start}〜${p.end})。` : '';
}
/* 人数が足りないときに中止にする時間。全部に共通の決め方(b.cut)と、1件ずつの決め方(x.cut)。どちらも空なら「前の日」 */
const shiftT = (d, t, h) => new Date(Date.parse(`${d}T${t}:00Z`) + h * 36e5).toISOString().slice(0, 16).replace('T', ' ');
function bulkCut(x) {
  const b = S.bulk, set = S.admin.settings, now = jst().slice(0, 16), start = `${x.date} ${x.start}`; if (x.cut) return x.cut === 'none' ? { keep: true } : { at: x.cut, own: true };
  if (b.cut === 'none') return { keep: true }; const at = b.cut === 'day' ? shiftT(x.date, x.start, -(+b.cutH || 3)) : shiftT(x.date, b.cutT || set.decideTime, -24); return { at: at > now ? at : start };
}
const cutText = x => { const c = bulkCut(x); return c.keep ? '人数が足りなくても開催します' : `${dt(c.at)} に足りなければ中止`; };
const cutHtml = () => {
  const b = S.bulk, k = b.cut || 'eve', bt = (v, t, h) => `<button type="button" class="chip" aria-pressed="${k === v}" data-a="bCut" data-k="${v}">${t}<small>${h}</small></button>`;
  return `<h3 class="step">足りないときに中止にする時間</h3><div class="chips">${bt('eve', '前の日', '時間を決める')}${bt('day', '当日', '開始の何時間前か')}${bt('none', '中止にしない', '足りなくても開催')}</div>${k === 'eve' ? `<label class="f"><span>前の日の何時</span><input id="b-cutT" type="time" data-b="cutT" value="${esc(b.cutT || S.admin.settings.decideTime)}"></label>` : k === 'day' ? `<label class="set"><span>開始の何時間前<small>家を出る前に分かるよう、3時間より前がおすすめです</small></span><span><input id="b-cutH" type="number" inputmode="numeric" min="1" max="23" data-b="cutH" value="${esc(b.cutH || 3)}">時間前</span></label>` : ''}<p class="sub">1件ずつ変えるときは、上の「直す」を押します。</p>`;
};
/** 下にいつも見える帯。選ぶ画面では件数、一覧では作成のボタン */
function bulkFoot() {
  const f = $('#bfoot'), b = S.bulk; if (!f || !b) return;
  const n = b.items.length, bad = b.items.filter(bulkIssue).length;
  f.parentNode.hidden = b.view === 'edit';
  f.innerHTML = !n ? '<p class="sub">カレンダーの日にちを押してください</p>' : b.view === 'pick'
    ? `<div class="bf0"><p>作る練習 <b class="num">${n}</b>件${bad ? '<small>直すところがあります</small>' : ''}</p><button type="button" class="btn" data-a="bList">確認・修正する</button></div>`
    : `<p class="err" role="alert">${bad ? `直すところが${bad}件あります。「直す」か「消す」を押してください。` : ''}</p><button type="button" class="btn" data-a="bSave" ${bad ? 'disabled' : ''}>${n}件をまとめて作成</button>`;
}
function drawBulk(up) {
  const b = S.bulk, sheet = $('.sheet'), top = up ? 0 : sheet.scrollTop;
  $('#bulk').innerHTML = b.view === 'edit' ? bulkEdit(b.items[b.at], b.at) : b.view === 'list' ? bulkList() : bulkPick();
  sheet.scrollTop = top; bulkKeep(); bulkFoot();
}
const bulkVenue = id => S.admin.venues.find(v => v.id === id) || {};
function bulkPick() {
  const b = S.bulk, d = S.admin, [y, m] = b.ym.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), sn = x => { const v = bulkVenue(x.venueId); return esc(v.short || v.auto || v.school || ''); };
  let g = [...WD].map((w, i) => `<span class="${wcls(i)}">${w}</span>`).join('') + '<div class="day"></div>'.repeat(first);
  for (let i = 1; i <= days; i++) {
    const ds = `${b.ym}-${String(i).padStart(2, '0')}`, past = ds < today(), mine = b.items.filter(x => x.date === ds), on = mine.some(x => x.cur), had = d.practices.some(p => p.date === ds && p.phase !== 'cancelled');
    g += past ? `<div class="day past"><em>${i}</em></div>` : `<button type="button" class="day pickd ${on ? 'on' : mine.length ? 'add' : ''}" data-a="bDay" data-d="${ds}" aria-pressed="${on}" aria-label="${md(ds)}"><em>${i}</em><small class="${mine.length === 1 && sn(mine[0]).length > 3 ? 'l4' : ''}">${mine.length > 1 ? mine.length + '件' : mine.length ? sn(mine[0]) : had ? '登録済' : ''}</small></button>`;
  }
  const all = venueList(), few = all.length > 7 && !b.more, vs = few ? all.filter((v, i) => i < 6 || v.id === b.venueId) : all;
  return `<h3 class="step">開催日を押す<small>何日でも選べます</small></h3><div class="mon"><button type="button" class="ib" data-a="bMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button type="button" class="ib" data-a="bMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div><div class="grid">${g}</div>
    <h3 class="step">時間を選ぶ</h3><div class="chips">${slotList().map((x, i) => `<button type="button" class="chip" aria-pressed="${!b.free && x.s === b.s && x.e === b.e}" data-a="bSlot" data-i="${i}">${esc(x.n)}<small class="num">${x.s}〜${x.e}</small></button>`).join('')}<button type="button" class="chip" aria-pressed="${!!b.free}" data-a="bFree">自由に入力<small>時間を自分で決める</small></button></div>
    <div class="two" ${b.free ? '' : 'hidden'}><label class="f"><span>開始</span><input id="b-s" type="time" data-b="s" value="${b.s}"></label><label class="f"><span>終了</span><input id="b-e" type="time" data-b="e" value="${b.e}"></label></div><p class="note bad" id="b-ng" ${bulkNg() ? '' : 'hidden'}>終了は、開始より後の時間にしてください。</p>
    <h3 class="step">学校を選ぶ</h3><div class="chips">${vs.map(v => `<button type="button" class="chip" aria-pressed="${v.id === b.venueId}" data-a="bVenue" data-id="${v.id}">${esc(place(v))}</button>`).join('')}</div>${all.length > 7 ? `<button type="button" class="lt" data-a="bMore">${few ? `ほかの学校を見る(${all.length - vs.length}校)` : 'よく使う学校だけにする'}</button>` : ''}
    <h3 class="step">参加費</h3><div class="feein"><input id="b-fee" type="number" inputmode="numeric" min="0" max="100000" data-b="fee" aria-label="参加費" value="${esc(b.fee)}"><span>円</span><label class="chk"><input id="b-event" type="checkbox" data-b="event" ${b.event ? 'checked' : ''}>大会にする</label></div>
    ${b.items.some(x => x.cur) ? '<div class="stack"><button type="button" class="btn line" data-a="bNext">時間や学校がちがう日も作る</button></div><p class="sub" style="margin-top:8px">ここまでの分は残ります。カレンダーに戻って、次の日にちを選びます。</p>' : ''}`;
}
function bulkList() {
  const b = S.bulk, t = x => { const k = slotList().find(y => y.s === x.start && y.e === x.end); return `${k ? esc(k.n) + ' ' : ''}<span class="num">${x.start}〜${x.end}</span>`; };
  return `${b.gone ? `<div class="note gone"><span>${mdw(b.gone.date)} ${esc(place(bulkVenue(b.gone.venueId)))} を消しました</span><button type="button" class="btn line s" data-a="bUndo">元に戻す</button></div>` : ''}<h3 class="step" style="border:0;margin-top:0;padding-top:4px">作る練習 <span class="num">${b.items.length}</span>件<small>まだ作られていません</small></h3>
    ${b.items.map((x, i) => { const ng = bulkIssue(x); return `<div class="bi ${ng ? 'ng' : ''}"><b class="bd">${mdw(x.date)}</b><p>${t(x)}</p><p><b>${esc(place(bulkVenue(x.venueId)))}</b></p><p class="sub">定員 ${esc(x.capacity)}人　${esc(x.fee)}円${x.event ? '　大会' : ''}</p><p class="sub cutt">${cutText(x)}</p>${ng ? `<p class="due">${ng}</p>` : ''}<div class="two"><button type="button" class="btn line s" data-a="bEdit" data-i="${i}" aria-label="${md(x.date)}を直す">直す</button><button type="button" class="btn lbad s" data-a="bDel" data-i="${i}" aria-label="${md(x.date)}を消す">消す</button></div></div>`; }).join('') || '<p class="note">作る練習はありません。</p>'}
    <div class="stack"><button type="button" class="btn line" data-a="bNext">${icon('plus')}ほかの日も足す</button></div>
    ${b.items.length ? `<h3 class="step">全部に共通</h3><label class="f"><span>募集開始<small>空欄ならすぐ</small></span><input id="b-openAt" type="datetime-local" data-b="openAt" value="${b.openAt}"></label>
    <label class="f"><span>最低開催人数</span><input id="b-min" type="number" inputmode="numeric" min="1" max="200" data-b="min" value="${esc(b.min)}"></label>${cutHtml()}
    <label class="f"><span>連絡事項<small>任意</small></span><textarea id="b-note" data-b="note" maxlength="500" placeholder="持ち物、集合場所など">${esc(b.note)}</textarea></label>
    <button type="button" class="lt" data-a="bClear">全部消して、最初からやり直す</button>` : ''}`;
}
const cutFields = (at, keep) => `<h3 class="h">人数が足りないとき</h3><label class="f"><span>中止にする日時<small>この時に足りなければ、自動で中止になります</small></span><input id="f-decideAt" name="decideAt" type="datetime-local" value="${esc((at || '').replace(' ', 'T'))}" ${keep ? 'disabled' : ''}></label><label class="chk"><input id="f-keep" type="checkbox" name="keep" data-c="keep" ${keep ? 'checked' : ''}><span>中止にしない<small>人数が足りなくても開催します</small></span></label>`;
const bulkEdit = (x, i) => `<form data-f="bEdit" data-i="${i}" data-cut="${x.cut ? '' : bulkCut(x).at || ''}"><h3 class="step" style="border:0;margin-top:0;padding-top:4px">${mdw(x.date)} を直す</h3>${fld('開催日', 'date', 'date', x.date, `required min="${today()}"`)}<div class="chips" style="margin-top:14px">${slotList().map((k, n) => `<button type="button" class="chip" data-a="eSlot" data-i="${n}">${esc(k.n)}<small class="num">${k.s}〜${k.e}</small></button>`).join('')}</div><div class="two">${fld('開始', 'start', 'time', x.start, 'required')}${fld('終了', 'end', 'time', x.end, 'required')}</div>
    <label class="f"><span>学校</span><select id="f-venueId" name="venueId" data-c="bven" required>${venueList().map(v => `<option value="${v.id}" ${v.id === x.venueId ? 'selected' : ''}>${esc(place(v))}</option>`).join('')}</select></label>
    <div class="two">${fld('定員', 'capacity', 'number', x.capacity, 'required min="1" max="200" inputmode="numeric"')}${fld('参加費(円)', 'fee', 'number', x.fee, 'required min="0" max="100000" inputmode="numeric"')}</div><label class="chk"><input id="f-event" type="checkbox" name="event" ${x.event ? 'checked' : ''}>大会にする</label>${(c => cutFields(c.at, c.keep))(bulkCut(x))}
    <p class="err" role="alert"></p><div class="stack"><button class="btn">この内容にする</button><button type="button" class="btn line" data-a="bList">直さずに戻る</button></div></form>`;

function viewGate() {
  if (S.bye) return `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span></div><h1>退会の手続きが終わりました</h1><p>一緒に練習できて楽しかったです。ありがとうございました。</p></header><div class="body"><p class="note">LINEグループは、お手数ですがご自分で退出してください。</p></div></div>`;
  const s = S.me.status, T = {
    left: ['また参加しますか?', 'もう一度申請すると、管理者が確認します。'],
    new: ['参加申請', '管理者が確認したあと、練習に申し込めるようになります。'], pending: ['承認をお待ちください', `${esc(S.me.name)} さんの申請を受け付けました。管理者が確認しています。`],
    suspended: ['現在、利用が停止されています', '再開については管理者に連絡してください。'], rejected: ['参加申請は承認されませんでした', '心当たりがない場合は管理者に連絡してください。'] }[s];
  return `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span></div><h1>${T[0]}</h1><p>${T[1]}</p></header><div class="body">${s === 'new' || s === 'left' ? `<form data-f="apply"><p class="sub">LINE「${esc(S.me.lineName)}」でログインしています</p>
    <label class="f"><span>お名前<small>名前とLINEのアイコンが、参加者の一覧に出ます。ニックネームでも可</small></span><input id="ap-name" name="name" value="${esc(S.me.name)}" required maxlength="30" autocomplete="name"></label><label class="f"><span>メールアドレス<small>任意。キャンセル待ちの順番が来たときなどに届きます</small></span><input id="ap-mail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="100"></label><label class="f"><span>ひとこと<small>任意</small></span><textarea id="ap-msg" name="message" maxlength="200" placeholder="紹介者のお名前、経験年数など"></textarea></label><p class="err" role="alert"></p><div class="stack"><button class="btn">参加を申請する</button></div></form>`
    : `${S.me.reason ? `<p class="note bad">理由: ${esc(S.me.reason)}</p>` : ''}<div class="stack"><button class="btn line" data-a="recheck">最新の状態を確認する</button></div>`}</div></div>`;
}

/** ホーム画面に置くときの案内。ブラウザで開いたときに出す */
function viewHome() {
  const ua = navigator.userAgent, and = /Android/.test(ua), crm = /CriOS/.test(ua), sh = `<svg class="i shr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500v10h13v-10H17"/></svg>`;
  closeSheet();
  app.innerHTML = `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>CCB 練習募集</span></div><h1>ホーム画面に置く</h1></header><div class="body"><ol class="hm">${(and
    ? ['右上の<b>「︙」</b>を押します。', '<b>「ホーム画面に追加」</b>を押します。', '<b>「追加」</b>を押します。']
    : [`<b>共有ボタン</b> ${sh} を押します。${crm ? '画面の上のほうにあります。' : '見つからないときは、画面の下の「…」の中にあります。'}`, '下になぞって、<b>「ホーム画面に追加」</b>を押します。', '<b>「追加」</b>を押します。']).map(x => `<li>${x}</li>`).join('')}</ol><p class="note">終わったら、ホーム画面の「CCB」のアイコンから開いてください。</p><div class="stack"><button class="btn line" data-a="homeDone">このままアプリを使う</button></div></div></div>`;
}
/** LINEの外で開いて、まだログインしていないとき */
const viewWeb = () => `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>CCB 練習募集</span></div><h1>ログイン</h1><p>一度ログインすると、30日間はすぐに開きます。</p></header><div class="body"><p class="err" role="alert"></p><div class="stack"><button class="btn" data-a="webLogin">LINEでログイン</button><a class="btn line" href="${appUrl().trim()}">LINEアプリの中で開く</a></div><p class="sub" style="margin-top:16px">うまくログインできないときは、「LINEアプリの中で開く」を押してください。</p></div></div>`;

function render() {
  if (S.me.status !== 'active') { app.innerHTML = viewGate(); return; }
  if (S.tab === 'alien' && !alShown()) S.tab = 'me';
  const tabs = [['list', '練習', 'list'], ...(alShown() ? [['alien', '宇宙人', 'ufo']] : []), ['me', 'マイページ', 'me'], ['help', '使い方', 'help']].concat(S.me.admin ? [['admin', '管理', 'tool']] : S.me.staff ? [['staff', '運営', 'staff']] : []);
  const x = S.inbox, pend = x ? x.offers.length + x.guests + x.members : 0;
  app.innerHTML = `<main>${{ list: viewList, help: viewHelp, me: viewMe, admin: viewAdmin, staff: viewStaff, alien: viewAlien }[S.tab]()}</main><nav class="tab ${tabs.length > 4 ? 't5' : ''}" aria-label="メニュー"><div>${tabs.map(([k, l, i]) => `<button data-a="tab" data-k="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${icon(i)}${l}${k === 'admin' && pend ? `<span class="dot num">${pend}</span>` : ''}</button>`).join('')}</div></nav>`;
}

/* ---------- 下から出る画面 ---------- */
let lastFocus;
/** opt.h=見出しのHTML、opt.foot=画面の下に固定するボタン */
/** opt.up=×を押したときに戻る先の操作。なければ閉じる */
function openSheet(title, body, opt = {}) {
  $('#toast').classList.remove('on');
  const again = !!layer.innerHTML; if (!again) lastFocus = document.activeElement;
  layer.innerHTML = `<div class="back ${again ? 'still' : ''}" data-a="backdrop" data-up="${opt.up || ''}"><div class="sheet ${opt.cls || ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h2>${opt.h || esc(title)}</h2><button class="ib xb" data-a="${opt.up || 'close'}" aria-label="${opt.up ? '前の画面に戻る' : '閉じる'}">${icon('x')}</button></header>${body}${opt.foot ? `<div class="foot">${opt.foot}</div>` : ''}</div></div>`;
  document.body.style.overflow = 'hidden'; $('.sheet').focus();
}
function closeSheet() { const re = $('#rcp') && S.tab === 'list'; layer.innerHTML = ''; if (re) render(); /* 受付の結果を一覧に出す */ S.pid = null; document.body.style.overflow = ''; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); const bk = S.backTo; S.backTo = ''; if (bk) A[bk](); }
/** 重要な操作の前の確認。opt.reason=true で理由の入力欄を出す */
function ask(title, body, label, cls, run, opt = {}) {
  S.run = run;
  openSheet(title, `${body}${opt.reason ? `<label class="f"><span>${opt.reason}<small>任意</small></span><input id="ask-reason" name="reason" maxlength="200"></label>` : ''}<p class="err" role="alert"></p><div class="stack"><button class="btn ${cls}" data-a="run">${label}</button><button class="btn line" data-a="${opt.to || (opt.back ? 'aDetail' : 'close')}" data-id="${opt.back || ''}">戻る</button></div>`, { up: opt.to });
}
const memo = p => `${p.phase === 'before' ? `<h3 class="h">募集開始</h3><p>${dt(p.openAt)}</p>` : ''}${p.note ? `<h3 class="h">連絡事項</h3><p class="memo">${esc(p.note)}</p>` : ''}`;
const brief = p => `<div class="note bf"><b class="pl">${esc(place(p))}</b>${when(p)}</div>`;
/** だれが入って、だれがキャンセルしたか。練習を開いたときだけ読み込む。みんなに見える */
const HK = { in: '参加', up: '待ち→参加', out: 'キャンセル', rm: '取り消し' };
function histHtml(id) {
  const l = (S.hist || {})[id]; if (!l) return loading; if (l === 'x') return '<p class="sub">読み込めませんでした。開き直してください。</p>';
  return l.map(x => `<div class="hv"><em class="${x.k}">${HK[x.k]}</em><span><b>${esc(x.n)}さん</b><small>${dt(x.at)}</small></span></div>`).join('') || '<p class="sub">まだありません。</p>';
}
async function histLoad(id) {
  try { S.hist = { ...S.hist, [id]: (await call('history', { id })).list }; } catch (e) { S.hist = { ...S.hist, [id]: 'x' }; }
  const e = $('#hist'); if (e && e.dataset.id === id) e.innerHTML = histHtml(id);
}
/** 当日の運営(受付と参加費の担当)。決まっていないことは、運営の人にだけ出す。管理者が参加する日は、その人を出す */
function hostBox(p) {
  const h = p.hosts; if (!h || p.phase === 'cancelled') return ''; const me = h.list.some(x => x.me) && !h.auto, on = p.phase !== 'finished', st = S.me.staff && on;
  if (!h.list.length && !S.me.staff) return '';
  return `<div class="hst_"><h3 class="h">当日の運営</h3>${h.list.map(x => `<div class="hs1">${avatar(x)}<b>${esc(x.name)}さん</b></div>`).join('') || '<p class="note warn">まだ決まっていません。運営の人だけに見えています。</p>'}${h.list.length ? '<p class="sub">受付と参加費の担当です。わからないことは、この人に聞いてください。</p>' : ''}${st && me ? `<button class="btn line s gb" data-a="hostMe" data-id="${p.id}">運営をやめる</button>` : st && (h.auto || h.list.length < 2) ? `<button class="btn line s gb" data-a="hostMe" data-id="${p.id}" data-on="1">私がやります</button>` : ''}${S.me.admin ? `<button class="btn line s gb" data-a="hostPick" data-id="${p.id}">運営の人を選ぶ</button>` : ''}</div>`;
}
/** 上から「どこ・いつ・いくら」→ 状況 → 人 → 連絡事項 → 地図。申し込みのボタンは下に固定 */
/** Googleカレンダーの「予定を追加」画面。日時・場所を入れた状態で開く(保存は本人が押す) */
function gcalUrl(p) {
  const t = h => p.date.replace(/-/g, '') + 'T' + h.replace(':', '') + '00', app = appUrl().trim();
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${S.me.circle}${p.event ? ' 大会' : ''} ${place(p)}`, dates: `${t(p.start)}/${t(p.end)}`, ctz: 'Asia/Tokyo', location: p.address || p.school, details: [`参加費 ${p.fee}円`, p.note, app && `練習の確認やキャンセルは、アプリから\n${app}`].filter(Boolean).join('\n\n') });
}
const gcalBox = p => (p.my === 'confirmed' && live(p) ? `<div class="gc"><button class="btn line s" data-a="gcal" data-id="${p.id}">${icon('cal')}Googleカレンダーに追加</button><p class="sub">キャンセルや中止になっても、カレンダーの予定は自動では消えません。</p></div>` : '');
function sheetDetail(p) {
  S.pid = p.id;
  const off = p.phase === 'cancelled';
  openSheet(place(p), `<div class="summ ${off ? 'off' : ''}">${evb(p)}${when(p)}${titled(p) ? `<span class="v">${esc(titled(p))}</span>` : ''}<div class="tags">${phaseTag(p)}${heldTag(p)}${waitTag(p)}${myTag(p)}${parkTag(p)}</div>${off ? `<p style="margin-top:8px">この練習は中止になりました。${p.reason ? `<br>理由: ${esc(p.reason)}` : ''}</p>` : shortOf(p)}</div>${gcalBox(p)}${desk(p) ? '<section id="rcp"></section>' : ''}${offerBox(p)}${hostBox(p)}
    ${off ? '' : `<h3 class="h">参加 <span class="num">${p.people.length}</span>${live(p) && p.capacity - p.count - p.offered > 0 ? `<small>あと${p.capacity - p.count - p.offered}人入れます</small>` : ''}</h3>${p.people.length ? names(p.people, 0, p.id) + (p.people.some(x => x.id) ? `<p class="sub lh">ほかの人が遅れるときは、その人のアイコンを押します。</p>` : '') + lateBox(p) : '<p class="sub">まだいません。最初の1人になりませんか?</p>'}
    ${p.myGuests.map(g => `<div class="man"><span><span class="sub">自分のゲスト</span><br><b>${esc(g.name)}</b></span><span class="ops">${tag(g.state === 'confirmed' ? 'confirmed' : 'waiting', GST[g.state])}${live(p) ? `<button class="ib" data-a="askGuestOff" data-g="${g.id}" data-n="${esc(g.name)}" data-id="${p.id}" aria-label="${esc(g.name)}さんを取り消す">${icon('x')}</button>` : ''}</span></div>`).join('')}
    ${p.phase === 'open' && !S.rule.limited && p.myGuests.length < S.guestMax ? `<button class="btn line s gb" data-a="guestForm" data-id="${p.id}">${icon('plus')}ゲストを申請する</button>` : ''}
    ${p.queue.length ? `<h3 class="h">キャンセル待ち <span class="num">${p.queue.length}</span></h3>${names(p.queue, 1)}` : ''}`}
    <details class="rec hsd" data-id="${p.id}"><summary>履歴<small>参加とキャンセル</small></summary><div id="hist" data-id="${p.id}"></div></details>
    ${S.me.staff && p.left.length ? `<h3 class="h">キャンセルした人 <span class="num">${p.left.length}</span></h3><p class="sub">管理者と運営スタッフだけに見えます。</p>${p.left.map(x => `<div class="cl">${avatar(x, 1)}<div><b>${esc(x.name)}</b>${x.guest ? tag('', 'ゲスト') : ''}${x.sameDay ? tag('cancelled', '当日') : ''}<p>${x.reason ? esc(x.reason) : '<span class="sub">理由は答えていません</span>'}</p></div></div>`).join('')}` : ''}
    ${memo(p)}<h3 class="h" id="map">地図${p.ward ? `<small>${esc(p.ward)}</small>` : ''}</h3>${p.address && p.address !== p.school ? `<p class="sub">${esc(p.address)}</p>` : ''}${mapBox(p)}${live(p) ? `<div class="stack">${share('この練習をLINEで送る', `${head(p)}\n${p.room ? `あと${p.capacity - p.count - p.offered}人参加できます` : 'キャンセル待ちを受け付けています'}`)}</div>` : ''}${S.me.admin ? admBox(p) : ''}`,
  { h: `<button class="ttl" data-a="toMap" aria-label="${esc(place(p))} 地図を見る">${esc(place(p))}${icon('pin')}</button>`, foot: actionBtn(p) });
  if (desk(p)) loadDesk();
  $('.hsd').ontoggle = e => { if (e.target.open) { $('#hist').innerHTML = histHtml(p.id); histLoad(p.id); } }; // 最初は閉じておき、開いたときに読み込む
}
/** みんなと同じ画面の下に、管理者だけに出す */
function admBox(p) {
  const off = p.phase === 'cancelled', began = ['ongoing', 'finished'].includes(p.phase);
  return `<section class="admz"><h3>管理者の操作</h3>${p.autoOff ? `<div class="offer"><b>人数不足で自動中止になりました</b><p>参加予定だった人へ知らせてください。開催に変えることもできます。</p><div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。\n理由: ${p.reason}`, '')}<button class="btn line" data-a="askHold">中止を取り消して開催する</button></div></div>`
    : live(p) && p.decision !== 'held' && p.count < p.min ? `<div class="offer"><b>あと${p.min - p.count}人で開催</b><p>${p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています。足りなければ' : `${hm(p.decideAt)} までに集まらなければ、`}自動で中止になります。</p><button class="btn line" data-a="askHold">人数に関わらず開催する</button></div>` : ''}
    <p class="err" role="alert"></p><div class="stack">${live(p) && p.decision === 'held' ? share('LINEで開催を知らせる', `${head(p)}\n開催が決まりました。参加${p.count}人`) : ''}${off ? '' : `<button class="btn line" data-a="editPractice" data-id="${p.id}">練習内容を編集</button>`}<button class="btn line" data-a="partsOpen">${off ? '参加していた人を見る' : began ? '参加者を直す・来なかった人' : '参加者を直す'}</button><div id="parts" hidden></div><div class="two">${off || p.phase === 'finished' ? '' : '<button class="btn lbad" data-a="askOff">中止にする</button>'}<button class="btn lbad" data-a="askDel">削除する</button></div></div></section>`;
}
const needAdmin = async () => { if (!S.admin) S.admin = await call('admin.load'); };
async function openParts() {
  const id = S.pid, [, d] = await Promise.all([needAdmin(), call('admin.participants', { id })]);
  S.parts = d;
  if (S.pid === id && $('#parts')) { $('#parts').hidden = false; drawParts(find(id)); }
}
/** 操作のあと、同じ練習を開き直す */
async function sheetAdmin(id, parts) {
  let p = find(id);
  if (!p) p = S.extra[id] = await call('practice', { id });
  sheetDetail(p);
  if (parts) { await openParts(); $('.admz').scrollIntoView({ block: 'start' }); }
}
function drawParts(p) {
  const d = S.parts, box = $('#parts'); if (!box) return;
  const on = p.phase !== 'cancelled', began = ['ongoing', 'finished'].includes(p.phase), used = new Set([...d.confirmed, ...d.waiting].map(x => x.memberId));
  const cand = S.admin.members.filter(m => m.status === 'active' && (!used.has(m.id) || d.waiting.some(w => w.memberId === m.id)));
  const rm = m => (on ? `<button class="ib" data-a="askRemove" data-e="${m.entryId || ''}" data-w="${m.waitId || ''}" data-n="${esc(m.name)}" aria-label="${esc(m.name)}さんを取り消す">${icon('x')}</button>` : '');
  box.innerHTML = `${began && on && d.confirmed.length ? '<p class="note">来なかった人がいたら印を付けてください。当日キャンセルと同じく数えます。</p>' : ''}<h3 style="margin-top:20px">参加者 <span class="num">${d.confirmed.length}</span>人</h3>${d.confirmed.map(m => `<div class="man"><span><b>${esc(m.name)}</b>${m.arrived || m.paid ? `<br><span class="sub">${[m.arrived && '来た', { cash: '現金', ticket: 'チケット' }[m.paid]].filter(Boolean).join('、')}</span>` : ''}</span><span class="ops">${m.guest ? tag('', 'ゲスト') : ''}${on && began ? `<button class="btn ${m.noshow ? 'bad' : 'line'} s" data-a="noshow" aria-pressed="${m.noshow}" data-e="${m.entryId}" data-on="${m.noshow ? '' : 1}">${m.noshow ? icon('check') : ''}来なかった</button>` : rm(m)}</span></div>`).join('') || '<p class="sub">まだ参加者はいません。</p>'}
    ${d.waiting.length ? `<h3 style="margin-top:24px">キャンセル待ち <span class="num">${d.waiting.length}</span>人</h3>${d.waiting.map((m, i) => `<div class="man"><span><b><span class="num">${i + 1}.</span> ${esc(m.name)}</b>${m.guest ? ' <span class="sub">ゲスト</span>' : ''}${m.until ? `<br><span class="sub">返事待ち ${hm(m.until)}まで</span>` : ''}</span><span class="ops">${on && !m.until && i && !d.waiting[i - 1].until ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="up" aria-label="${esc(m.name)}さんを1つ上へ">${icon('up')}</button>` : ''}${on && !m.until && i < d.waiting.length - 1 ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="down" aria-label="${esc(m.name)}さんを1つ下へ">${icon('down')}</button>` : ''}${rm(m)}</span></div>`).join('')}` : ''}
    ${d.cancelled.length ? `<h3 style="margin-top:24px">不参加 <span class="num">${d.cancelled.length}</span>件</h3>${d.cancelled.map(c => `<div class="man"><span><b>${esc(c.name)}</b><br><span class="sub">${dt(c.at)}${c.reason ? ' ' + esc(c.reason) : ''}</span></span>${c.type === 'same_day' ? tag('cancelled', '当日キャンセル') : `<span class="sub">${CTYPE[c.type]}</span>`}</div>`).join('')}` : ''}
    ${on && cand.length ? `<label class="f"><span>参加者を追加<small>電話などで連絡を受けたとき</small></span><select id="add-m"><option value="">メンバーを選ぶ</option>${cand.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="addMember">参加確定にする</button></div>` : ''}`;
}
const fld = (label, name, type, val, x = '', small = '') => `<label class="f"><span>${label}${small ? `<small>${small}</small>` : ''}</span><input id="f-${name}" name="${name}" type="${type}" value="${esc(val)}" ${x}></label>`;
function sheetPractice(id) {
  const d = S.admin, p = d.practices.find(x => x.id === id), known = d.venues.some(v => v.id === p.venueId), local = s => (s || '').replace(' ', 'T');
  openSheet('練習を編集', `<form data-f="practice" data-id="${id}">${fld('開催日', 'date', 'date', p.date, 'required')}<div class="chips" style="margin-top:14px">${slotList().map((x, i) => `<button type="button" class="chip" data-a="eSlot" data-i="${i}">${esc(x.n)}<small class="num">${x.s}〜${x.e}</small></button>`).join('')}</div><div class="two">${fld('開始', 'start', 'time', p.start, 'required')}${fld('終了', 'end', 'time', p.end, 'required')}</div>
    <label class="f"><span>学校</span><select id="f-venueId" name="venueId" required>${known ? '' : `<option value="${esc(p.venueId)}">${esc(place(p))}</option>`}${venueList().map(v => `<option value="${v.id}" ${v.id === p.venueId ? 'selected' : ''}>${esc(place(v))}</option>`).join('')}</select></label>
    <div class="two">${fld('定員', 'capacity', 'number', p.capacity, 'required min="1" max="200" inputmode="numeric"')}${fld('最低人数', 'min', 'number', p.min, 'required min="1" max="200" inputmode="numeric"')}</div>${fld('参加費(円)', 'fee', 'number', p.fee, 'required min="0" max="100000" inputmode="numeric"')}<label class="chk"><input id="f-event" type="checkbox" name="event" ${p.event ? 'checked' : ''}>大会にする</label>${fld('募集開始', 'openAt', 'datetime-local', local(p.openAt), '', '空欄ならすぐ')}${cutFields(p.keep ? '' : p.decideAt, p.keep)}
    <label class="f"><span>連絡事項<small>任意</small></span><textarea id="f-note" name="note" maxlength="500" placeholder="持ち物、集合場所など">${esc(p.note)}</textarea></label><p class="err" role="alert"></p><div class="stack"><button class="btn">変更を保存</button></div></form>`);
}
function sheetDel() {
  const l = S.admin.practices, row = p => `<label class="dl"><input type="checkbox" data-c="del" value="${p.id}" id="dl-${p.id}" ${S.del.has(p.id) ? 'checked' : ''}>${dateBox(p.date)}<span><b class="pl">${esc(place(p))}</b>${chip(p.start + '〜' + p.end)}<span class="sub" style="display:block">${p.phase === 'cancelled' ? '中止' : `参加${p.count}人${p.waiting ? `　待ち${p.waiting}人` : ''}`}</span></span></label>`;
  const up = l.filter(p => p.phase !== 'finished' && p.date >= today()), past = l.filter(p => !up.includes(p)).reverse();
  openSheet('練習をまとめて削除', `<p class="sub">消す練習に印を付けてください。参加やキャンセルの履歴は残ります。</p>${up.length ? `<div class="stack"><button class="btn line s" data-a="delAll" style="width:100%">全部選ぶ・外す</button></div>${up.map(row).join('')}` : empty('cal', 'これからの練習はありません。')}${past.length ? `<details class="rec"><summary>終わった練習(${past.length}件)</summary>${past.map(row).join('')}</details>` : ''}`, { foot: '<button class="btn bad" data-a="askDelMany" id="delgo"></button>' });
  delCount();
}
const delCount = () => { const b = $('#delgo'); if (b) { b.disabled = !S.del.size; b.textContent = S.del.size ? `${S.del.size}件を削除する` : '練習を選んでください'; } };
/** 1件でもまとめてでも、消す前に同じ確認を出す */
function askDelete(ids, back) {
  const l = ids.map(id => (S.admin && S.admin.practices.find(p => p.id === id)) || find(id)), hit = l.filter(p => !['cancelled', 'finished'].includes(p.phase) && p.count + p.waiting);
  ask(l.length === 1 ? 'この練習を削除しますか?' : `${l.length}件の練習を削除しますか?`, `${l.length === 1 ? brief(l[0]) : `<p class="note memo">${l.slice().sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1)).map(p => `${mdw(p.date)} ${p.start} ${esc(place(p))}`).join('\n')}</p>`}${hit.length ? `<p class="note bad strong"><b>${l.length === 1 ? '申し込んでいる人がいます' : `${hit.length}件に、申し込んでいる人がいます`}</b><br>メールを登録している人には、中止のお知らせを送ります。</p>` : ''}<p class="note">一覧とカレンダーから消え、元に戻せません。参加とキャンセルの履歴は残ります。</p>`, '削除する', 'bad', async () => {
    const why = val('ask-reason'); await call('admin.bulkDelete', { ids, reason: why }); S.del = new Set(); ids.forEach(id => delete S.extra[id]); await refreshAdmin();
    if (hit.length) openSheet('削除しました', `<p>メールを登録していない人にも伝わるように、LINEグループでも知らせてください。</p><div class="stack">${share('LINEで中止を知らせる', `【${S.me.circle}】次の練習は中止になりました。\n${hit.map(p => `${mdw(p.date)} ${p.start} ${place(p)}`).join('\n')}${why ? `\n理由: ${why}` : ''}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    else { closeSheet(); toast(`${l.length}件を削除しました`); }
  }, { ...(hit.length ? { reason: '中止の理由' } : {}), back });
}
function sheetVenue(id) {
  const v = id ? S.admin.venues.find(x => x.id === id) : {};
  openSheet(id ? '会場を編集' : '会場を追加', `<form data-f="venue" data-id="${id || ''}">${fld('学校名', 'school', 'text', v.school, 'required maxlength="60"')}${fld('定員', 'capacity', 'number', v.capacity || S.admin.settings.defaultCapacity, 'required min="1" max="200" inputmode="numeric"', '練習を作るとき、この人数が入ります')}${fld('住所', 'address', 'text', v.address === v.school ? '' : v.address, 'maxlength="200"', '空欄なら学校名で地図を出します')}${fld('区', 'ward', 'text', v.ward, 'maxlength="8" placeholder="例: 西区"', '空欄なら、住所から自動で入れます')}${fld('カレンダーに出す短い名前', 'short', 'text', v.short, `maxlength="6" placeholder="${esc(v.auto || '例: 発寒小')}"`, '空欄なら自動で短くします')}<label class="chk"><input id="f-noParking" type="checkbox" name="noParking" ${v.noParking ? 'checked' : ''}>駐車場なし</label><p class="err" role="alert"></p><div class="stack"><button class="btn">${id ? '変更を保存' : '会場を登録'}</button>${id ? `<button type="button" class="btn lbad" data-a="askArchive" data-id="${id}">一覧から外す</button>` : ''}</div></form>`);
}
function sheetMember(id) {
  const m = S.admin.members.find(x => x.id === id), b = (op, l, c) => `<button class="btn ${c}" data-a="askMember" data-id="${id}" data-op="${op}">${l}</button>`;
  openSheet(m.name, `<div class="me" style="padding:0 0 16px">${avatar(m)}<div><div class="tags">${tag(m.status === 'active' ? 'confirmed' : m.status === 'suspended' ? 'cancelled' : m.status === 'left' ? 'off' : 'waiting', MSTAT[m.status])}${m.leader ? tag('', '代表') : ''}${m.dev ? tag('', '開発者') : m.admin ? tag('', '管理者') : m.staff ? tag('', '運営スタッフ') : ''}</div><span class="sub">LINE: ${esc(m.lineName)}${m.email ? `<br>${esc(m.email)}` : ''}<br>${m.joinedAt ? `${dy(m.joinedAt)} 入会` : `${dt(m.appliedAt)} 申請`}</span></div></div>
    ${m.message ? `<p class="note">${esc(m.message)}</p>` : ''}${m.reason ? `<p class="note bad">理由: ${esc(m.reason)}</p>` : ''}
    ${m.returning ? '<p class="note">以前に利用していた人です。前の記録を引き継いでいます。</p>' : ''}${m.rule.limited ? `<p class="note warn"><b>当日参加のみ</b>(${m.rule.manual ? '管理者が設定' : `当日キャンセル${m.rule.recent}回`})<br>${md(m.rule.until)}に自動で戻ります。</p>` : ''}
    ${m.years && Object.keys(m.years).length ? `<h3 class="h">年ごとの回数</h3><table class="yt"><tr><th></th><th>参加</th><th>キャンセル</th><th>当日</th><th>ゲスト</th></tr>${Object.keys(m.years).sort().reverse().map(y => [`${y}年`, m.years[y]]).concat([['累計', sumCnt(m.years)]]).map(([t, c]) => `<tr><th>${t}</th><td>${c.joined}</td><td>${c.cancels}</td><td>${c.sameDay}</td><td>${c.guests || 0}</td></tr>`).join('')}</table>` : ''}
    ${m.status === 'pending' && !m.returning ? '' : `<div id="mrec">${loading}</div>`}
    <div class="stack">${{ pending: b('approve', '承認する', '') + b('reject', '承認しない', 'lbad'), rejected: b('approve', '承認する', ''), suspended: b('restore', '利用停止を解除', ''),
      active: `<button class="btn line" data-a="askLimit" data-id="${id}">${m.rule.limited ? '当日参加のみを解除' : '当日参加のみにする'}</button>${m.admin ? '' : `<button class="btn line" data-a="askStaff" data-id="${id}">${m.staff ? '運営スタッフから外す' : '運営スタッフにする'}</button>`}${m.admin ? `<button class="btn line" data-a="askLeader" data-id="${id}">${m.leader ? 'サークルの代表から外す' : 'サークルの代表にする'}</button>` : ''}${m.dev ? '<p class="note"><b>このアプリの開発者です。</b><br>管理者から外すこと、利用の停止、退会はできません。</p>' : `<button class="btn line" data-a="askAdmin" data-id="${id}">${m.admin ? '管理者から外す' : '管理者にする'}</button>`}${m.admin ? '' : b('suspend', '利用を停止', 'lbad') + `<button class="btn lbad" data-a="askLeave" data-id="${id}">退会にする</button>`}`, left: '' }[m.status]}</div>`);
  if (m.status !== 'pending' || m.returning) call('admin.detail', { memberId: id }).then(drawRec, e => { if ($('#mrec')) $('#mrec').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; });
}
/** 直近の回数を上に、その下に月ごとの一覧 */
function drawRec(d) {
  const box = $('#mrec'); if (!box) return;
  const period = d.days % 30 ? `${d.days}日` : `${d.days / 30}か月`, months = [...new Set(d.list.map(x => x.date.slice(0, 7)))];
  box.innerHTML = `<h3 class="h">参加の記録</h3><p class="sub">最近${period}</p><dl class="cnt"><div><dt>参加</dt><dd class="num">${d.joined}</dd></div><div class="${d.sameDay ? 'hot' : ''}"><dt>当日<br>キャンセル</dt><dd class="num">${d.sameDay}</dd></div><div class="${d.noshow ? 'hot' : ''}"><dt>来なかった</dt><dd class="num">${d.noshow}</dd></div></dl>
    ${months.map(k => `<h4>${+k.slice(0, 4)}年${+k.slice(5)}月</h4>${d.list.filter(x => x.date.startsWith(k)).map(x => `<div class="man"><span><b>${mdw(x.date)}</b> <span class="sub">${esc(x.title)}</span>${x.reason ? `<br><span class="sub">${esc(x.reason)}</span>` : ''}</span><span class="ops">${x.type === 'same_day' && !x.excused ? tag('cancelled', '当日キャンセル') : x.type === 'noshow' ? tag('cancelled', '来なかった') : x.type === 'joined' ? tag('held', '参加') : `<span class="sub">${CTYPE[x.type]}</span>`}</span>${x.type === 'same_day' ? `<button class="lt sm" data-a="excuse" data-c="${x.cancelId}" data-on="${x.excused ? '' : 1}">${x.excused ? '数えていません。数えるように戻す' : '急病などのため、回数に数えない'}</button>` : ''}</div>`).join('')}`).join('') || '<p class="sub">まだ記録はありません。</p>'}`;
}

/** 手動で中止にする理由。Google側の OFF_KINDS とそろえる */
const OFFK = { lack: '人数不足', gym: '体育館の都合', weather: '天気', staff: '代表・運営の都合', other: 'その他' };
/* ---------- 記録と統計(管理者だけ) ---------- */
/* S.sr = { d: Googleから届いた記録, tab, sub, year, v: 会場, who: 人, id: 開いている練習 }。集計とヒントは、ここで作る */
const srAvg = l => (l.length ? l.reduce((a, x) => a + x, 0) / l.length : 0), srN = x => (Math.round(x * 10) / 10).toLocaleString(), srPct = l => Math.round(srAvg(l.map(p => Math.min(1, p.n / p.cap))) * 100), srYen = n => `${n.toLocaleString()}円`;
const srMin = m => (m < 60 ? `${m}分` : m < 1440 ? `${Math.round(m / 60)}時間` : `${Math.floor(m / 1440)}日${Math.round(m % 1440 / 60) ? `と${Math.round(m % 1440 / 60)}時間` : ''}`);
const srIn = d => S.sr.year === 'all' || d.startsWith(S.sr.year);
const srBy = (l, f) => { const m = new Map(); l.forEach(x => { const k = f(x); if (k !== '' && k !== undefined) m.set(k, (m.get(k) || []).concat([x])); }); return [...m]; };
const srTiles = l => `<dl class="cnt">${l.map(([t, n, u]) => `<div><dt>${t}</dt><dd class="num">${n}<small>${u}</small></dd></div>`).join('')}</dl>`;
/** 横の棒。max を渡さなければ、いちばん大きいものを端まで伸ばす */
const srBars = (l, u, max) => { const m = max || Math.max(...l.map(x => x[1]), 1); return l.length ? l.map(([n, v, note]) => `<div class="hbr"><span>${esc(n)}</span><i><u style="width:${v / m * 100}%"></u></i><b class="num">${typeof v === 'number' ? srN(v) : v}${u}</b>${note ? `<small>${note}</small>` : ''}</div>`).join('') : '<p class="sub">まだありません。</p>'; };
/** 月ごとの棒。累計のときは、年ごとにする。f は、その月(年)の行から数を出す */
function srCols(rows, at, f) {
  const all = S.sr.year === 'all', ks = all ? [...new Set(rows.map(r => at(r).slice(0, 4)))].sort() : Array.from({ length: 12 }, (_, i) => `${S.sr.year}-${String(i + 1).padStart(2, '0')}`), v = ks.map(k => f(rows.filter(r => at(r).startsWith(k)))), m = Math.max(...v, 0);
  return m ? `<div class="vbr">${v.map((x, i) => `<div><b class="num">${x ? srN(x) : ''}</b><i style="height:${x / m * 100}px"></i><span>${all ? ks[i] : i + 1}</span></div>`).join('')}</div><p class="sub vbu">${all ? '年' : '月'}</p>` : '<p class="sub">まだありません。</p>';
}
const srFew = n => (n < 5 ? `<span class="due">まだ${n}回だけ</span>` : `${n}回`);
function srGroup(l) {
  const on = l.filter(p => !p.off), off = l.filter(p => p.off), full = on.filter(p => p.full !== null), w = on.filter(p => p.wait);
  return { on, off, full, w, pct: srPct(on), fullTxt: !on.length ? '-' : full.length ? `平均 ${srMin(Math.round(srAvg(full.map(p => p.full))))}(満員は${on.length}回のうち${full.length}回)` : 'まだ満員になっていません', after: srAvg(full.map(p => p.after.length)) };
}
function srYears() {
  const r = S.sr, ys = [...new Set([today().slice(0, 4)].concat(r.d.list.map(p => p.date.slice(0, 4))))].sort().reverse();
  return `<div class="yrs">${ys.map(y => [y, `${y}年`]).concat([['all', '累計']]).map(([v, t]) => `<button class="chip" aria-pressed="${r.year === v}" data-a="srYear" data-k="${v}">${t}</button>`).join('')}</div>`;
}
function srRec() {
  const r = S.sr, d = r.d, vs = srBy(d.list, p => p.vid).map(([k, l]) => [k, l[0].venue]).sort((a, b) => (a[1] < b[1] ? -1 : 1)), ps = d.members.map((m, i) => [i, m]).filter(([i]) => d.list.some(p => p.people.includes(i))).sort((a, b) => byName({ name: a[1].n }, { name: b[1].n }));
  const l = d.list.filter(p => srIn(p.date) && (!r.v || p.vid === r.v) && (r.who === '' || p.people.includes(+r.who))), on = l.filter(p => !p.off);
  const sel = (k, t, o) => `<label class="f"><span class="vh">${t}</span><select data-c="sr" data-k="${k}" id="sr-${k}"><option value="">${t}</option>${o.map(([v, n]) => `<option value="${v}" ${String(r[k]) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  const end = p => (p.off ? `<b class="due">中止</b><small>${p.kind === 'other' ? '' : p.kind === 'staff' ? '運営の都合' : OFFK[p.kind]}</small>` : `<b class="num">${p.n}/${p.cap}人</b><small>${p.wait ? `待ち${p.wait}人` : ''}</small>`);
  return `${srYears()}<div class="srs">${sel('v', 'すべての学校', vs)}${sel('who', 'すべての人', ps.map(([i, m]) => [i, m.n]))}</div>
    <p class="note"><span class="nw_">開いた練習 <b class="num">${on.length}</b>回</span>　<span class="nw_">のべ <b class="num">${on.reduce((a, p) => a + p.n, 0)}</b>人</span>　<span class="nw_">中止 <b class="num">${l.length - on.length}</b>回</span>${r.who !== '' ? `<br>${esc(d.members[+r.who].n)}さんが参加した練習です。` : ''}</p>
    ${srBy(l, p => p.date.slice(0, 7)).map(([k, x]) => `<h3 class="h">${+k.slice(0, 4)}年${+k.slice(5)}月<small>${x.filter(p => !p.off).length}回${x.some(p => p.off) ? `・中止${x.filter(p => p.off).length}回` : ''}</small></h3>${x.map(p => `<button class="rcd ${p.off ? 'off' : ''}" data-a="srOpen" data-id="${p.id}">${dateBox(p.date)}<span><b>${esc(p.venue)}</b><small>${p.start}〜${p.end}${p.event ? '　大会' : ''}${p.memo ? '<br>覚え書きあり' : ''}</small></span><em>${end(p)}</em></button>`).join('')}`).join('') || empty('cal', 'この中には、まだ記録がありません。')}`;
}
function srSta() {
  const r = S.sr, d = r.d, k = r.sub, l = d.list.filter(p => srIn(p.date)), g = srGroup(l), nav = `<div class="yrs sb_">${[['p', '練習'], ['v', '学校'], ['x', '中止'], ['m', '人'], ['y', 'お金']].map(([v, t]) => `<button class="chip" aria-pressed="${k === v}" data-a="srSub" data-k="${v}">${t}</button>`).join('')}</div>`, H = (t, s) => `<h3 class="h">${t}${s ? `<small>${s}</small>` : ''}</h3>`, wk = f => [1, 2, 3, 4, 5, 6, 0].map(w => f(w)).filter(Boolean);
  let b;
  if (k === 'p') b = srTiles([['開いた練習', g.on.length, '回'], ['平均の人数', srN(srAvg(g.on.map(p => p.n))), '人'], ['中止', g.off.length, '回']]) + H('参加した人数', 'のべ') + srCols(g.on, p => p.date, x => x.reduce((a, p) => a + p.n, 0))
    + H('曜日ごとの埋まり具合', '定員の何%来たか') + srBars(wk(w => { const x = g.on.filter(p => wd(p.date) === w); return x.length && [`${WD[w]}曜日`, srPct(x), `${srFew(x.length)}　平均${srN(srAvg(x.map(p => p.n)))}人`]; }), '%', 100)
    + H('満員と、そのあと') + `<p>満員になるまで: <b>${g.fullTxt}</b></p><p>満員のあとのキャンセル: <b>${g.full.length ? `1回に平均${srN(g.after)}人` : '-'}</b>${(a => (a.length ? `<br>${a.length}人がキャンセルして、そのうち${a.filter(x => x.filled).length}席は、ほかの人で埋まりました。` : ''))(g.full.flatMap(p => p.after))}</p><p>キャンセル待ちが出た: <b>${g.on.length}回のうち${g.w.length}回</b></p>`;
  if (k === 'v') {
    const wards = srBy(g.on, p => p.ward).map(([n, x]) => [n, srPct(x), srFew(x.length)]).sort((a, c) => c[1] - a[1]), no = g.on.filter(p => !p.ward).length;
    b = H('区ごとの埋まり具合', '定員の何%来たか') + srBars(wards, '%', 100) + (no ? `<p class="sub">区が分からない練習が${no}回あります。「管理」→「会場」で、区を入れると出ます。</p>` : '') + '<p class="sub">曜日や時間でも変わるので、めやすとして見てください。</p>' + H('学校ごと')
      + (srBy(l, p => p.vid).map(([, x]) => ({ n: x[0].venue, wd_: x[0].ward, ...srGroup(x) })).sort((a, c) => c.pct - a.pct || c.on.length - a.on.length).map(v => `<div class="sqd"><p class="h_"><b>${esc(v.n)}</b>${v.wd_ ? tag('', esc(v.wd_)) : ''}<b class="num">${v.on.length ? `${v.pct}%` : '-'}</b></p><i class="mtr"><u style="width:${v.pct}%"></u></i><p>開いた練習 ${srFew(v.on.length)}${v.off.length ? `　中止 ${v.off.length}回` : ''}<br>満員まで ${v.fullTxt}<br>キャンセル待ち ${v.w.length ? `${v.on.length}回のうち${v.on.filter(p => p.wait).length}回` : 'なし'}${v.full.length ? `<br>満員のあと 平均${srN(v.after)}人がキャンセル` : ''}</p></div>`).join('') || '<p class="sub">まだありません。</p>');
  }
  if (k === 'x') {
    const lack = g.off.filter(p => p.lack), rate = f => srBy(l, f).map(([n, x]) => [n, x.filter(p => p.off).length, `${x.length}回のうち`]).filter(x => x[1]).sort((a, c) => c[1] - a[1]);
    b = srTiles([['中止', g.off.length, '回'], ['人数不足', lack.length, '回'], ['ほかの理由', g.off.length - lack.length, '回']]) + H('理由ごと') + srBars(Object.entries(OFFK).map(([n, t]) => [t, g.off.filter(p => p.kind === n).length, n === 'lack' && lack.length ? `自動で${lack.filter(p => p.auto).length}回、手動で${lack.filter(p => !p.auto).length}回` : '']).filter(x => x[1]).sort((a, c) => c[1] - a[1]), '回')
      + H('あと何人で開催できたか', '人数不足の分') + srBars(srBy(lack.filter(p => p.min > p.n), p => p.min - p.n).sort((a, c) => a[0] - c[0]).map(([n, x]) => [`あと${n}人`, x.length]), '回')
      + H('学校ごと') + srBars(rate(p => p.venue), '回') + H('曜日ごと') + srBars(rate(p => `${WD[wd(p.date)]}曜日`), '回') + H('区ごと') + srBars(rate(p => p.ward), '回');
  }
  if (k === 'm') {
    const c = d.cancels.filter(x => srIn(x.at)), act = srActive();
    b = srTiles([['今いる人', d.members.filter(m => m.on).length, '人'], ['入った人', d.members.filter(m => srIn(m.joined)).length, '人'], ['退会', d.members.filter(m => m.left && srIn(m.left)).length, '人']]) + H('キャンセルの数') + srCols(c, x => x.at, x => x.length)
      + H('キャンセルの理由') + srBars(srBy(c, x => x.why).map(([n, x]) => [n, x.length]).sort((a, e) => e[1] - a[1]), '回') + H('最近3か月の参加') + srBars(act.map(([n, x]) => [n, x.length]).filter(x => x[1]), '人') + srAway(act);
  }
  if (k === 'y') {
    const sum = (x, f) => x.reduce((a, p) => a + p[f], 0);
    b = srTiles([['チケット', sum(g.on, 'ticketN'), '枚'], ['ゲスト', g.on.reduce((a, p) => a + p.guests.length, 0), '人'], ['押し忘れ', sum(g.on, 'unpaid'), '人']]) + `<p class="note">現金の合計 <b class="num">${srYen(sum(g.on, 'cash'))}</b></p>` + H('受け取った現金', '千円') + srCols(g.on, p => p.date, x => sum(x, 'cash') / 1000)
      + H('学校ごとの現金') + srBars(srBy(g.on, p => p.vid).map(([, x]) => [x[0].venue, sum(x, 'cash')]).filter(x => x[1]).sort((a, c) => c[1] - a[1]), '円') + '<p class="sub">金額は、受付で「現金」を押した分です。「押し忘れ」は、「来た」を押したのに、支払いを押していない人の数です。</p>';
  }
  return nav + srYears() + b;
}
/** 最近3か月(90日)に、どのくらい来たか。入って3か月たっていない人は「来ていない」に入れない */
function srActive() {
  const d = S.sr.d, from = addDays(today(), -90), n = d.members.map(() => 0); d.list.forEach(p => { if (!p.off && p.date >= from) p.people.forEach(i => n[i]++); });
  const o = { '月に4回以上': [], '月に1〜3回': [], 'ときどき': [], '来ていない': [], '入ったばかり': [] }; d.members.forEach((m, i) => { if (m.on) o[n[i] >= 12 ? '月に4回以上' : n[i] >= 3 ? '月に1〜3回' : n[i] ? 'ときどき' : m.joined > from ? '入ったばかり' : '来ていない'].push(m.n); });
  return Object.entries(o);
}
const addDays = (t, n) => new Date(Date.parse(`${t}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const srAway = act => { const l = act.find(x => x[0] === '来ていない')[1]; return l.length ? `<details class="rec"><summary>3か月来ていない人(${l.length}人)</summary><p>${l.map(n => esc(n) + 'さん').join('、')}</p></details>` : ''; };
/** 記録から言えることを、言葉で出す。最近1年分で、同じ学校・同じ曜日が5回以上たまったものだけ */
function srHints() {
  const d = S.sr.d, l = d.list.filter(p => p.date >= addDays(today(), -365)), on = l.filter(p => !p.off), out = [], add = (t, x) => out.push([t, x]);
  srBy(l, p => `${p.vid} ${wd(p.date)}`).forEach(([, x]) => {
    if (x.length < 5) return; const g = srGroup(x), n = `${WD[wd(x[0].date)]}曜日の${esc(x[0].venue)}`, lack = g.off.filter(p => p.lack).length;
    if (g.on.length >= 5 && g.w.length / g.on.length >= .5) add(`${n}は、席が足りていません`, `${g.on.length}回のうち${g.w.length}回で、キャンセル待ちが出ました。もう1回増やすと、入れる人が増えるかもしれません。`);
    else if (g.on.length >= 5 && g.pct < 65) add(`${n}は、空きが多めです`, `平均で、定員の${g.pct}%です。定員や時間を変える方法もあります。`);
    if (lack >= 3 && lack / x.length >= .25) add(`${n}は、人数不足の中止が多いです`, `${x.length}回のうち${lack}回、人数が足りずに中止になりました。`);
  });
  srBy(on, p => p.vid).forEach(([, x]) => { const g = srGroup(x); if (g.full.length >= 5 && g.after >= 1) add(`${esc(x[0].venue)}は、満員のあと平均${srN(g.after)}人減ります`, '待ちの番号が早い人は、入れることが多そうです。'); });
  const a = on.filter(p => p.lead !== null && p.lead >= 10), c = on.filter(p => p.lead !== null && p.lead < 10);
  if (a.length >= 5 && c.length >= 5) { const x = srPct(a), y = srPct(c); if (Math.abs(x - y) >= 10) add(x > y ? '早めの募集のほうが、集まっています' : '募集が遅めでも、集まっています', `10日以上前から募集した練習は定員の${x}%、それより遅い練習は${y}%でした。`); }
  const near = l.filter(p => p.lack && p.min - p.n === 1).length; if (near >= 3) add(`「あと1人」で中止が${near}回ありました`, '最低人数か、中止にする時間を見直すと、開けた練習があるかもしれません。');
  const away = srActive().find(x => x[0] === '来ていない')[1].length, few = on.length < 5;
  return `<p class="sub">最近1年の記録から分かったことです。どうするか決めるのは、サークルの代表です。</p>${out.map(([t, x]) => `<div class="hnt"><b>${t}</b><p>${x}</p></div>`).join('') || empty('cal', few ? `まだ記録が少ないです(今は${on.length}回)。` : '今のところ、気になる所はありません。')}${away && !few ? `<div class="hnt"><b>3か月来ていない人が、${away}人います</b>${srAway(srActive())}</div>` : ''}<p class="sub">同じ学校・同じ曜日の練習が5回たまると、出るようになります。</p>`;
}
function srDraw(top) {
  const r = S.sr, e = $('#sr'); if (!e || !r.d) return; const sh = $('.sheet'), y = top ? 0 : sh.scrollTop;
  e.innerHTML = `<div class="seg ah3" style="margin:0 0 12px" role="tablist">${[['rec', '記録'], ['sta', '統計'], ['hint', 'ヒント']].map(([v, l]) => `<button role="tab" aria-selected="${r.tab === v}" data-a="srTab" data-k="${v}">${l}</button>`).join('')}</div>${{ rec: srRec, sta: srSta, hint: srHints }[r.tab]()}`; sh.scrollTop = y;
}
/** 1回分の記録 */
function srOne() {
  const r = S.sr, d = r.d, p = d.list.find(x => x.id === r.id), kv = (a, b) => (b ? `<div class="kvl"><span>${a}</span><b>${b}</b></div>` : ''), nm = l => l.map(i => esc(d.members[i].n)), old = d.list.filter(x => x.vid === p.vid && x.memo && x.date < p.date).slice(0, 3), af = p.after.filter(x => x.filled).length;
  openSheet('1回の記録', `<div class="note bf"><b class="pl">${esc(p.venue)}</b><p>${mdw(p.date)}　${p.start}〜${p.end}</p>${p.ward || p.event ? `<p>${p.ward ? esc(p.ward) : ''}${p.event ? '　大会' : ''}</p>` : ''}</div>
    ${p.off ? `<p class="note bad"><b>中止になりました</b><br>${p.auto ? `人数不足のため、自動で中止になりました。最低${p.min}人のところ、${p.n}人でした。` : p.why ? `理由: ${esc(p.why)}` : '理由は書かれていません。'}</p>` : ''}
    ${kv(p.off ? '集まっていた人' : '参加', `${p.n}人(定員${p.cap}人)`)}${kv('募集を始めた', p.lead === null ? '' : p.lead ? `${p.lead}日前` : '当日')}${p.off && p.full === null ? '' : kv('満員まで', p.full === null ? '満員になりませんでした' : srMin(p.full))}${kv('キャンセル待ち', p.wait ? `${p.wait}人(${p.waitIn}人が参加)` : 'なし')}${kv('キャンセル', p.cancels ? `${p.cancels}人` : 'なし')}${p.full === null ? '' : kv('満員のあと', p.after.length ? `${p.after.length}人がキャンセル<br>${af ? `${af}席は埋まりました` : '席は埋まりませんでした'}` : 'キャンセルなし')}${p.off ? '' : kv('運営', p.hosts.length ? p.hosts.map(n => esc(n) + 'さん').join('、') : '決まっていませんでした') + kv('預かった分', `現金 ${srYen(p.cash)}(${p.cashN}人)<br>チケット ${p.ticketN}枚`) + (p.unpaid ? kv('押し忘れ', `${p.unpaid}人`) : '')}
    <h3 class="h">${p.off ? '申し込んでいた人' : '参加した人'}<small>${p.n}人</small></h3><p class="nms">${nm(p.people).concat(p.guests.map(g => `${esc(g)}(ゲスト)`)).map(n => `<span>${n}</span>`).join('') || 'いません'}</p>
    ${p.after.some(x => x.m >= 0) ? `<details class="rec"><summary>満員のあとにキャンセルした人(${p.after.length}人)</summary><p>${p.after.map(x => `${x.m < 0 ? 'ゲストなど' : nm([x.m])[0] + 'さん'}${x.filled ? '(席は埋まりました)' : ''}`).join('<br>')}</p></details>` : ''}
    <h3 class="h">覚え書き<small>管理者だけに見えます</small></h3>${d.canMemo ? `<form data-f="memo" data-id="${p.id}"><label class="f"><span class="vh">覚え書き</span><textarea id="sr-memo" name="memo" maxlength="300" placeholder="体育館の寒さ、かぎの返し方、次に直すことなど">${esc(p.memo)}</textarea></label><p class="err" role="alert"></p><button class="btn">覚え書きを保存</button></form>` : `${p.memo ? `<p class="memo">${esc(p.memo)}</p>` : '<p class="sub">まだありません。</p>'}<p class="sub">${d.leader ? `書けるのは、代表の${esc(d.leader)}さんだけです。` : 'まだ代表が決まっていません。「管理」→「メンバー」→ その人 →「サークルの代表にする」で決めると、書けるようになります。'}</p>`}${p.memo && p.memoBy ? `<p class="sub">${esc(p.memoBy)}さん ${dt(p.memoAt)}</p>` : ''}
    ${old.length ? `<h3 class="h">この学校の、前の覚え書き</h3>${old.map(x => `<div class="hnt"><small>${x.date.slice(0, 4)}年 ${mdw(x.date)}</small><p class="memo">${esc(x.memo)}</p></div>`).join('')}` : ''}
    ${p.live ? `<div class="stack"><button class="btn line" data-a="detail" data-id="${p.id}">この練習を開く</button></div>` : ''}`, { up: 'srBack', cls: 'sr1', h: `<span class="gh"><button class="bk_" data-a="srBack">${icon('left')}もどる</button><span>1回の記録</span></span>` });
}

/* ---------- 読み込み ---------- */
async function load(tab, force) {
  if (tab === 'alien') return loadAlien();
  if (tab === 'staff') { S.st.ym = S.st.ym || today().slice(0, 7); return loadStaff(); }
  const has = { list: S.practices, help: S.practices, me: S.page, admin: S.admin }[tab];
  if (has && !force) { // 前の内容を見せたまま、裏で新しくする
    if (tab === 'admin' || S.old[tab]) load(tab, true);
    return;
  }
  try {
    if (tab === 'me') S.page = await call('mypage');
    else if (tab === 'admin') { S.admin = await call('admin.load'); prefetch(); }
    else { const d = await call('practices', { from: S.from }); if (d.news !== undefined && d.me && d.me.admin && d.version === SERVER && newer(VERSION, d.news || '0.0')) call('admin.news', { v: VERSION, lines: newsFrom(d.news || '0.0') }).then(() => load('list', true), () => {}); if (!d.me) d.me = await call('me'); // Google側だけ古いときも、名前と権限を正しく出す
      S.practices = d.practices; S.from = d.from; takeInfo(d); S.keep = { ...d, inbox: null, bell: null, me: null }; keep(); }
    if (tab === 'list' && S.practices.some(desk)) { const n = markNo; call('staff.today').then(x => { if (n !== markNo) return; S.st.today = x; if (S.tab === 'list' && !$('.sheet')) render(); }, () => {}); } // 受付をすぐ出せるように
    S.old[tab] = false; if (tab === 'list' || tab === 'help') S.sync = '';
    if (!S.ym) { // 今月の練習がもうなければ、次に練習がある月を開く
      const nx = (S.practices || []).find(p => p.date >= today() && p.phase !== 'finished');
      S.ym = nx ? nx.date.slice(0, 7) : today().slice(0, 7);
    }
  } catch (e) {
    if (e.code === 'WEB') { closeSheet(); app.innerHTML = viewWeb(); return; }
    if (e.code === 'FORBIDDEN') { // 利用停止や退会のあと。前回の内容を消し、今の状態の画面に替える
      forget(); S.sync = ''; S.practices = null; closeSheet();
      try { S.me = await call('me'); S.tab = 'list'; render(); return S.me.status === 'active' && tab !== 'list' ? load('list', true) : undefined; } catch (x) { e = x; }
    }
    if (has && S.practices) { if (S.sync) { S.sync = '前回の内容'; render(); } return toast(e.message); }
    app.innerHTML = `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度読み込む</button></div></div></div>`; return;
  }
  if (tab === 'admin') S.inbox = S.admin.inbox;
  if (S.tab === tab || (tab !== 'me' && tab !== 'admin')) { render(); if (S.tab === 'staff') drawStaff(); }
  if (tab === 'list' && LINK.g) { LINK.g = false; if (S.me.admin) A.guestList(); }
  if (tab === 'list' && LINK.p) { // お知らせから開いたときは、その練習を出す
    const id = S.want = LINK.p, p = find(id); LINK.p = '';
    if (!p || !live(p) || !p.offers.length) A.detail({ dataset: { id } });
  }
  popup();
}
/** 管理画面を開いたら、次に見そうなキャンセル一覧を先に読んでおく */
function prefetch() { const ym = today().slice(0, 7); if (!S.st.months[ym]) call('staff.cancels', { ym }).then(d => { S.st.months[ym] = d; }, () => {}); }
/* 前回の画面をスマホに残し、次に開いたときすぐ出す */
const KEEP = 'ccb.view';
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify({ v: VERSION, uid: S.uid, me: S.me, now: S.now, d: S.keep })); } catch (e) { /* 残せなくても動作に影響なし */ } };
const forget = () => { try { localStorage.removeItem(KEEP); } catch (e) { /* 何もしない */ } };
const recall = uid => { try { const c = JSON.parse(localStorage.getItem(KEEP)); return c && c.v === VERSION && c.uid === uid && c.me.status === 'active' && c.d ? c : null; } catch (e) { return null; } };
const jst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const takeInfo = d => Object.assign(S, { me: { ...S.me, ...d.me, staff: d.staff }, ver: d.version, alien: d.alien, bell: d.bell, rule: d.rule, friendUrl: d.friendUrl, contact: d.contact, other: d.other, news: d.news, guestMax: d.guestMax, rejoinMinutes: d.rejoinMinutes, sameDayDays: d.sameDayDays, sameDayLimit: d.sameDayLimit, inbox: d.inbox, offerHours: d.offerHours, offerHoursSameDay: d.offerHoursSameDay, decideTime: d.decideTime });
function put(p) {
  S.old = { ...S.old, admin: true, me: true }; S.practices = (S.practices || []).map(x => (x.id === p.id ? p : x)); if (S.extra[p.id]) S.extra[p.id] = p; if (S.keep) { S.keep.practices = S.practices; keep(); } render(); if (S.tab === 'admin' || S.tab === 'me') load(S.tab); }
/** 管理操作の後は、管理画面とメンバー向けの両方を最新にする */
async function refreshAdmin() { const [a, d] = await Promise.all([call('admin.load'), call('practices', { from: S.from })]); S.admin = a; S.old.me = true; S.practices = d.practices; takeInfo(d); S.keep = { ...d, inbox: null, bell: null, me: null }; keep(); render(); }

async function busy(btn, fn) {
  if (btn.disabled) return;
  const turn = ['reload', 'stReload'].includes(btn.dataset.a) && !btn.classList.contains('btn'), html = btn.innerHTML, box = btn.closest('.sheet,.body,.full') || document, err = box.querySelector('.err');
  if (err) err.textContent = '';
  btn.disabled = true; btn.classList.add('busy'); if (btn.classList.contains('btn')) btn.innerHTML = '<span class="spin2"></span>送信中'; else if (turn) btn.classList.add('turn'); else btn.insertAdjacentHTML('afterbegin', '<span class="spin2"></span>');
  try { await fn(); }
  catch (e) { if (err && err.isConnected) { err.textContent = e.message; err.scrollIntoView({ block: 'nearest' }); } else toast(e.message); }
  if (btn.isConnected) { btn.disabled = false; btn.classList.remove('busy', 'turn'); btn.innerHTML = html; }
}

/* ---------- 操作 ---------- */
const A = {
  alStart(b) { const open = $('#al-pub').checked; busy(b, async () => { S.al = await alCall('alien.open', { start: true, open }); S.alSay = ''; render(); scrollTo(0, 0); alGain(S.al.gain); }); },
  alTab(b) { closeSheet(); S.alTab = b.dataset.k; S.alDock = S.alAct = S.alSay = S.alSel = ''; if (S.alTab === 'note') S.alP = Math.max(0, ...S.al.book.map(x => x.p)); render(); scrollTo(0, 0); if (S.alTab === 'town') alTown(); },
  alDock(b) { if (S.alBusy) return; S.alDock = b.dataset.k; S.alAct = S.alSel = ''; render(); },
  alPat() { if (S.alBusy || S.alDock === 'deco') return; const g = grsUnder(); if (g) return A.alWeed(g); alMove(S.al.stage === 'egg' ? 'chew' : 'sway', 1400, alTalk()); },
  alRice(b) { if (!S.al.rice) return toast('ごはんがありません。明日また3こ届きます'); if (S.al.full) return alMove('chew', 1600, 'もう、おなかいっぱい!'); alEat(b, ricePic, 'rice'); },
  alPick(b) {
    const r = S.alRoom, id = b.dataset.id; if (S.alBusy || b.disabled) return; const g = (r.picked || r.max) && grsUnder(); if (g) return A.alWeed2(g); if (r.picked) return toast('この星では、また明日拾えます'); if (r.max) return toast('今日は、もう拾えません。また明日ね');
    b.disabled = true; const off = () => { r.drops = r.drops.filter(x => x.id !== id); b.remove(); };
    alDo('pick', { memberId: r.id, id }).then(v => { S.al = v; r.picked = true; const p = document.createElement('span'); p.className = 'plus num'; p.innerHTML = `${starPic}+${v.event.points}`; p.style.left = b.style.left; p.style.top = b.style.top; b.after(p); setTimeout(() => p.remove(), 1600); off(); render(); }, e => { if (e.code === 'GONE') off(); else b.disabled = false; toast(e.message); });
  },
  alPoop(b) {
    if (S.alBusy) return; const id = b.dataset.id, x = S.al.poops.find(y => y.id === id); if (!x || (S.alPk || []).includes(id)) return; const v = x.v; S.alPk = (S.alPk || []).concat(id); S.al.points += v;
    const p = document.createElement('span'); p.className = 'plus num'; p.innerHTML = `${starPic}+${v}`; p.style.left = b.style.left; p.style.top = b.style.top; b.replaceWith(p); setTimeout(() => p.remove(), 1200); $('#alsc .stc b').textContent = S.al.points; alLater();
  },
  alPlay() { run = null; if (!S.alBusy) alGames(); },
  async alRank() {
    const html = () => { const l = S.alList, ks = Object.keys(GAME).filter(k => ((l && l.rank[k]) || []).length); return !l ? loading : ks.length ? `${ks.map(k => `<h3 class="h">${GAME[k][0]}</h3><ol class="rnk">${l.rank[k].map((x, i) => `<li class="${x.me ? 'me_' : ''}"><i class="num">${i + 1}</i><b>${esc(x.name)}さん</b><span class="num">${x.n.toLocaleString()}</span></li>`).join('')}</ol>`).join('')}<p class="sub">星を公開している人の中の順番です。</p>` : '<p class="sub">まだ記録がありません。</p>'; };
    openSheet('みんなの記録', `<div id="rkb">${html()}</div>`, { up: 'alPlay' }); await alTown(); if ($('#rkb')) $('#rkb').innerHTML = html();
  },
  alGame(b) { const k = b.dataset.k; if (k === 'cake') return cakeOpen(); if ((mem.get(HOWG) || '').split(',').includes(k)) alRun(k); else alGuide(k); },
  alGuide(b) { run = null; alGuide(b.dataset.k); },
  alPlayNow(b) { alRun(b.dataset.k); },
  alShop() { if (!S.alBusy) alShop(); },
  alCat(b) { S.alCat = b.dataset.k; alShop(); },
  /** ごほうびの箱。おやつが飛んでいって、食べて育つ */
  alGift(b) { alEat(b, snackPic(pickOne(Object.keys(SNACK))), 'gift'); },
  /** 置いたおもちゃで遊ぶ */
  alToy(b) { if (S.alBusy || S.alDock === 'deco' || S.al.stage === 'egg') return; const k = b.dataset.id, r = RIDE[k]; if (S.al.band) return alMove('chew', 1500, 'いまは、しょんぼり……。'); alMove(r ? r[1] : 'hop', k === 'wheel' ? 8000 : 3200, r ? r[2] : SIDE[k] || pickOne(['わーい!', 'これ、すき!', 'きれいだね。']), k); },
  /** 一覧で、丸を押すたびに色を変える */
  alTone(b) { const k = b.dataset.k; S.alC[k] = (alTone(k) + 1) % 6; const c = TONES[S.alC[k]]; b.style.background = itemTone(k, c); b.parentNode.querySelector('.itp').src = pxUrl(itemStr(k, c)); },
  alTone2(b) { S.alC[S.alTryK] = +b.dataset.n; alTry(S.alTryK); },
  alItem(b) {
    const k = b.dataset.k, i = S.al.items.find(x => x.id === k); if (!i) return alTry(k);
    if (!i.on) { i.on = 1; alSpot(i); S.alDecoD = true; alLater(); } closeSheet(); S.alDock = 'deco'; S.alSel = k; render();
  },
  alBuy(b) { const k = S.alTryK, c = TONES[alTone(k)]; busy(b, async () => { S.al = await alDo('buy', { item: k, c }); alSpot(S.al.items.find(x => x.id === k)); S.alDecoD = true; alLater(); closeSheet(); S.alDock = 'deco'; S.alSel = k; render(); toast(`${ITEM[k][0]}を置きました`); }); },
  alBg(b) {
    const [t, k] = b.dataset.k.split(':'), L = t === 'wall' ? SKY : GND, done = () => { closeSheet(); S.alDock = ''; render(); };
    if (!k || S.al.bgs.includes(k)) return busy(b, async () => { S.al = await alDo('bg', { [t]: k }); done(); });
    alPay(L[k][0], `<span class="bgp big">${t === 'wall' ? alBack(k, S.al.floor) : alBack(S.al.wall, k)}</span>`, (t === 'wall' ? S.al.walls : S.al.floors)[k], async () => { S.al = await alDo('buy', { kind: t, item: k }); done(); toast(`${L[k][0]}に変えました`); });
  },
  alSignSet(b) {
    const k = b.dataset.k, done = () => { closeSheet(); S.alDock = ''; render(); }; if (k === S.al.sign) return;
    if (!k || S.al.bgs.includes('sign:' + k)) return busy(b, async () => { S.al = await alDo('bg', { sign: k }); done(); });
    alPay(SIGN[k][0], alSign(S.al.name || S.al.names[S.al.k], k), S.al.signs[k], async () => { S.al = await alDo('buy', { kind: 'sign', item: k }); done(); toast(`${SIGN[k][0]}に変えました`); });
  },
  alRoomMore() { openSheet('そのほか', '<div class="stack"><button class="btn line" data-a="alBlock">この人をブロックする</button><button class="btn line" data-a="alBackRoom">もどる</button></div>', { up: 'alBackRoom' }); },
  /** ひとこと。上で言葉を選び、下に、これまでのやりとりが残る */
  alSay() {
    const r = S.alRoom, me = S.me.name, log = r.log.map(n => (n.mine ? myMemo('送った言葉', `${esc(n.text)}${n.nut ? nutPic(n.nut, 'ltn') : ''}`, n.at, n.k, n.c) : paper('c0', san(me), esc(n.text), n.nut ? `<p>${NUT[n.nut]}をもらいました</p>` : '', r.owner, n.at, alPic(n.k || r.k, 'ok', n.k ? n.c : r.color))) + (!n.r ? '' : n.mine ? `<p class="ltm">${esc(r.owner)}さんのお返事: <b>${esc(n.r)}</b></p>` : myMemo('わたしのお返事', esc(n.r), '', n.rk, n.rc)));
    openSheet('ひとこと', `${r.noted ? '<p class="note">今日のひとことは、残しました。また明日、残せます。</p>' : `<p class="sub">${esc(r.owner)}さんだけに見えます。1日に1つ残せます。</p><p class="err" role="alert"></p><div class="stack"><button class="btn" data-a="alInvite">${esc(S.al.says[0])}</button></div><div class="say2">${S.al.says.map((t, i) => (i && t ? `<button class="btn line ${wide(t)}" data-a="alSaid" data-n="${i}">${esc(t)}</button>` : '')).join('')}</div>`}${log.length ? `<h3 class="h">これまでのひとこと</h3><ul class="lts">${log.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`, { up: 'alBackRoom' });
  },
  /** 誘う練習を選ぶ。自分が参加する、これからの練習だけ */
  alInvite() {
    const l = (S.practices || []).filter(p => p.my === 'confirmed' && !['cancelled', 'finished'].includes(p.phase)).slice(0, 8);
    openSheet('どの練習に誘いますか?', `<p class="sub">${l.length ? '自分が参加する練習です。相手に、日時と場所が見えます。' : '参加する練習がまだありません。練習を選ばずに送れます。'}</p><p class="err" role="alert"></p><div class="stack ivl">${l.map(p => `<button class="btn line" data-a="alSaid" data-n="0" data-id="${p.id}"><b>${mdw(p.date)} ${p.start}〜${p.end}</b><small>${esc(place(p))}</small></button>`).join('')}<button class="btn ${l.length ? 'line' : ''}" data-a="alSaid" data-n="0">練習を選ばずに送る</button></div>`, { up: 'alSay' });
  },
  alSaid(b) {
    const r = S.alRoom; busy(b, async () => { S.al = await alDo('note', { memberId: r.id, w: +b.dataset.n, practiceId: b.dataset.id || '' }); const e = S.al.event; r.noted = true; r.log.unshift({ mine: true, at: e.at, text: e.text, nut: '', r: '', k: S.al.k, c: S.al.color }); if (S.tab === 'alien') render(); A.alSay(); toast(`「${e.text}」を残しました`); });
  },
  /* お手紙 */
  alLetters() {
    S.alRe = ''; S.backTo = ''; S.fromLt = false; alLetterSheet();
    if (S.al.notes.some(n => n.fresh)) alDo('seen').then(v => { S.al = v; if (S.tab === 'alien') render(); }, () => {});
  },
  alReply(b) { S.alRe = b.dataset.id; alLetterSheet(true); },
  alAnswer(b) {
    const n = S.al.notes.find(x => x.id === b.dataset.id), p = n.practice;
    busy(b, async () => {
      S.al = await alDo('reply', { note: n.id, r: +b.dataset.n }); S.alRe = ''; const e = S.al.event; if (S.tab === 'alien') render();
      if (e.go && p && p.state === 'open' && !p.mine && !p.wait) return openSheet('お返事を送りました', `<p class="note"><b>練習の申し込みは、まだです。</b><br>参加するときは、練習を開いて申し込んでください。</p><div class="stack"><button class="btn" data-a="alSee" data-id="${p.id}">この練習を見る</button><button class="btn line" data-a="alLetters">あとで</button></div>`, { up: 'alLetters' });
      alLetterSheet(true); toast('お返事を送りました');
    });
  },
  /** お手紙の宇宙人を押すと、その人の星へ。×でお手紙に戻る */
  alVisit(b) { busy(b, async () => { S.alRoom = await alCall('alien.room', { note: b.dataset.id }); S.alAct2 = ''; S.fromLt = true; alRoomSheet(); }); },
  /* 宇宙バドミントン大会 */
  alCup() { openSheet('招待状', `<ul class="lts"><li>${cupHtml()}</li></ul><p class="sub">急がなくて大丈夫です。あとから、右上の歯車でも選べます。</p>`); },
  alCupStay(b) { busy(b, async () => { S.al = await alDo('cup', { go: false }); closeSheet(); S.alSay = ''; render(); alMove('hop', 3000, 'うん! もう少し、一緒にいるね。'); toast('送り出したくなったら、右上の歯車から選べます'); }); },
  alCupGo() {
    const v = S.al, r = v.eggs.some(e => e.ready); ask('大会へ送り出しますか?', `<div class="alev lss">${alPic(v.k, 'happy', v.color)}</div><p class="note warn"><b>旅に出ると、もう戻ってきません。</b></p><p>旅先から、お手紙が届きます。${r ? '友達にもらった卵から、次の子が生まれます。' : '卵を1つ置いていきます。次に練習に来ると、生まれます。'}</p>`, '行っておいで!', '', async () => { S.al = await alDo('cup', { go: true }); S.alSay = ''; render(); alEvent(S.al.event); });
  },
  /* 星の写真 */
  alShot() {
    if (S.alBusy) return; S.alBusy = true; const v = S.al, sc = $('#alsc'), q = sc.getBoundingClientRect(), c = sc.querySelector('.alc').getBoundingClientRect(), wh = S.alOn === 'wheel', h = jstPart({ hour: 'numeric' }), m = jstPart({ month: 'numeric' });
    const d = { x: (c.left + c.width / 2 - q.left) / q.width * 100, b: (q.bottom - c.bottom) / q.height * 100, s: wh ? 12 : S.alOn ? 27 : 46, mood: v.band ? 'sad' : 'happy', sky: skyNow(h), gnd: gndNow(m) };
    const fl = document.createElement('div'); fl.className = 'fls'; sc.append(fl); setTimeout(() => fl.remove(), 700);
    alDo('photo', d).then(n => { S.al = n; S.alBusy = false; if (S.alPh) S.alPh.unshift(n.event.photo); alPhoto(n.event.photo, true); }, e => { S.alBusy = false; toast(e.message); });
  },
  /** アルバムの写真のページを開く */
  alAlbum() { closeSheet(); S.alTab = 'note'; S.alDock = ''; A.alAbTab({ dataset: { k: 'photo' } }); scrollTo(0, 0); },
  async alAbTab(b) {
    S.alAb = b.dataset.k; S.alPP = 0; render(); if (S.alAb !== 'photo' || S.alPh) return;
    try { const v = await alDo('photos'); S.al = v; S.alPh = v.event.photos; } catch (e) { S.alAb = 'seal'; toast(e.message); } if (S.tab === 'alien') render();
  },
  alPPage(b) { S.alPP += +b.dataset.n; render(); },
  alPhotoOpen(b) { alPhoto(S.alPh.find(p => p.i === b.dataset.id)); },
  alPhotoDel(b) { const id = b.dataset.id; ask('この写真を消しますか?', '<p class="note">消した写真は、元に戻せません。</p>', '消す', 'bad', async () => { S.al = await alDo('unphoto', { i: id }); S.alPh = S.al.event.photos; closeSheet(); render(); toast('写真を消しました'); }, { to: 'alPhotoBack' }); },
  alPhotoBack() { alPhoto(S.alPhNow, S.alPhNew); },
  alPhotoSend() { const fl = S.alPhF; if (fl) navigator.share({ files: [fl] }).catch(e => { if (e.name !== 'AbortError') toast('この画面では送れませんでした。写真を長く押してみてください'); }); },
  /** お手紙の練習を開く。閉じると、お手紙に戻る */
  alSee(b) { S.backTo = 'alLetters'; A.detail(b); },
  /* お気に入り */
  alFavs() { if (S.alList) S.alList.favs = S.alList.favs.filter(x => !x.off); if (S.tab === 'alien') render(); alFavSheet(); },
  alFavList(b) { busy(b, async () => { await alTown(); S.favRoom = true; alFavSheet(); }); },
  alFavMore() { openSheet('そのほか', '<div class="stack"><button class="btn line" data-a="alFavEdit">お気に入りを外す</button><button class="btn line" data-a="alFavs">もどる</button></div>', { up: 'alFavs' }); },
  alFavEdit() { alFavSheet(true); },
  alFavOff(b) { const x = S.alList.favs.find(y => y.id === b.dataset.id); busy(b, async () => { S.al = await alDo('fav', { memberId: x.id, on: !!x.off }); x.off = !x.off; if (S.alRoom && S.alRoom.id === x.id) S.alRoom.fav = !x.off; const t = $('.sheet').scrollTop; alFavSheet(true); $('.sheet').scrollTop = t; }); },
  /* 公開の設定 */
  async alOpenSet() {
    const html = () => { const l = S.alList; return `<label class="chk"><input type="checkbox" id="al-open" data-c="alOpen" ${S.al.open ? 'checked' : ''}><span>遊びに来ていいよ<small>遊び場、宇宙人とその名前、ゲームの記録、あなたの名前が、メンバーに見えます。絆創膏や草も見えます。かけらの数、お手紙、写真は見えません</small></span></label><p class="note">遊びに来た人は、落ちているしずくを拾えます。<b>拾われた分は、なくなります。</b>印を外すと、だれも来なくなりますが、<b>あなたも友達の星へ行けなくなります。</b></p>${l && l.blocked.length ? `<h3 class="h">ブロックした人</h3><ul class="gst">${l.blocked.map(b => `<li><b>${esc(b.name)}さん</b><button class="btn line s" data-a="alUnblock" data-id="${b.id}">やめる</button></li>`).join('')}</ul>` : ''}`; };
    openSheet('遊びに来てもらう', `<div id="ops">${html()}</div>`); if (!S.alList) { await alTown(); if ($('#ops')) $('#ops').innerHTML = html(); }
  },
  /** ゲームの画面で、ふつう・かんたんを選ぶ */
  alMode(b) { const [k, v] = b.dataset.k.split(':'), on = v === '1'; if (on === easyOn(k)) return; run = null; easySet(k, on); alRun(k); },
  alColor(b) {
    const c = b.dataset.k, done = () => { closeSheet(); S.alDock = ''; render(); alMove('hop', 2200, 'この色、どう?'); }; if (c === S.al.color) return;
    if (c === '') return busy(b, async () => { S.al = await alDo('color', { color: '' }); done(); });
    alPay(`${HUE[c][1]}色`, `<div class="alev">${alPic(S.al.k, 'happy', c)}</div>`, S.al.colorCost, async () => { S.al = await alDo('color', { color: c }); done(); });
  },
  /** 前へ=宇宙人とほかのおもちゃの前。うしろへ=いちばんうしろ */
  alFront(b) { const l = S.al.items, i = l.find(x => x.id === S.alSel); l.splice(l.indexOf(i), 1); if (b.dataset.n === '1') { i.f = 1; l.push(i); } else { delete i.f; l.unshift(i); } S.alDecoD = true; alLater(); alScene(); toast(b.dataset.n === '1' ? 'いちばん前にしました' : 'いちばんうしろにしました'); },
  alStow() { S.al.items.find(x => x.id === S.alSel).on = 0; S.alSel = ''; S.alDecoD = true; alLater(); alScene(); $('#dock').innerHTML = alDock(S.al); },
  alMore() { const v = S.al; openSheet('そのほか', `<div class="stack">${v.stage === 'egg' ? '' : `<button class="btn line" data-a="alName">${v.name ? '名前を変える' : '名前をつける'}</button>`}<button class="btn line" data-a="alOpenSet">遊びに来てもらう設定</button><button class="btn line" data-a="alHow">説明書を見る</button>${v.cupOk ? '<button class="btn line" data-a="alCupGo">宇宙大会へ送り出す</button>' : v.bye ? `<button class="btn line" data-a="alBye">この子を星へ送り返す</button>` : ''}<button class="btn line" data-a="alHide">メニューに出さない</button></div>`); },
  alRedo() { if (S.alBusy) return; if (S.al.items.some(i => ITEM[i.id])) alPick_(); else A.alMoveOn(); },
  alPut(b) { const i = S.al.items.find(x => x.id === b.dataset.k); i.on = i.on ? 0 : 1; if (i.on) alSpot(i); S.alDecoD = true; alLater(); alScene(); alPick_(); },
  alPutAll(b) { const on = b.dataset.n === '1'; S.al.items.forEach(i => { if (!ITEM[i.id] || !!i.on === on) return; i.on = on ? 1 : 0; if (on) alSpot(i); }); S.alDecoD = true; alLater(); alScene(); alPick_(); },
  alMoveOn() { closeSheet(); S.alDock = 'deco'; S.alSel = ''; render(); },
  alGo(b) {
    const go = async () => { if (!b.dataset.not) S.fromLt = false; S.alRoom = await alCall('alien.room', { memberId: b.dataset.id || '', not: b.dataset.not || '' }); S.alAct2 = ''; alRoomSheet(); };
    if (!S.al.open) return alPublic(go); busy(b, go);
  },
  alBackRoom() { S.favRoom = false; S.backTo = ''; alRoomSheet(); },
  /* きのみのかご */
  alNuts() { if (S.alBusy) return; const v = S.al; openSheet('きのみ', `<p class="sub">${nutSum() ? '押すと、食べる・植える・かけらに換えるを選べます。' : v.trees.length ? '木に実がなったら、押してとってください。' : 'きのみは、友達にごはんをあげると、お礼にもらえることがあります。'}</p>${nutGrid('alNut')}${v.eggs.length ? `<h3 class="h">卵</h3><p class="sub">${v.eggs.length > 1 ? '育つのは1つずつです。休んでいる卵を押すと、入れ替わります。' : '遊び場で、1日1回つつくと育ちます。'}</p><p class="err" role="alert"></p><div class="egl">${v.eggs.map((e, i) => `<button data-a="alEggTop" data-n="${i}" ${i ? '' : 'disabled'}>${eggPic(e, 'egi')}<b>${i ? '休み中' : '遊び場'}</b></button>`).join('')}</div>` : ''}<p class="sub" style="margin-top:14px">見つけた種類 <b>${v.seen.length}</b> / ${Object.keys(NUT).length}</p>`); },
  alEggTop(b) { busy(b, async () => { S.al = await alDo('egg', { n: +b.dataset.n }); render(); A.alNuts(); toast('遊び場の卵を入れ替えました'); }); },
  alNut(b) {
    const k = b.dataset.k, v = S.al, n = v.nuts[k], c = v.price[k]; S.alNk = k;
    openSheet(NUT[k], `<div class="alev">${nutPic(k, 'nbig')}</div><p class="ctr">${n}こ持っています</p><p class="err" role="alert"></p><div class="stack"><button class="btn" data-a="alNutEat">食べる(ハート+1)</button><button class="btn line" data-a="alNutPlant" ${v.trees.length >= v.treeMax ? 'disabled' : ''}>${v.trees.length >= v.treeMax ? `植える(木は${v.treeMax}本まで)` : '植える'}</button><button class="btn line" data-a="alNutSell">1こを、かけら${c}こに換える</button>${n > 1 ? `<button class="btn line" data-a="alNutSell" data-n="all">${n}こ全部を、かけら${c * n}こに換える</button>` : ''}</div>`, { up: 'alNuts' });
  },
  alNutEat() { const k = S.alNk; if (S.al.stage === 'egg') return toast('まだUFOの中です'); closeSheet(); if (S.al.full) return alMove('chew', 1600, 'もう、おなかいっぱい!'); alEat($('#dock [data-a=alNuts]'), nutPic(k, 'snk'), 'nut', { k, how: 'eat' }); },
  alNutPlant(b) { busy(b, async () => { S.al = await alDo('nut', { k: S.alNk, how: 'plant' }); closeSheet(); render(); toast(`${NUT[S.alNk]}を植えました。来た日だけ、少しずつ育ちます`); }); },
  alNutSell(b) { busy(b, async () => { S.al = await alDo('nut', { k: S.alNk, how: 'sell', all: b.dataset.n === 'all' }); render(); A.alNuts(); toast(`かけらを${S.al.event.points}こもらいました`); }); },
  /* 木 */
  alTree(b) {
    if (S.alBusy || S.alDock === 'deco') return; const t = S.al.trees.find(x => x.id === b.dataset.id); if (!t) return;
    if (!t.n.length) return alMove('hop', 2600, t.s === 3 ? `${NUT[t.k]}の木だよ。また実がなるよ。` : `${NUT[t.k]}の木。あと${t.left}回来ると、大きくなるよ。`);
    const r = b.getBoundingClientRect(), n = t.n; t.n = []; b.querySelectorAll('i').forEach(x => x.classList.add('fal'));
    alDo('harvest', { i: t.i }).then(v => { setTimeout(() => { S.al = v; if (S.tab === 'alien') render(); const sc = $('#alsc'); if (sc) { const q = sc.getBoundingClientRect(), p = document.createElement('span'); p.className = 'plus num'; p.innerHTML = [...new Set(n)].map(k => `${nutPic(k, 'str')}+${n.filter(x => x === k).length}`).join(' '); p.style.left = Math.min(80, Math.max(20, (r.left + r.width / 2 - q.left) / q.width * 100)) + '%'; p.style.top = (r.top + r.height * .5 - q.top) / q.height * 100 + '%'; sc.append(p); setTimeout(() => p.remove(), 1600); } }, 450); }, e => { t.n = n; toast(e.message); alScene(); });
  },
  alCut() { const t = S.al.trees.find(x => x.id === S.alSel); ask(`${NUT[t.k]}の木を切りますか?`, '<p class="note">木は、なくなります。なっている実は、かごに入ります。</p>', '切る', 'bad', async () => { S.al = await alDo('cut', { i: t.i }); closeSheet(); S.alSel = ''; render(); toast('木を切りました'); }); },
  /** 草をぬく。1つずつ、すぽっと抜ける */
  alWeed(b) { const i = +b.dataset.i; if (!S.al.grass.includes(i)) return; S.al.grass = S.al.grass.filter(x => x !== i); S.alWd = (S.alWd || []).concat(i); b.classList.add('off'); b.removeAttribute('data-a'); setTimeout(() => b.remove(), 420); alLater(); if (!S.al.grass.length) setTimeout(() => alMove('hop', 2400, 'すっきりした! ありがとう。'), 450); },
  /** 友達の星の草をぬく。続けて抜いた分は、まとめて送る */
  alWeed2(b) {
    const i = +b.dataset.i, r = S.alRoom; if (!r.grass.includes(i)) return; r.grass = r.grass.filter(x => x !== i); b.classList.add('off'); b.removeAttribute('data-a'); setTimeout(() => b.remove(), 420); (r.wd = r.wd || []).push(i); clearTimeout(r.wt);
    r.wt = setTimeout(() => { const ids = r.wd; r.wd = []; alDo('weed', { memberId: r.id, ids }).then(v => { S.al = v; if (r.grass.length || S.alRoom !== r || !$('.alsc.rm .lft')) return; S.alAct2 = 'hop'; alRoomAct(); toast(`${r.owner}さんの星が、きれいになりました`); }, e => toast(e.message)); }, 700);
  },
  /** 卵をつつく */
  alEgg(b) {
    if (S.alBusy || !S.al.egg) return; const e = S.al.egg; b.classList.remove('wob', 'rol'); void b.offsetWidth; b.classList.add('wob');
    if (e.ready && S.al.stage !== 'egg') { S.alSay = 'もう、生まれられるよ! 今の子が旅に出たら、会えるよ。'; const p = $('#alsc .bub'); if (p) p.textContent = S.alSay; return; }
    if (e.ready) { S.alBusy = true; return alDo('poke').then(v => { setTimeout(() => { S.alBusy = false; S.al = v; render(); alEvent(v.event); }, 900); }, x => { S.alBusy = false; toast(x.message); }); }
    const say = t => { S.alSay = t; const p = $('#alsc .bub'); if (p) p.textContent = t; };
    if (e.poked) return say(e.wait ? 'もうすぐだよ! 練習に来ると、生まれるよ。' : pickOne(['コツコツ……。', '今日は、もうつついたよ。', 'あ、動いた!']));
    e.poked = true; alDo('poke').then(v => { const up = v.egg && v.egg.s > e.s; S.al = v; if (S.tab === 'alien') { S.alSay = v.egg && v.egg.ready ? (v.stage === 'egg' ? 'もう一回つつくと、生まれそう!' : 'もう、生まれられるよ!') : up ? 'あ、ひびが入った!' : pickOne(['コツコツ……。返事をしたよ!', '卵、よろこんでるみたい。', 'ちょっとだけ、育ったよ。']); setTimeout(alScene, 600); } }, x => { e.poked = false; toast(x.message); });
  },
  /* 友達にきのみをあげる */
  alGive() { if (!nutSum()) return toast('きのみがありません'); openSheet('どれをあげますか?', `<p class="sub">${esc(S.alRoom.owner)}さんに、お手紙と一緒に届きます。1日に1つです。</p><p class="err" role="alert"></p>${nutGrid('alGiveDo', true)}`, { up: 'alBackRoom' }); },
  alGiveDo(b) { const k = b.dataset.k; busy(b, async () => { S.al = await alDo('give', { memberId: S.alRoom.id, k }); S.alRoom.nutted = true; S.alRoom.log.unshift({ mine: true, at: jst(), text: 'きのみをどうぞ!', nut: k, r: '', k: S.al.k, c: S.al.color }); render(); alRoomSheet(); S.alAct2 = 'hop'; alRoomAct(); toast(`${NUT[k]}をあげました`); }); },
  /** なでる。その日のはじめの1回だけ、相手にかけらが届く */
  alPat2() {
    if (S.alBusy) return; const g = grsUnder(); if (g) return A.alWeed2(g); const r = S.alRoom; S.alAct2 = 'sway'; alRoomAct(); if (r.patted) return; r.patted = true;
    alDo('pat', { memberId: r.id }).then(v => { S.al = v; if (v.event.sent) toast(v.event.points ? `${r.owner}さんに、かけらを1こ届けました` : 'よろこんでいます!'); }, e => { r.patted = false; toast(e.message); });
  },
  async alCare(b) {
    if (S.alBusy) return; if (!S.al.rice) return toast('ごはんがありません。明日また3こ届きます'); S.alBusy = true; b.disabled = true; const r = S.alRoom; alHold(true);
    try {
      const [v] = await Promise.all([alDo('care', { memberId: r.id }), alFly(b, ricePic, $('.alsc.rm .alc'), () => { const c = $('.alsc.rm .alc'); if (c) c.className = 'alc chew'; })]), e = v.event;
      S.al = v; r.done = true; r.near = e.near; r.energy = Math.min(5, r.energy + 1); if (S.alList) S.alList.favs.forEach(x => { if (x.id === r.id) x.done = true; }); render();
      if (!$('.alsc.rm')) return; const got = [e.points || e.full ? `かけら${e.points + (e.full || 0)}こ` : '', e.nut ? `${NUT[e.nut]}1こ` : ''].filter(Boolean).join('と'); if (e.k || e.egg) return alEvent(e); alRoomSheet(); S.alAct2 = 'hop'; alRoomAct(); toast(got ? `よろこんでいます! お礼に、${got}をもらいました` : 'よろこんでいます!');
    } catch (x) { toast(x.message); if (b.isConnected) b.disabled = false; } finally { S.alBusy = false; document.querySelectorAll('.fly').forEach(x => x.remove()); }
  },
  alFav(b) { const r = S.alRoom, on = !r.fav, show = () => { r.fav = on; b.setAttribute('aria-pressed', on); b.innerHTML = `${px(SMALL[on ? 'flag1' : 'flag0'], 'flg')}${on ? '登録ずみ' : '登録する'}`; }; busy(b, async () => { S.al = await alDo('fav', { memberId: r.id, on }); toast(on ? 'お気に入りにしました' : 'お気に入りから外しました'); alTown(); }).then(() => { if (S.al.event && S.al.event.type === 'fav' && b.isConnected) show(); }); },
  alBlock() { const r = S.alRoom; ask(`${r.owner}さんをブロックしますか?`, '<p class="note">宇宙人の遊びで、お互いの遊び場が出なくなります。相手には知らせません。練習の申し込みには関係ありません。</p>', 'ブロックする', 'bad', async () => { S.al = await alDo('block', { memberId: r.id, on: true }); closeSheet(); toast('ブロックしました'); alTown(); }, { to: 'alBackRoom' }); },
  alUnblock(b) { busy(b, async () => { S.al = await alDo('block', { memberId: b.dataset.id, on: false }); await alTown(); A.alOpenSet(); toast('ブロックをやめました'); }); },
  alBye() {
    const v = S.al, less = v.fuel - v.points, r = v.eggs.some(e => e.ready); if (less > 0) return openSheet('星へ送り返す', `<p class="note">UFOの燃料に、かけらが${v.fuel}こ必要です。<b>あと${less}こ</b>集めると、送り返せます。</p><p>練習のあとに箱を12回開けると、宇宙大会の招待状が届きます。そのときは、かけらを使わずに旅立てます。</p><div class="stack"><button class="btn line" data-a="alMore">もどる</button></div>`, { up: 'alMore' });
    ask('星へ送り返しますか?', `<div class="alev lss">${alPic(v.k, 'ok', v.color)}</div><p class="note">UFOの燃料に、<b>かけらを${v.fuel}こ</b>使います。今は${v.points}こあります。<br><b>もう戻ってきません。</b></p><p>そのあと、${r ? '友達にもらった卵から、次の子が生まれます' : '新しいUFOが来ます'}。おもちゃは、そのまま残ります。</p>`, '送り返す', 'bad', async () => { S.al = await alDo('bye'); S.alSay = ''; render(); alEvent(S.al.event); }, { to: 'alMore' });
  },
  alPeel(b) { busy(b, async () => { S.al = await alDo('peel'); alDraw(); alMove('hop', 2600, 'ぺりっ。元気になったよ!'); }); },
  alHow() { openSheet('説明書', `<ul class="hw2">${ALHELP.map(x => `<li><span>${x[0]()}</span><div><b>${x[1]}</b><p>${x[2]}</p></div></li>`).join('')}</ul>`); },
  alPage(b) { S.alP += +b.dataset.n; render(); },
  alName() { openSheet('名前をつける', `<form data-f="alName">${fld('名前', 'name', 'text', S.al.name, 'maxlength="10"', '10文字まで')}<p class="err" role="alert"></p><div class="stack"><button class="btn">この名前にする</button></div></form>`); },
  alTrNext() { S.alTr = (S.alTr || 0) + 3; render(); },
  alOff(b) { const x = S.al.book.find(y => y.id === b.dataset.id); x.p = -1; alMark(x); closeSheet(); render(); },
  alHide() { closeSheet(); mem.set(HIDE, '1'); S.tab = 'me'; render(); scrollTo(0, 0); load('me'); toast('メニューから消しました。「マイページ」のいちばん下から戻せます'); },
  alShow() { mem.set(HIDE, null); render(); toast('下のメニューに出しました'); },
  tab(b) { S.tab = b.dataset.k; render(); scrollTo(0, 0); load(S.tab); },
  reload(b) { busy(b, async () => { await load(S.tab, true); toast('最新の情報に更新しました'); }); },
  retry() { S.me ? (app.innerHTML = loading, load(S.tab, true)) : start(); },
  recheck(b) { busy(b, async () => { S.me = await call('me'); render(); if (S.me.status === 'active') load('list'); else toast('状態は変わっていません'); }); },
  close: closeSheet,
  async detail(b) {
    const id = b.dataset.id; let p = find(id);
    if (!p) { // 古い練習は、押したときに読み込む
      openSheet('練習', loading);
      try { p = S.extra[id] = await call('practice', { id }); } catch (e) { closeSheet(); return toast(e.code === 'NOT_FOUND' ? 'この練習は削除されています' : e.message); }
    }
    sheetDetail(p);
  },
  toMap() { $('#map').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  day(b) {
    const l = S.practices.filter(p => p.date === b.dataset.d); if (l.length === 1 && desk(l[0])) return sheetDetail(l[0]); // 今日の練習は、すぐ受付を開く
    const row = document.getElementById('pr-' + l[0].id);
    if (row) { row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); l.forEach(p => { const e = document.getElementById('pr-' + p.id); if (e) { e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); } }); return; }
    l.length === 1 ? sheetDetail(l[0]) : openSheet(mdw(b.dataset.d), l.map(planHtml).join(''));
  },
  async month(b) {
    const [y, m] = S.ym.split('-').map(Number); S.ym = new Date(Date.UTC(y, m - 1 + +b.dataset.n, 1)).toISOString().slice(0, 7); render(); if (b.dataset.top) $('#cal').scrollIntoView();
    if (S.ym + '-01' < S.from) { S.from = S.ym + '-01'; await load('list', true); }
  },
  askJoin(b) {
    const p = find(b.dataset.id), full = !p.room;
    ask(full ? 'キャンセル待ちに登録しますか?' : 'この練習に参加しますか?', brief(p) + (full ? `<p class="note warn">${p.waiting ? `現在${p.waiting}人が待っています。` : ''}空きが出ると順番に案内します。<br>${waitText()}</p>${stopPick(p)}<p class="sub">やめるときや、時間を変えるときは、「マイページ」の「キャンセル待ちの練習」からできます。</p>` : ''), full ? 'キャンセル待ちに登録' : '参加する', full ? 'wait' : '', async () => {
      const r = await call('join', { id: p.id, ...(full ? { stopAt: stopVal() } : {}) }); put(r); closeSheet(); toast(r.my === 'confirmed' ? '参加が確定しました' : `キャンセル待ち ${r.myOrder}番目で登録しました`);
    });
  },
  waitStop(b) {
    const p = find(b.dataset.id); ask('いつまで待ちますか?', brief(p) + stopPick(p), 'この時間にする', '', async () => { const r = await call('wait.stop', { id: p.id, stopAt: stopVal() }); put(r); closeSheet(); toast(stopText(r)); });
  },
  joinMany() {
    const k = S.jm = S.jm || new Set(), l = joinable(); [...k].forEach(i => { if (!l.some(p => p.id === i)) k.delete(i); });
    openSheet('まとめて参加', `${PLEASE}${l.map(p => `<label class="jnl"><input type="checkbox" data-c="jm" value="${p.id}" id="jm-${p.id}" ${k.has(p.id) ? 'checked' : ''}><span><b>${mdw(p.date)}</b> ${evb(p)}<br><span class="num">${p.start}〜${p.end}</span><small>${esc(place(p))}　<span class="num">${p.fee ? `${Number(p.fee).toLocaleString()}円` : '無料'}</span></small></span>${p.room ? `<em>あと${p.capacity - p.count - p.offered}人</em>` : '<em class="w_">満員・待ち</em>'}</label>`).join('')}<p class="sub" style="margin-top:12px">「満員・待ち」を選ぶと、キャンセル待ちになります。</p>`, { foot: '<button class="btn" data-a="joinCheck" id="jm-go"></button>' }); jmCount();
  },
  joinCheck() {
    const l = joinable().filter(p => S.jm.has(p.id)), mine = S.practices.filter(p => live(p) && ['confirmed', 'waiting', 'offered'].includes(p.my)), hit = (a, b) => a !== b && a.date === b.date && a.start < b.end && b.start < a.end, dup = l.filter(p => l.concat(mine).some(q => hit(p, q)));
    ask(`${l.length}件の練習に申し込みますか?`, `<ul class="jmc">${l.map(p => `<li><b>${mdw(p.date)}</b> ${p.start}〜${p.end}<br>${esc(place(p))}${p.room ? '' : '<br><span class="due">満員です。キャンセル待ちになります</span>'}</li>`).join('')}</ul>${dup.length ? `<p class="note bad"><b>時間が重なっています</b><br>${[...new Set(dup.map(p => mdw(p.date)))].join('、')}</p>` : ''}${PLEASE}<p style="margin-top:14px">${WHERE}</p>`, `${l.length}件に申し込む`, '', async () => {
      const r = (await call('join.many', { ids: l.map(p => p.id) })).results; r.forEach(x => { if (x.view) put(x.view); }); S.jm.clear(); S.old.me = true; render(); const t = x => { const p = find(x.id); return `<li><b>${mdw(p.date)}</b> ${esc(place(p))}<br>${x.my === 'confirmed' ? '参加が決まりました' : x.my ? `キャンセル待ち ${x.order}番目` : `<span class="due">申し込めませんでした: ${esc(x.msg)}</span>`}</li>`; };
      openSheet('申し込みました', `<ul class="jmc">${r.map(t).join('')}</ul><p class="note">${WHERE}<br>行けなくなったら、<b>前の日まで</b>にキャンセルをお願いします。</p><div class="stack"><button class="btn" data-a="toMe">マイページを見る</button><button class="btn line" data-a="close">閉じる</button></div>`);
    }, { to: 'joinMany' });
  },
  toMe() { closeSheet(); A.tab({ dataset: { k: 'me' } }); },
  askCancel(b) {
    const p = find(b.dataset.id), w = p.my === 'waiting', sd = !w && p.date === today(), per = S.sameDayDays % 30 ? `${S.sameDayDays}日` : `${S.sameDayDays / 30}か月`;
    ask(w ? 'キャンセル待ちをやめますか?' : '参加をキャンセルしますか?', brief(p) + (sd ? `<p class="note bad strong"><b>当日キャンセルになります</b><br>${S.sameDayLimit > 0 ? `${per}で${S.sameDayLimit}回になると、しばらく当日参加のみになります。<br>` : ''}急病など、ご事情があるときは管理者に伝えてください。</p>` : '') + (p.waiting && !w ? '<p class="note warn"><b>キャンセル待ちの人がいます</b><br>キャンセルすると、次の人に自動で案内します。グループへの連絡はいりません。</p>' : '') + (S.rejoinMinutes ? `<p class="note">一度やめると、${S.rejoinMinutes}分間はこの練習に申し込めません。</p>` : '') + (w ? '<p class="note">今の順番はなくなります。もう一度待つときは、いちばん後ろになります。キャンセルの回数には入りません。</p>' : `<fieldset class="pick why"><legend>理由<small>管理者と運営スタッフだけに見えます</small></legend>${['体調不良', '仕事', '家の用事', 'その他', '答えない'].map((t, i) => `<label><input type="radio" name="why" id="why-${i}" value="${t}" data-c="why"><span>${t}</span></label>`).join('')}</fieldset><label class="f" id="why-more" hidden><span>その他の理由<small>任意</small></span><input id="ask-reason" name="reason" maxlength="100"></label>`), w ? 'キャンセル待ちをやめる' : '参加をキャンセルする', 'bad', async () => {
      const c = ($('[name=why]:checked') || {}).value || '', more = val('ask-reason').trim(), r = await call('cancel', { id: p.id, reason: c === '答えない' ? '' : c === 'その他' && more ? `その他: ${more}` : c }); put(r); const nx = r.queue.find(x => x.offered);
      closeSheet(); toast(w ? 'キャンセル待ちを取り消しました' : nx ? 'キャンセルしました。次の人に案内しました' : 'キャンセルしました');
    });
  },
  run(b) { busy(b, S.run); },
  aTab(b) { S.aTab = b.dataset.k; render(); }, aPast() { S.aPast = !S.aPast; render(); scrollTo(0, 0); },
  aDetail(b) { sheetAdmin(b.dataset.id).catch(e => toast(e.message)); }, mDetail(b) { sheetMember(b.dataset.id); },
  editPractice(b) { busy(b, async () => { await needAdmin(); if (!S.admin.practices.some(p => p.id === b.dataset.id)) S.admin = await call('admin.load'); sheetPractice(b.dataset.id); }); },
  partsOpen(b) { busy(b, async () => { await openParts(); $('#parts').scrollIntoView({ block: 'start' }); }); },
  delOpen() { S.del = new Set(); sheetDel(); },
  delAll() { const up = S.admin.practices.filter(p => p.phase !== 'finished' && p.date >= today()), all = up.every(p => S.del.has(p.id)); up.forEach(p => { all ? S.del.delete(p.id) : S.del.add(p.id); }); document.querySelectorAll('[data-c=del]').forEach(x => { x.checked = S.del.has(x.value); }); delCount(); },
  askDelMany() { askDelete([...S.del]); }, editVenue(b) { sheetVenue(b.dataset.id); },
  addMember(b) { const m = val('add-m'); if (!m) return toast('メンバーを選んでください'); busy(b, () => partsOp('admin.confirm', { memberId: m }, '参加確定にしました')); },
  move(b) { busy(b, () => partsOp('admin.moveWait', { waitId: b.dataset.w, dir: b.dataset.dir }, '順番を変更しました')); },
  askRemove(b) {
    const id = S.pid, { e, w } = b.dataset;
    ask(`${b.dataset.n}さんを取り消しますか?`, '<p class="note">「管理者による修正」として記録し、本人のキャンセル回数には数えません。開始前の練習では、待っている人に席を案内します。</p>', '取り消す', 'bad', async () => {
      await call('admin.remove', { id, entryId: e, waitId: w, reason: val('ask-reason') }); await refreshAdmin(); await sheetAdmin(id, true); toast('取り消しました');
    }, { reason: '理由', back: id });
  },
  askOff() {
    const id = S.pid, p = find(id);
    ask('この練習を中止にしますか?', brief(p) + `<p class="note bad">参加者${p.count}人、キャンセル待ち${p.waiting}人がいます。中止は元に戻せません。</p><fieldset class="pick why"><legend>中止の理由<small>メンバーにも見えます</small></legend>${Object.entries(OFFK).map(([k, t]) => `<label><input type="radio" name="offk" id="ofk-${k}" value="${k}"><span>${t}</span></label>`).join('')}</fieldset>`, '中止にする', 'bad', async () => {
      const kind = ($('[name=offk]:checked') || {}).value; if (!kind) throw new Error('中止の理由を選んでください。'); if (kind === 'other' && !val('ask-reason').trim()) throw new Error('「その他」のときは、くわしい理由を書いてください。'); const r = await call('admin.callOff', { id, kind, reason: val('ask-reason') }), why = r.reason; await refreshAdmin();
      openSheet('中止にしました', `<p>参加予定だった人の、アプリのベルに出しました。${{ 11: 'メールとLINEも、届く人に送りました。', 10: 'メールを登録している人には、メールも送りました。', '01': '公式LINEを友だち追加した人には、LINEも送りました。' }[(S.admin.settings.offMail === 'on' ? '1' : '0') + (S.admin.settings.offLine === 'on' ? '1' : '0')] || '<b>メールとLINEは、送っていません。</b>'}</p><p>みんなに伝わるように、LINEグループでも知らせてください。</p>${(r.missed || []).length ? `<p class="note warn"><b>メールもLINEも届かない人</b><br>${r.missed.map(n => esc(n) + 'さん').join('、')}</p>` : ''}<div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。${why ? '\n理由: ' + why : ''}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    }, { reason: 'くわしい理由', back: id });
  },
  async stats() {
    S.sr = { tab: 'rec', sub: 'p', year: today().slice(0, 4), v: '', who: '', ...S.sr, d: null }; openSheet('記録と統計', `<div id="sr">${loading}</div>`, { cls: 'tall' });
    try { const d = await call('admin.stats'); S.sr.d = d; srDraw(true); } catch (e) { if ($('#sr')) $('#sr').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; }
  },
  srBack() { openSheet('記録と統計', '<div id="sr"></div>', { cls: 'tall' }); srDraw(true); $('.sheet').scrollTop = S.sr.y || 0; },
  srTab(b) { S.sr.tab = b.dataset.k; srDraw(true); }, srSub(b) { S.sr.sub = b.dataset.k; srDraw(true); }, srYear(b) { S.sr.year = b.dataset.k; srDraw(); },
  srOpen(b) { S.sr.y = $('.sheet').scrollTop; S.sr.id = b.dataset.id; srOne(); },
  hostMe(b) { const on = !!b.dataset.on; busy(b, async () => { const r = await call('staff.host', { id: b.dataset.id, on }); put(r); sheetDetail(find(r.id)); toast(on ? '当日の運営になりました' : '運営をやめました'); }); },
  /** 管理者が運営の人を選ぶ。終わった練習も直せる */
  async hostPick(b) {
    const id = b.dataset.id, back = b.dataset.log || ''; openSheet('当日の運営', loading); await needAdmin(); const p = S.admin.practices.find(x => x.id === id); if (!p) return closeSheet();
    const l = S.admin.members.filter(m => m.status === 'active' && (m.admin || m.staff) || p.hostIds.includes(m.id)), on = new Set(p.people.map(x => x.name));
    openSheet('当日の運営', `${brief(p)}<form data-f="hosts" data-id="${id}" data-log="${back}"><p class="sub">2人まで選べます。</p>${l.map(m => `<label class="chk"><input type="checkbox" name="h" value="${m.id}" id="ho-${m.id}" ${p.hostIds.includes(m.id) ? 'checked' : ''}><span>${esc(m.name)}<small>${m.admin ? '管理者' : m.staff ? '運営スタッフ' : '今は運営スタッフではありません'}${on.has(m.name) ? '・この練習に参加' : ''}</small></span></label>`).join('')}<p class="note">ほかの人を選びたいときは、先に「管理」→「メンバー」で「運営スタッフにする」を押してください。管理者が参加する日は、選ばなくても大丈夫です。</p><p class="err" role="alert"></p><div class="stack"><button class="btn">この人にする</button></div></form>`, { up: back ? 'hostLog' : '' });
  },
  async hostLog(b) {
    const ym = S.hlYm = (b && b.dataset.ym) || S.hlYm || today().slice(0, 7); openSheet('運営とお金の記録', `<div id="hl">${loading}</div>`);
    let d; try { [d] = await Promise.all([call('admin.hostLog', { ym }), needAdmin()]); } catch (e) { if ($('#hl')) $('#hl').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; return; } if (!$('#hl') || S.hlYm !== ym) return;
    const sum = d.list.reduce((n, x) => n + x.cash, 0), yen_ = n => `<b class="num">${n.toLocaleString()}</b>円`, mo = (n, l, ic) => `<button class="ib" data-a="hostLog" data-ym="${addMonth(ym, n)}" aria-label="${l}">${icon(ic)}</button>`;
    $('#hl').innerHTML = `<div class="mon">${mo(-1, '前の月', 'left')}<h2>${ym.slice(0, 4)}年 <span class="num">${+ym.slice(5)}</span>月</h2>${mo(1, '次の月', 'right')}</div>${d.list.length ? `<p class="note">この月の現金の合計 ${yen_(sum)}</p>` : empty('cal', 'この月に終わった練習はありません。')}${d.list.map(x => `<div class="cx"><p><b>${mdw(x.date)}</b> ${x.start}〜${x.end}<br>${esc(x.venue)}</p><p class="hlg">${x.hosts.length ? `運営 <b>${x.hosts.map(n => esc(n) + 'さん').join('、')}</b>${x.auto ? '<small>管理者が参加</small>' : ''}` : '<span class="due">運営が決まっていませんでした</span>'}</p><p>現金 ${yen_(x.cash)}(${x.cashN}人)　チケット ${x.ticketN}枚</p>${x.by.length ? `<p class="sub">支払いを記録した人: ${x.by.map(esc).join('、')}</p>` : ''}${x.id ? `<button class="lt sm" data-a="hostPick" data-id="${x.id}" data-log="1">運営の人を直す</button>` : ''}</div>`).join('')}<p class="sub">金額は、受付で「現金」を押した分です。押し忘れた分は入りません。</p>`;
  },
  askDel() { askDelete([S.pid], S.pid); },
  answer(b) { busy(b, async () => { const r = await call('answer', { waitId: b.dataset.w, yes: true }); put(r); closeSheet(); toast('参加が確定しました'); popup(); }); },
  decline(b) { busy(b, async () => { const r = await call('answer', { waitId: b.dataset.w, yes: false }); put(r); closeSheet(); toast('次の人に案内します'); popup(); }); },
  later(b) { const adm = !!b.closest('.adm'); b.dataset.w.split(',').forEach(x => S.later.add(x)); closeSheet(); popup(); if (!layer.innerHTML) toast(adm ? '上の赤い帯から、いつでも見られます' : '「練習」の上に残しておきます'); },
  async alerts() {
    S.belShow = belList(); const n = belNew(); // 開いている間は「新着」の印を残す
    if (n) call('bell.seen').then(r => { if (S.bell) S.bell.at = r.at; render(); }, () => {});
    if (!S.me.admin) return openSheet('お知らせ', `<div id="ah">${belHtml()}</div>`);
    S.ahTab = S.inbox && !S.inbox.alerts.length && n ? 'me' : S.inbox && S.inbox.alerts.length ? 'in' : S.ahTab || 'in'; openSheet('お知らせ', `<div id="ah">${alertsHtml()}</div>`);
    try { const r = await call('admin.alerts'); S.ah = Array.isArray(r) ? { alerts: r, sent: [] } : r; /* Google側が古いときも開けるように */ } catch (e) { if ($('#ah')) $('#ah').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; return; }
    if (!$('#ah')) return;
    $('#ah').innerHTML = alertsHtml(); if (S.ahTab === 'in') ahSeen();
  },
  /** お手紙のお知らせから、宇宙人のお手紙を開く */
  async toLetters() { closeSheet(); S.tab = 'alien'; S.alTab = 'room'; render(); scrollTo(0, 0); await loadAlien(); if (S.tab === 'alien' && S.al && S.al.started) A.alLetters(); },
  kinds(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id), box = (c, k, l) => `<label class="kc"><input type="checkbox" id="kd-${c}-${k}" value="${c}:${k}" ${m.kinds.includes(`${c}:${k}`) ? 'checked' : ''}>${l}</label>`;
    openSheet(`${m.name}さんへのお知らせ`, `<form data-f="kinds" data-id="${m.id}">${KINDS.map(([k, t, h]) => `<div class="kr"><span><b>${t}</b>${h ? `<small>${h}</small>` : ''}</span>${box('mail', k, 'メール')}${box('line', k, 'LINE')}</div>`).join('')}<p class="note">練習についてのLINEは、開始${esc(S.admin.settings.lineHours)}時間前から届きます。「参加申請と退会」のLINEは、いつでも届きます。<br>印をはずしても、上のベルには全部残ります。</p><p class="err" role="alert"></p><div class="stack"><button class="btn">保存する</button></div></form>`);
  },
  ahTab(b) { S.ahTab = b.dataset.k; $('#ah').innerHTML = alertsHtml(); if (S.ahTab === 'in' && S.ah) ahSeen(); },
  seen(b) { busy(b, async () => { await call('admin.seen', { upto: b.dataset.u }); S.inbox.alerts = []; closeSheet(); render(); }); },
  toAdmin() { const x = S.inbox; S.aTab = x.offers.length || x.guests ? 'practice' : 'member'; S.tab = 'admin'; S.aPast = false; render(); scrollTo(0, 0); load('admin', true); },
  answerFor(b) {
    const { w, n, yes } = b.dataset;
    ask(yes ? `${n}さんを参加にしますか?` : `${n}さんの分を断りますか?`, `<p class="note">${yes ? '本人から参加の返事をもらったときに使います。' : '次に待っている人へ、自動で案内します。'}</p>`, yes ? '参加にする' : '断る', yes ? '' : 'bad', async () => { await call('admin.answer', { waitId: w, yes: !!yes }); await refreshAdmin(); closeSheet(); toast(yes ? '参加確定にしました' : '次の人に案内します'); });
  },
  deskEdit(b) { S.st.edit = S.st.edit === b.dataset.e ? '' : b.dataset.e; drawDesk(); },
  walkOpen() { S.st.walk = !S.st.walk; drawDesk(); },
  deskFold() {
    const id = S.pid; S.fold = folded(id) ? S.fold.filter(x => x !== id) : S.fold.concat(id);
    try { localStorage.setItem(FOLD, JSON.stringify({ d: today(), l: S.fold })); } catch (e) { /* 覚えられなくても動作に影響なし */ }
    drawDesk();
  },
  /** 運営が、ほかの人の遅刻を付ける。先に画面を変え、裏で保存する */
  late(b) {
    const { e, id } = b.dataset, x = find(id).people.find(v => v.id === e), on = !x.late; if (b.disabled) return;
    if (x.late === 'self') return ask(`${x.name}さんの遅刻を取り消しますか?`, `<p>本人が知らせた遅刻です。${x.note ? `</p><p class="note"><b>${esc(x.note)}</b></p><p>` : ''}まちがえて取り消しても、もう一度アイコンを押すと戻ります。</p>`, '取り消す', 'bad', async () => { const r = await call('staff.late', { entryId: e, on: false }); lateDone(r); sheetDetail(r); toast(`${x.name}さんの「遅れます」を消しました`); }, { back: id });
    b.disabled = true;
    const show = v => { b.closest('li').classList.toggle('late', v); b.setAttribute('aria-pressed', v); const m = b.querySelector('.lt_'); if (m) m.remove(); if (v) b.querySelector('.fa').insertAdjacentHTML('beforeend', LATE); };
    show(on);
    call('staff.late', { entryId: e, on }).then(r => { lateDone(r); toast(on ? `${x.name}さんに「遅れます」を付けました` : `${x.name}さんの「遅れます」を消しました`); }, er => { show(!on); toast(er.message); }).then(() => { b.disabled = false; });
  },
  lateForm(b) {
    const p = find(b.dataset.id), me = p.people.find(x => x.me && !x.guest);
    openSheet('遅刻します', `<form data-f="late" data-id="${p.id}">${brief(p)}<label class="f"><span>ひとこと<small>書かなくてもかまいません。みんなに見えます(20文字まで)</small></span><input id="lt-note" name="note" maxlength="20" value="${esc(me.note || '')}" placeholder="例: 20時ごろ着きます" autocomplete="off"></label><p class="err" role="alert"></p><div class="stack"><button class="btn">知らせる</button>${me.late ? `<button type="button" class="btn line" data-a="lateOff" data-id="${p.id}">遅刻を取り消す</button>` : ''}<button type="button" class="btn line" data-a="lateBack" data-id="${p.id}">戻る</button></div></form>`);
  },
  lateBack(b) { sheetDetail(find(b.dataset.id)); },
  lateOff(b) { busy(b, async () => { const r = await call('late', { id: b.dataset.id, on: false }); lateDone(r); sheetDetail(r); toast('遅刻を取り消しました'); }); },
  deskReload(b) { busy(b, loadDesk); },
  stOpen(b) { S.st.mode = b.dataset.k; openSheet('キャンセル一覧', '<div id="stf"></div>'); loadStaff(); },
  mYear(b) { S.mYear = b.dataset.k; A.mSort(); },
  mSort(b) { if (b) mem.set(b.dataset.s, b.dataset.k || null); const y = scrollY; if (S.tab === 'staff') drawStaff(); else render(); scrollTo(0, y); },
  stMode(b) { S.st.mode = b.dataset.k; S.st.ym = S.st.ym || today().slice(0, 7); render(); loadStaff(); },
  stReload(b) { busy(b, loadStaff); },
  stMonth(b) { S.st.ym = addMonth(S.st.ym, +b.dataset.n); loadStaff(); },
  stFilter(b) { S.st.filter = b.dataset.k; drawStaff(); },
  stExcuse(b) { busy(b, async () => { await call('admin.excuse', { cancelId: b.dataset.c, on: !!b.dataset.on }); await loadStaff(); toast(b.dataset.on ? '回数に数えないようにしました' : '数えるように戻しました'); if (S.admin) refreshAdmin().catch(() => {}); }); },
  toMember(b) { sheetMember(b.dataset.id); },
  mark(b) {
    const { e: id, f } = b.dataset, x = S.st.today.practices.flatMap(p => p.entries.map(e => ({ p, e }))).find(v => v.e.id === id), m = marks.get(id) || {};
    if (f === 'arrived') { x.e.arrived = !x.e.arrived; m.arrived = x.e.arrived; } else { x.e.paid = x.e.paid === f ? '' : f; x.e.amount = x.e.paid === 'cash' ? x.p.fee : 0; m.paid = x.e.paid; if (x.e.paid && S.st.today.checkin && !x.e.arrived) { x.e.arrived = true; m.arrived = true; } } // 支払った人は、来た人
    if (f !== 'arrived' || !S.st.today.pay) S.st.edit = '';
    markNo++; marks.set(id, m); drawDesk(); mstat('保存しています…');
    const n = document.querySelector(`[data-a=mark][data-e="${id}"][data-f=${f}]`); if (n) n.focus({ preventScroll: true });
    clearTimeout(markTimer); markTimer = setTimeout(flushMarks, 900);
  },
  walkIn(b) { const m = val('wk-' + b.dataset.id); if (!m) return toast('追加する人を選んでください'); busy(b, async () => { await flushMarks(); S.st.today = await call('staff.add', { id: b.dataset.id, memberId: m }); S.st.walk = false; drawDesk(); toast('参加者に追加しました'); load('list', true); }); },
  leave() {
    if (S.me.dev) return openSheet('退会について', '<p>このアプリの開発者は、退会できないようにしてあります。</p><div class="stack"><button class="btn line" data-a="close">閉じる</button></div>');
    if (S.me.admin) return openSheet('退会について', '<p>管理者は、そのままでは退会できません。先に、別の管理者に「管理者から外す」をしてもらってください。</p><div class="stack"><button class="btn line" data-a="close">閉じる</button></div>');
    const l = (S.page ? S.page.joined : []).filter(e => !['finished', 'cancelled', 'ongoing'].includes(e.phase)), sd = l.some(e => e.date === today());
    openSheet('退会しますか?', `<p class="soft">お休みが続いても、気にしなくて大丈夫です。<br>また打ちたくなったら、いつでも来てくださいね。</p><div class="stack"><button class="btn xl" data-a="close">このままにする</button></div>${l.length ? `<p class="note">退会すると、これからの参加予定 ${l.length}件は取り消されます。${sd ? '今日の分は、当日キャンセルになります。' : ''}</p>` : ''}<p class="err" role="alert"></p><div class="stack"><button class="btn line" data-a="leaveGo">退会する</button></div>`);
  },
  leaveGo(b) { busy(b, async () => { const me = await call('leave'); forget(); S.me = me; S.bye = true; closeSheet(); render(); scrollTo(0, 0); }); },
  askLeave(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask('退会にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>これからの参加予定とキャンセル待ちを取り消し、メールアドレスを消します。参加の記録は残ります。</p>`, '退会にする', 'bad', async () => {
      await call('admin.leave', { memberId: m.id }); await refreshAdmin();
      openSheet('退会にしました', `<p><b>${esc(m.name)}</b>さんを、LINEグループからも外してください。</p><div class="stack"><button class="btn" data-a="close">わかりました</button></div>`);
    });
  },
  askStaff(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask(m.staff ? '運営スタッフから外しますか?' : '運営スタッフにしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.staff ? '受付とキャンセル一覧を使えなくなります。' : '今日の受付、支払いの記録、キャンセル一覧(理由と当日キャンセルの回数を含む)を使えるようになります。'}</p>`, m.staff ? '外す' : '運営スタッフにする', m.staff ? 'bad' : '', async () => { await call('admin.setStaff', { memberId: m.id, on: !m.staff }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
  mOpen() { const nx = S.admin.practices.find(p => p.date >= today() && !['cancelled', 'finished'].includes(p.phase)); sheetMonth(nx ? nx.date.slice(0, 7) : today().slice(0, 7)); },
  mMonth(b) { sheetMonth(addMonth(S.mYm, +b.dataset.n)); },
  gcal(b) { const u = gcalUrl(find(b.dataset.id)); if (window.liff && liff.isInClient && liff.isInClient()) liff.openWindow({ url: u, external: true }); else window.open(u, '_blank', 'noopener'); },
  homeOpen() { const u = location.href.split(/[?#]/)[0] + '?home=1'; if (window.liff && liff.isInClient && liff.isInClient()) liff.openWindow({ url: u, external: true }); else viewHome(); },
  homeDone() { start(); },
  webLogin(b) { busy(b, () => CCB_API.webLogin()); },
  mCopy() { navigator.clipboard.writeText($('#mtext').textContent).then(() => toast('コピーしました'), () => { getSelection().selectAllChildren($('#mtext')); toast('文を選びました。長押ししてコピーしてください'); }); },
  bulk() { if (!S.admin.venues.length) return openSheet('練習を作成', '<p class="note">先に学校を登録してください。一度登録すれば、次から選ぶだけです。</p><div class="stack"><button class="btn" data-a="editVenue">学校を登録する</button></div>'); bulkStart(); },
  bVenue(b) { const v = S.admin.venues.find(x => x.id === b.dataset.id); S.bulk.venueId = v.id; S.bulk.cap = v.capacity; bulkApply(); drawBulk(); },
  bSlot(b) { const x = slotList()[b.dataset.i]; S.bulk.free = false; S.bulk.s = x.s; S.bulk.e = x.e; bulkApply(); drawBulk(); },
  bMore() { S.bulk.more = !S.bulk.more; drawBulk(); },
  bList() { S.bulk.view = 'list'; S.bulk.gone = null; drawBulk(true); },
  bEdit(b) { S.bulk.at = +b.dataset.i; S.bulk.view = 'edit'; drawBulk(true); },
  bUndo() { S.bulk.items.push(S.bulk.gone); S.bulk.gone = null; bulkSort(S.bulk.items); drawBulk(); toast('元に戻しました'); },
  bClear() { ask('全部消しますか?', `<p class="note">選んだ${S.bulk.items.length}件を消して、最初からやり直します。もう登録してある練習は消えません。</p>`, '全部消す', 'bad', async () => { S.bulk = null; try { localStorage.removeItem(DRAFT); } catch (e) { /* 何もしない */ } bulkStart(); }, { to: 'bulk' }); },
  bCut(b) { S.bulk.cut = b.dataset.k; drawBulk(); },
  bFree() { S.bulk.free = true; drawBulk(); },
  bMonth(b) { S.bulk.ym = addMonth(S.bulk.ym, +b.dataset.n); drawBulk(); },
  bDay(b) {
    const k = S.bulk, i = k.items.findIndex(x => x.date === b.dataset.d && x.cur);
    if (i >= 0) k.items.splice(i, 1); else k.items.push({ date: b.dataset.d, venueId: k.venueId, start: k.s, end: k.e, capacity: k.cap, fee: k.fee, event: k.event, cur: true });
    bulkSort(k.items); drawBulk();
  },
  bNext() { S.bulk.items.forEach(x => { delete x.cur; }); S.bulk.view = 'pick'; drawBulk(true); toast('次の日にちを押してください'); },
  bDel(b) { const x = S.bulk.items.splice(+b.dataset.i, 1)[0]; delete x.cur; S.bulk.gone = x; drawBulk(true); },
  bSave(b) { busy(b, async () => { const k = S.bulk, r = await call('admin.bulk', { items: k.items.map(x => { const c = bulkCut(x); return { ...x, decideAt: c.keep ? '' : c.at, keep: !!c.keep }; }), openAt: k.openAt, min: k.min, note: k.note }); const ym = k.items[0].date.slice(0, 7); S.bulk = null; bulkKeep(); await refreshAdmin(); sheetMonth(ym); toast(`${r.count}件の練習を作りました`); }); },
  eSlot(b) { const x = slotList()[b.dataset.i]; $('#f-start').value = x.s; $('#f-end').value = x.e; },
  excuse(b) { busy(b, async () => { const d = await call('admin.excuse', { cancelId: b.dataset.c, on: !!b.dataset.on }); drawRec(d); toast(b.dataset.on ? '回数に数えないようにしました' : '数えるように戻しました'); refreshAdmin().catch(() => {}); }); },
  askDecline(b) {
    const w = b.dataset.w;
    ask('今回は参加しませんか?', brief(find(b.dataset.id)) + '<p class="note">次に待っている人へ席を案内します。キャンセルの記録には残りません。</p>', '参加しない', '', async () => { const r = await call('answer', { waitId: w, yes: false }); put(r); closeSheet(); toast('次の人に案内します'); });
  },
  guestForm(b) {
    const p = find(b.dataset.id);
    openSheet('ゲストを申請する', `${brief(p)}<form data-f="guest" data-id="${p.id}">${fld('ゲストのお名前', 'name', 'text', '', 'required maxlength="30"', '参加者の一覧に表示されます')}${fld('備考', 'note', 'text', '', 'maxlength="200" placeholder="経験年数など"', '任意')}<p class="note">管理者が承認すると参加人数に入ります。満員のときはキャンセル待ちになります。</p><p class="err" role="alert"></p><div class="stack"><button class="btn">申請する</button></div></form>`);
  },
  askGuestOff(b) {
    const { g, n, id } = b.dataset;
    ask(`${n}さんを取り消しますか?`, find(id) ? brief(find(id)) : '', '取り消す', 'bad', async () => { put(await call('guest.cancel', { guestId: g })); closeSheet(); toast('ゲストを取り消しました'); });
  },
  guestOk(b) { busy(b, async () => { const r = await call('admin.guest', { guestId: b.dataset.g, ok: true }); await refreshAdmin(); drawGuests(); toast(r.result === 'waiting' ? '承認しました。満員のためキャンセル待ちです' : '承認しました。参加確定です'); }); },
  /** ゲスト申請の一覧。ベルやメールから来たときも、ここで承認できる */
  async guestList() {
    if (S.inbox) S.inbox.alerts.forEach(a => S.later.add(a.id));
    openSheet('ゲストの申請一覧', '<p class="err" role="alert"></p><div id="gl"></div>'); drawGuests();
    try { S.admin = await call('admin.load'); S.inbox = S.admin.inbox; render(); drawGuests(); } catch (e) { if ($('#gl')) $('#gl').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; }
  },
  askGuestNo(b) { const { g, n } = b.dataset, l = !!$('#gl'); ask('ゲストを承認しませんか?', `<p class="note"><b>${esc(n)}さん</b><br>結果は、申請した人のマイページに出ます。メールなどの登録がある人には、お知らせも届きます。</p>`, '承認しない', 'bad', async () => { await call('admin.guest', { guestId: g, ok: false }); await refreshAdmin(); if (l) await A.guestList(); else closeSheet(); toast('承認しませんでした'); }, l ? { to: 'guestList' } : {}); },
  askHold() { const id = S.pid, p = find(id); ask('人数に関わらず開催しますか?', brief(p) + `<p class="note">現在${p.count}人です。メンバーには「開催決定」と表示されます。</p>`, '開催を決定する', '', async () => { await call('admin.hold', { id }); await refreshAdmin(); await sheetAdmin(id); toast('開催を決定しました'); }, { back: id }); },
  noshow(b) { busy(b, () => partsOp('admin.noshow', { entryId: b.dataset.e, on: !!b.dataset.on }, '記録しました')); },
  askLimit(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id), on = !m.rule.limited;
    ask(on ? '当日参加のみにしますか?' : '当日参加のみを解除しますか?', `<p class="note"><b>${esc(m.name)}</b><br>${on ? '当日に空きがあるときだけ申し込めるようになります。すでに決まっている参加予定は残ります。' : 'これまでどおり、事前に申し込めるようになります。これまでの当日キャンセルは、数え直しになります。'}</p>${on ? `<fieldset class="pick"><legend>期間<small>終わると自動で戻ります</small></legend>${[[14, '2週間'], [30, '1か月'], [60, '2か月']].map(([v, l], i) => `<label><input type="radio" name="days" id="ld-${v}" value="${v}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}</fieldset>` : ''}`, on ? '当日参加のみにする' : '解除する', on ? 'bad' : '', async () => { await call('admin.limit', { memberId: m.id, on, days: on ? +$('[name=days]:checked').value : 0 }); await refreshAdmin(); closeSheet(); toast(on ? '当日参加のみにしました' : '解除しました'); });
  },
  askArchive(b) {
    const id = b.dataset.id;
    ask('会場を一覧から外しますか?', '<p class="note">新しい練習で選べなくなります。登録済みの練習はそのまま残ります。</p>', '一覧から外す', 'bad', async () => { await call('admin.archiveVenue', { id }); await refreshAdmin(); closeSheet(); toast('一覧から外しました'); });
  },
  askMember(b) {
    const { id, op } = b.dataset, m = S.admin.members.find(x => x.id === id);
    const T = { approve: ['参加を承認しますか?', '練習の閲覧と申し込みができるようになります。', '承認する', '', '承認しました'], reject: ['申請を承認しませんか?', 'アプリは利用できません。後から承認に変更できます。', '承認しない', 'bad', '申請を承認しませんでした'],
      suspend: ['利用を停止しますか?', 'アプリを使えなくなります。まず「当日参加のみ」にする方法もあります。今後の参加予定とキャンセル待ちは取り消され、空いた席は待っている人に案内します。', '利用を停止', 'bad', '利用を停止しました'], restore: ['利用停止を解除しますか?', '再び練習に申し込めるようになります。以前の参加予定は戻りません。', '解除する', '', '利用停止を解除しました'] }[op];
    ask(T[0], `<p class="note"><b>${esc(m.name)}</b><br>${T[1]}</p>`, T[2], T[3], async () => { await call('admin.member', { memberId: id, op, reason: val('ask-reason') }); await refreshAdmin(); closeSheet(); toast(T[4]); }, op === 'suspend' ? { reason: '理由(本人に表示)' } : {});
  },
  askLeader(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id), old = S.admin.members.find(x => x.leader && x !== m);
    ask(m.leader ? '代表から外しますか?' : 'サークルの代表にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.leader ? '代表がいない間は、だれも覚え書きを書けません。' : `練習の記録に「覚え書き」を書けるようになります。${old ? `<br>今の代表の${esc(old.name)}さんは、代表ではなくなります。` : ''}`}</p>`, m.leader ? '代表から外す' : '代表にする', m.leader ? 'bad' : '', async () => { await call('admin.leader', { memberId: m.id, on: !m.leader }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
  askAdmin(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask(m.admin ? '管理者から外しますか?' : '管理者にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.admin ? '管理画面を使えなくなります。' : '練習・メンバー・会場のすべてを管理できるようになります。'}</p>`, m.admin ? '管理者から外す' : '管理者にする', m.admin ? 'bad' : '', async () => { await call('admin.setAdmin', { memberId: m.id, on: !m.admin }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
};
/** 管理者へのお知らせを、見たことにする */
const ahSeen = () => { const l = S.ah.alerts; if (l.some(a => a.unread)) call('admin.seen', { upto: l[0].at }).then(() => { if (S.inbox) S.inbox.alerts = []; render(); }, () => {}); };
const jmCount = () => { const b = $('#jm-go'), n = S.jm.size; if (b) { b.disabled = !n || n > 30; b.textContent = n > 30 ? '一度に選べるのは30件までです' : n ? `${n}件を確認する` : '練習を選んでください'; } };
const val = id => (document.getElementById(id) || {}).value || '';
async function partsOp(action, data, msg) { const id = S.pid; await call(action, { id, ...data }); await refreshAdmin(); await sheetAdmin(id, true); toast(msg); }

/** 遅刻が変わったあと、一覧・ひとこと・受付に反映する */
function lateDone(r) {
  put(r); if (S.st.today) S.st.today.practices.filter(p => p.id === r.id).forEach(p => p.entries.forEach(e => { const x = r.people.find(v => v.id === e.id); if (x) { e.late = !!x.late; e.note = x.note; } }));
  if (S.pid === r.id) { const b = $('#lates'); if (b) b.outerHTML = lateBox(r); drawDesk(); }
}
const F = {
  async alMemo(d) { const p = S.alPhNow; S.al = await alDo('memo', { i: p.i, memo: d.memo }); const t = S.al.event.memo; [p, ...(S.alPh || []).filter(x => x.i === p.i)].forEach(x => { if (t) x.memo = t; else delete x.memo; }); alDraw(); alPhoto(p, S.alPhNew); toast(t ? 'メモを残しました' : 'メモを消しました'); },
  async alName(d) { S.al = await alDo('name', { name: d.name }); closeSheet(); alDraw(); alMove('hop', 1800, d.name.trim() ? `${d.name.trim()}! いい名前。` : ''); },
  async bEdit(d, form) {
    if (d.end <= d.start) throw new Error('終了は、開始より後の時間にしてください。');
    const x = S.bulk.items[form.dataset.i]; delete x.cur;
    Object.assign(x, { date: d.date, start: d.start, end: d.end, venueId: d.venueId, capacity: d.capacity, fee: d.fee, event: !!d.event }); const was = (delete x.cut, bulkCut(x)), at = (d.decideAt || '').replace('T', ' '); if (d.keep) { if (!was.keep) x.cut = 'none'; } else if (at && at !== was.at && at !== form.dataset.cut) x.cut = at;
    bulkSort(S.bulk.items); A.bList(); toast('直しました');
  },
  async kinds(d, form) { const r = await call('admin.kinds', { memberId: form.dataset.id, kinds: [...form.querySelectorAll('input:checked')].map(x => x.value) }); S.admin.members.find(x => x.id === form.dataset.id).kinds = r.kinds; closeSheet(); render(); toast('保存しました'); },
  async late(d, form) { const r = await call('late', { id: form.dataset.id, on: true, note: d.note }); lateDone(r); sheetDetail(r); toast('遅れることを知らせました'); },
  async apply(d) { S.bye = false; S.me = await call('apply', d); render(); scrollTo(0, 0); },
  async practice(d, form) {
    const id = form.dataset.id, o = find(id), r = await call('admin.savePractice', { ...d, id, event: form.elements.event.checked, keep: form.elements.keep.checked }); await refreshAdmin();
    if ((o.date !== r.date || o.start !== r.start || o.end !== r.end || place(o) !== place(r)) && r.count + r.waiting) openSheet('変更を保存しました', `<p>申し込んでいる人に、変更を知らせてください。</p><div class="stack">${share('LINEで変更を知らせる', `${head(r)}\n日時または会場が変わりました。\n変更前: ${mdw(o.date)} ${o.start}〜${o.end} ${place(o)}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    else { closeSheet(); toast('変更を保存しました'); }
  },
  async email(d) { const r = await call('email', d); S.page.email = r.email; render(); toast(r.email ? '確認のメールを送りました' : '登録を消しました'); },
  async guest(d, form) { put(await call('guest.apply', { ...d, id: form.dataset.id })); closeSheet(); toast('ゲストを申請しました'); },
  async settings(d, form) { const v = (c, i) => form.querySelectorAll(c)[i].value; await call('admin.settings', { ...d, useCheckin: form.useCheckin.checked ? 'on' : 'off', usePay: form.usePay.checked ? 'on' : 'off', offerLine: form.offerLine.checked ? 'on' : 'off', offMail: form.offMail.checked ? 'on' : 'off', offLine: form.offLine.checked ? 'on' : 'off', ...(form.useAlien ? { useAlien: form.useAlien.checked ? 'on' : 'off', ...Object.fromEntries([['alienNotes', '.an'], ['alienReplyInvite', '.ra'], ['alienReplyNote', '.rb'], ['alienReplyNut', '.rc']].map(([k, c]) => [k, [...form.querySelectorAll(c)].map(x => x.value.replace(/\|/g, '')).join('|')])) } : {}), slots: [...form.querySelectorAll('.sn')].map((x, i) => [x.value.replace(/[,|]/g, ''), v('.ss', i), v('.se', i)].join(',')).join('|') }); await refreshAdmin(); S.st.today = null; toast('設定を保存しました'); },
  async memo(d, form) { const r = await call('admin.memo', { id: form.dataset.id, memo: d.memo }); Object.assign(S.sr.d.list.find(x => x.id === form.dataset.id), r); srOne(); toast('覚え書きを保存しました'); },
  async hosts(d, form) { const { id, log } = form.dataset, ids = [...form.querySelectorAll('input:checked')].map(x => x.value); if (ids.length > 2) throw new Error('2人まで選べます。'); const r = await call('admin.hosts', { id, ids }); put(r); await refreshAdmin(); if (log) A.hostLog(); else sheetDetail(find(id)); toast('当日の運営を決めました'); },
  async venue(d, form) { await call('admin.saveVenue', { ...d, id: form.dataset.id, noParking: form.elements.noParking.checked }); await refreshAdmin(); closeSheet(); toast('会場を保存しました'); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'backdrop') { if (e.target === b && !b.querySelector('form')) b.dataset.up ? A[b.dataset.up](b) : closeSheet(); return; }
  A[b.dataset.a](b);
});
// 設定で開いた所を覚える。入力のまちがいが閉じた所にあるときは開く
document.addEventListener('toggle', e => { const t = e.target; if (t.classList && t.classList.contains('stg') && t.isConnected) { S.stg = S.stg || new Set(); S.stg[t.open ? 'add' : 'delete'](t.dataset.k); } }, true);
document.addEventListener('invalid', e => { const t = e.target.closest('details'); if (t) t.open = true; }, true);
// まとめて作成の入力と、お知らせを受け取る人の印
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.b;
  if (k && S.bulk) { S.bulk[k] = t.type === 'checkbox' ? t.checked : t.value; bulkApply(); markBulk(); if (k === 'cutT' || k === 'cutH') document.querySelectorAll('.cutt').forEach((e, i) => { e.textContent = cutText(S.bulk.items[i]); }); }
  if (t.dataset.c === 'keep') { $('#f-decideAt').disabled = t.checked; return; }
  if (t.dataset.c === 'alOpen') { const on = t.checked; t.disabled = true; alDo('open', { on }).then(v => { S.al = v; toast(on ? '遊びに来てもらえるようにしました' : '星を公開しないようにしました'); }, x => { t.checked = !on; toast(x.message); }).finally(() => { t.disabled = false; }); return; }
  if (t.dataset.c === 'bven') { $('#f-capacity').value = bulkVenue(t.value).capacity; return; }
  if (t.name === 'stop') { $('#stop-f').hidden = t.value !== 'own'; return; }
  if (t.dataset.c === 'sr') { S.sr[t.dataset.k] = t.value; srDraw(); return; }
  if (t.dataset.c === 'jm') { t.checked ? S.jm.add(t.value) : S.jm.delete(t.value); return jmCount(); }
  if (t.dataset.c === 'del') { t.checked ? S.del.add(t.value) : S.del.delete(t.value); return delCount(); }
  if (t.dataset.c === 'why') { $('#why-more').hidden = t.value !== 'その他'; return; }
  if (t.dataset.c === 'belal') { mem.set(BELAL, t.checked ? null : 'off'); S.belShow = belList(); $('#ah').innerHTML = S.me.admin ? alertsHtml() : belHtml(); render(); return; }
  if (t.dataset.c === 'pref') {
    const g = id => ($(id) ? $(id).checked : false); t.disabled = true;
    return call('prefs', { offerMail: g('#pf-mail'), offerLine: $('#pf-line') ? g('#pf-line') : !!S.page.offerLine, offMail: $('#pf-off') ? g('#pf-off') : S.page.offMail !== false, guestMail: $('#pf-guest') ? g('#pf-guest') : S.page.guestMail !== false }).then(r => { Object.assign(S.page, r); if ($('#pf-none')) $('#pf-none').innerHTML = noReach(S.page); toast(t.checked ? '届くようにしました' : '届かないようにしました'); }, e => { t.checked = !t.checked; toast(e.message); }).then(() => { t.disabled = false; });
  }
  if (t.dataset.c === 'notify') { t.disabled = true; call('admin.notify', { memberId: t.dataset.id, on: t.checked }).then(() => { const m = S.admin.members.find(x => x.id === t.dataset.id); m.notify = t.checked; render(); toast(t.checked ? `${m.name}さんに届くようにしました` : `${m.name}さんには送りません`); }, x => { t.checked = !t.checked; toast(x.message); }).then(() => { t.disabled = false; }); }
});
// 横スワイプで下のメニューを切り替える(画面の端は、LINEの「戻る」と重なるので使わない)
let sw = null;
app.addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest('input,textarea,select') ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, { passive: true });
app.addEventListener('touchend', e => {
  if (!sw || !S.me || S.me.status !== 'active' || layer.innerHTML) return;
  const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, quick = Date.now() - sw.t < 700; sw = null;
  if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
  const l = ['list', 'me', 'help'].concat(S.me.admin ? ['admin'] : S.me.staff ? ['staff'] : []), k = l[l.indexOf(S.tab) + (dx < 0 ? 1 : -1)];
  if (!k) return;
  S.tab = k; render(); $('main').classList.add(dx < 0 ? 'from-r' : 'from-l'); scrollTo(0, 0); load(k);
}, { passive: true });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; busy(e.submitter && e.submitter.classList.contains('btn') ? e.submitter : f.querySelector('.btn:not([type=button])'), () => F[f.dataset.f](Object.fromEntries(new FormData(f)), f)); });
document.addEventListener('keydown', e => {
  if (!layer.innerHTML) return;
  if (e.key === 'Escape') { const b = $('.back'); return $('.full') ? null : b && b.dataset.up ? A[b.dataset.up](b) : closeSheet(); }
  if (e.key !== 'Tab') return;
  const l = [...layer.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')], a = document.activeElement;
  if (e.shiftKey && (a === l[0] || a === $('.sheet,.full'))) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && a === l[l.length - 1]) { e.preventDefault(); l[0].focus(); }
});
// LINEに戻って開き直したときに、古い人数のまま申し込まないよう更新する
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); flushMarks(); } else if (S.me && S.me.status === 'active' && !layer.innerHTML && Date.now() - hiddenAt > 60000) { S.later.clear(); load('list', true).then(() => { if (S.tab === 'me' || S.tab === 'admin') load(S.tab, true); }); } });

/** 住所の後ろに付いた行き先。?tab=me / ?tab=help / ?p=練習ID。LINEで開くと liff.state の中に入ってくる */
const LINK = (() => {
  let q = new URLSearchParams(location.search); const st = q.get('liff.state'); if (st) q = new URLSearchParams(st.slice(st.indexOf('?') + 1));
  const tab = q.get('tab'), p = q.get('p') || ''; return { tab: ['me', 'help'].includes(tab) ? tab : '', g: tab === 'guests', p: /^[\w-]{1,40}$/.test(p) ? p : '' };
})();
async function start() {
  app.innerHTML = loading; closeSheet();
  Object.assign(S, { me: null, tab: 'list', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false, inbox: null, bell: null, ah: null, bulk: null, rule: {}, later: new Set(), extra: {}, bye: false, sync: '', old: {}, del: new Set(), st: { mode: 'members', ym: '', filter: 'all', months: {}, edit: '', walk: false } }); marks = new Map();
  S.tab = LINK.tab || 'list'; LINK.tab = '';
  S.uid = CCB_API.resume ? CCB_API.resume() : '';
  if (S.uid) { // ログイン済みなら、前回の画面を先に出す
    const c = recall(S.uid);
    S.me = c ? c.me : { status: 'active', circle: 'CCB', name: '' };
    if (c) { setNow(jst()); S.practices = c.d.practices; S.from = c.d.from; S.rule = c.d.rule; Object.assign(S, { alien: c.d.alien, contact: c.d.contact, other: c.d.other, friendUrl: c.d.friendUrl, guestMax: c.d.guestMax, rejoinMinutes: c.d.rejoinMinutes, sameDayDays: c.d.sameDayDays, sameDayLimit: c.d.sameDayLimit, offerHours: c.d.offerHours, offerHoursSameDay: c.d.offerHoursSameDay, decideTime: c.d.decideTime, ver: SERVER, keep: c.d, sync: '更新中' }); const nx = S.practices.find(p => p.date >= today() && p.phase !== 'finished'); S.ym = (nx ? nx.date : today()).slice(0, 7); render(); }
    await load('list', true); return S.tab === 'me' && S.practices ? load('me') : undefined;
  }
  try { const r = await CCB_API.start(); S.me = r.data; S.uid = CCB_API.uid ? CCB_API.uid() : ''; setNow(r.now); render(); if (S.me.status === 'active') { await load('list'); if (S.tab === 'me' && S.practices) load('me'); } }
  catch (e) { app.innerHTML = e.code === 'WEB' ? viewWeb() : `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度試す</button></div></div></div>`; }
}
window.CCB_START = start;
// ホーム画面に置くための案内。アイコンから開いたときは出ないように、住所から目印を消しておく
if (/[?&]home=1\b/.test(location.search)) { history.replaceState(null, '', location.pathname); viewHome(); } else start();
})();
