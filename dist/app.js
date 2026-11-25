import { uid, cleanText, progress, score, percentage, leaderboard, topicMastery, createInterview, setAnswer, setAbsent, finishInterview, canComplete, validateState } from './domain.js';
import { Store, STORAGE_KEY } from './store.js';
import { QuestionDraft } from './question-editor.js';

const $ = (selector, scope = document) => scope.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const icons = {
  logo: '<path d="M5 4h14v11a4 4 0 0 1-4 4h-5l-5 3V4Z"/><path d="m9 8 3 3-3 3m5 0h2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 3H20v19H6.5A2.5 2.5 0 0 1 4 19.5v-14A2.5 2.5 0 0 1 6.5 3Z"/><path d="M8 7h8m-8 4h6"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9H13a8.5 8.5 0 0 1 8 8v.5Z"/><path d="M8 10h8m-8 4h5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  moon: '<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 9 9 0 1 0 20.5 13Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 11h18m-13 5h2m4 0h2"/>',
  trophy: '<path d="M8 3h8v5a4 4 0 0 1-8 0V3Zm8 1h4v2a4 4 0 0 1-4 4M8 4H4v2a4 4 0 0 0 4 4m4 2v6m-5 3h10m-8 0v-3h6v3"/>',
  folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  shield: '<path d="m12 3 8 4v5c0 5-8 10-8 10S4 17 4 12V7l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  edit: '<path d="m16 3 5 5L9 20l-6 1 1-6L16 3Zm-3 3 5 5"/>',
  archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8m-10 4h6"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>'
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.chat}</svg>`;
const btn = (text, action, cls = 'primary', attrs = '', symbol = '') => `<button type="button" class="button ${cls}" data-action="${action}" ${attrs}>${symbol ? icon(symbol) : ''}${text}</button>`;
const iconBtn = (label, action, attrs = '', symbol = 'edit') => `<button type="button" class="icon-button" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(symbol)}</button>`;
const initials = name => name.trim().split(/\s+/).slice(0, 2).map(s => [...s][0]).join('').toUpperCase();
const avatar = (name, index = 0, cls = '') => `<span class="avatar tone-${index % 5} ${cls}" aria-hidden="true">${esc(initials(name))}</span>`;
const monthNow = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const monthLabel = month => `${['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'][Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;
const dateLabel = date => new Date(date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' });
const attrId = id => `data-id="${esc(id)}"`;
function themeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return `<button type="button" class="button secondary theme-toggle" data-action="toggle-theme" aria-label="${dark ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish'}" title="${dark ? 'Yorug‘ rejim' : 'Dark mode'}">${icon(dark ? 'sun' : 'moon')}<span>${dark ? 'Light' : 'Dark'}</span></button>`;
}
let store, loadError;
try { store = new Store(localStorage); } catch (error) { loadError = error; }
const ui = { groupSearch: '', questionSearch: '', interviewSearch: '', interviewFilter: 'all', showArchived: false, review: false, menu: false, activeQuestionSetId: null };
let confirmAction, toastTimer, questionDraft, questionDraftSetId;
const data = () => store.data;
const route = () => location.hash.slice(1).split('/');
const navigate = hash => { if (location.hash === `#${hash}`) render(); else location.hash = hash; };
function toast(message, error = false) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message; $('#toast').className = `visible ${error ? 'error' : ''}`;
  toastTimer = setTimeout(() => { $('#toast').className = ''; }, error ? 6500 : 3500);
}
function commit(mutator, message) {
  const result = store.update(mutator);
  render();
  if (message) toast(message);
  return result;
}
function empty(symbol, title, text, action = '') {
  return `<div class="empty-state"><div class="empty-art">${icon(symbol)}<span class="empty-spark">✦</span></div><h3>${title}</h3><p>${text}</p>${action}</div>`;
}
function heading(eyebrow, title, text, action = '') {
  return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${text}</p></div>${action}</div>`;
}
function searchInput(id, value, placeholder) {
  return `<div class="search-field">${icon('search')}<input type="search" id="${id}" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}"></div>`;
}
function statusPill(status) {
  return status === 'completed' ? '<span class="pill green"><span></span>Yakunlangan</span>' : '<span class="pill purple"><span></span>Davom etmoqda</span>';
}
function shell(content, section) {
  const activeCount = data().interviews.filter(i => i.status === 'active').length;
  const nav = [['home', 'grid', 'Bosh sahifa'], ['groups', 'users', 'Guruhlar'], ['questions', 'book', 'Savollar banki'], ['interviews', 'chat', 'Interviewlar']];
  return `<div class="app-shell ${ui.menu ? 'menu-open' : ''}">
    <button class="sidebar-scrim" data-action="toggle-menu" aria-label="Menyuni yopish"></button>
    <aside class="sidebar"><a href="#home" class="brand"><span class="brand-mark">${icon('logo')}</span>suhbat<span class="brand-dot">.</span></a>
      <div class="workspace-label">O‘QITUVCHI ISH MAYDONI</div>
      <nav aria-label="Asosiy menyu">${nav.map(([id, symbol, label]) => `<a class="nav-link ${section === id ? 'active' : ''}" href="#${id}" ${section === id ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span>${id === 'interviews' && activeCount ? `<span class="nav-count">${activeCount}</span>` : ''}</a>`).join('')}</nav>
      <div class="sidebar-note"><div class="note-icon">${icon('spark')}</div><strong>Kichik qadamlar.<br>Katta natijalar.</strong><p>Har bir suhbat — yangi imkoniyat.</p><span class="note-decoration">{ }</span></div>
      <div class="sidebar-bottom"><a class="nav-link ${section === 'backup' ? 'active' : ''}" href="#backup">${icon('download')}<span>Zaxira nusxa</span></a><div class="profile">${avatar('Ustoz', 0)}<div><strong>O‘qituvchi</strong><span>Shaxsiy ish maydoni</span></div><span class="online-dot"></span></div></div>
    </aside>
    <div class="main-shell"><header class="topbar"><div class="topbar-left">${iconBtn('Menyuni ochish', 'toggle-menu', 'class="mobile-menu"', 'menu')}<span class="breadcrumb">Ish maydoni <span>/</span> <strong>${({ home: 'Bosh sahifa', groups: 'Guruhlar', questions: 'Savollar banki', interviews: 'Interviewlar', backup: 'Zaxira nusxa' })[section]}</strong></span></div><div class="topbar-right">${themeButton()}<span class="local-status"><span class="online-dot"></span>Shu brauzerda saqlanadi</span><span class="topbar-divider"></span>${avatar('Ustoz', 0, 'small')}</div></header>
    <main id="main-content" class="main-content" tabindex="-1">${content}</main><footer class="footer"><span>Suhbat <span>·</span> O‘sishni birga kuzatamiz.</span><span>${icon('shield')} Ma’lumotlar shu brauzerda</span></footer></div></div>`;
}
function stats() {
  const d = data();
  const cards = [
    ['users', 'Faol guruhlar', d.groups.filter(g => !g.archived).length, 'Birgalikda o‘rganamiz', 'purple'],
    ['code', 'O‘quvchilar', d.students.filter(s => !s.archived && d.groups.some(g => g.id === s.groupId && !g.archived)).length, 'Har bir o‘quvchi muhim', 'blue'],
    ['book', 'Savollar banki', d.questions.length, 'Bilimni sinashga tayyor', 'orange'],
    ['trophy', 'Yakunlangan', d.interviews.filter(i => i.status === 'completed').length, 'Natijalar tarixda saqlanadi', 'green']
  ];
  return `<div class="stats-grid">${cards.map(([symbol, title, count, note, tone]) => `<div class="stat-card"><div class="stat-top"><span>${title}</span><span class="stat-icon ${tone}">${icon(symbol)}</span></div><strong>${count.toString().padStart(2, '0')}</strong><p>${note}</p></div>`).join('')}</div>`;
}
function interviewRow(i) {
  const done = i.participants.filter(p => ['done', 'absent'].includes(progress(p))).length;
  return `<a class="interview-row" href="#${i.status === 'completed' ? 'results' : 'interview'}/${esc(i.id)}"><span class="row-symbol ${i.status === 'completed' ? 'green' : 'purple'}">${icon(i.status === 'completed' ? 'trophy' : 'chat')}</span><div class="row-main"><strong>${esc(i.title)}</strong><span>${esc(i.groupName)} <span class="dot-separator">·</span> ${esc(monthLabel(i.month))}</span></div><div class="row-progress"><span>${done}/${i.participants.length} o‘quvchi</span><div class="progress-track"><span style="width:${done / i.participants.length * 100}%"></span></div></div>${statusPill(i.status)}${icon('arrow', 'row-arrow')}</a>`;
}
function homePage() {
  const d = data(); const groups = d.groups.filter(g => !g.archived);
  const steps = [groups.length > 0, d.students.some(s => !s.archived && groups.some(g => g.id === s.groupId)), d.questions.length > 0];
  return `${heading('XUSH KELIBSIZ, USTOZ!', 'Bugun yangi marralar sari <span class="heading-spark">✦</span>', 'Savollar bering, bilimni baholang va o‘sishni kuzating.', `<div class="date-chip">${icon('calendar')}${esc(monthLabel(monthNow()))}</div>`)}
    <section class="hero-banner"><div class="hero-copy"><span class="hero-tag"><span></span> HAR BIR O‘QUVCHIDA IMKONIYAT BOR</span><h2>Bilim suhbatdan<br>boshlanadi.</h2><p>Oylik interviewlarni bir joyda boshqaring.<br>Ko‘proq muloqot, kamroq hisob-kitob.</p>${btn('Yangi interview', 'new-interview', 'white', '', 'plus')}</div><div class="hero-art" aria-hidden="true"><span class="orbit orbit-one"></span><span class="orbit orbit-two"></span><span class="art-spark one">✦</span><span class="art-spark two">✧</span><div class="floating-code">${icon('code')}<span>hello, future!</span></div><div class="art-card"><div class="art-card-top"><span class="art-check">${icon('check')}</span><span>Ajoyib natija!</span><span>✦</span></div><div class="art-bars"><span></span><span></span><span></span><span></span><span></span></div><div class="art-card-line"></div><div class="art-card-bottom"><span>Har oy bir qadam oldinga</span>${icon('arrow')}</div></div><div class="floating-trophy">${icon('trophy')}</div></div></section>
    ${stats()}
    <div class="dashboard-grid"><section class="panel"><div class="panel-heading"><div><h2>So‘nggi interviewlar</h2><p>Davom ettiring yoki natijalarni ko‘ring</p></div><a class="text-link" href="#interviews">Barchasi ${icon('arrow')}</a></div>${d.interviews.length ? `<div class="interview-list">${d.interviews.slice(0, 4).map(interviewRow).join('')}</div>` : empty('chat', 'Birinchi suhbatni boshlaymizmi?', 'Guruh va savollarni tayyorlang, qolgan hisob-kitobni bizga qoldiring.', btn('Interview yaratish', 'new-interview', 'secondary', '', 'plus'))}</section>
    <section class="panel getting-started"><div class="panel-heading"><div><h2>Hammasi 3 qadamda</h2><p>Suhbatga tayyorlanamiz</p></div><span class="step-count">${steps.filter(Boolean).length}/3</span></div>${[['Guruh yarating', 'O‘quvchilaringiz uchun joy ajrating', 'groups'], ['O‘quvchilarni qo‘shing', 'Ro‘yxatni birdaniga kiriting', 'groups'], ['Savollarni tayyorlang', 'Bilimni ochadigan savollar bering', 'questions']].map(([title, text, link], n) => `<a href="#${link}" class="setup-step"><span class="step-number ${steps[n] ? 'complete' : ''}">${steps[n] ? icon('check') : `0${n + 1}`}</span><div><strong>${title}</strong><p>${text}</p></div>${icon('arrow')}</a>`).join('')}<div class="little-note">${icon('info')} Tayyor bo‘lgach, interviewni boshlang.</div></section></div>`;
}
function groupsPage() {
  const groups = data().groups.filter(g => g.archived === ui.showArchived && g.name.toLocaleLowerCase().includes(ui.groupSearch.toLocaleLowerCase()));
  return `${heading('BIRGA O‘RGANAMIZ', 'Guruhlar', 'Har bir guruh — kelajak dasturchilarining kichik jamoasi.', btn('Guruh yaratish', 'new-group', 'primary', '', 'plus'))}
    <div class="toolbar">${searchInput('group-search', ui.groupSearch, 'Guruhni qidirish…')}<label class="toggle-label"><input type="checkbox" id="show-archived" ${ui.showArchived ? 'checked' : ''}> Arxivdagi guruhlar</label></div>
    ${groups.length ? `<div class="group-grid">${groups.map((g, n) => {
      const students = data().students.filter(s => s.groupId === g.id && !s.archived);
      const interviews = data().interviews.filter(i => i.groupId === g.id);
      return `<article class="group-card"><div class="group-card-top"><span class="group-icon tone-${n % 5}">${icon('code')}</span><span class="pill ${g.archived ? '' : 'green'}">${g.archived ? 'Arxivda' : 'Faol guruh'}</span></div><h2><a href="#group/${esc(g.id)}">${esc(g.name)}</a></h2><p>${students.length} o‘quvchi <span class="dot-separator">·</span> ${interviews.length} interview</p><div class="group-card-bottom"><div class="avatar-stack">${students.slice(0, 4).map((s, index) => avatar(s.name, index)).join('')}${students.length > 4 ? `<span class="avatar remainder">+${students.length - 4}</span>` : ''}${!students.length ? '<span class="muted">Jamoa sizni kutmoqda</span>' : ''}</div><a href="#group/${esc(g.id)}" class="circle-link" aria-label="${esc(g.name)} guruhini ochish">${icon('arrow')}</a></div></article>`;
    }).join('')}</div>` : `<section class="panel">${empty('users', ui.groupSearch ? 'Guruh topilmadi' : ui.showArchived ? 'Arxiv hozircha bo‘sh' : 'Katta natijalar kichik guruhdan boshlanadi', ui.groupSearch ? 'Boshqa nom bilan qidirib ko‘ring.' : ui.showArchived ? 'Arxivlangan guruhlaringiz shu yerda ko‘rinadi.' : 'Birinchi guruhingizni yarating va o‘quvchilarni qo‘shing.', !ui.showArchived && !ui.groupSearch ? btn('Birinchi guruhni yaratish', 'new-group', 'primary', '', 'plus') : '')}</section>`}`;
}
function groupQuestionSetSection(id) {
  const g = data().groups.find(group => group.id === id);
  const sets = data().questionSets;
  const options = sets.map(set => '<option value="' + esc(set.id) + '" ' + (g.questionSetId === set.id ? 'selected' : '') + '>' + esc(set.name) + ' · ' + data().questions.filter(q => q.setId === set.id).length + ' savol</option>').join('');
  const current = sets.find(set => set.id === g.questionSetId);
  return '<section class="panel group-question-set"><div class="panel-heading"><div><h2>Savol to‘plami</h2><p>Biriktirilgan to‘plamdagi savollar interviewda chiqadi.</p></div>' + icon('book') + '</div><form data-form="group-question-set" data-id="' + esc(id) + '"><label class="field">Guruhga biriktirish<select name="questionSetId" ' + (!sets.length || g.archived ? 'disabled' : '') + '><option value="">To‘plam tanlanmagan</option>' + options + '</select></label><div class="group-set-actions">' + (g.archived ? '<span class="group-set-current">Arxivlangan guruhga yangi to‘plam biriktirib bo‘lmaydi.</span>' : !sets.length ? '<a class="button secondary" href="#questions">Avval savollar to‘plami yarating</a>' : '<button class="button primary" type="submit">' + icon('check') + 'Biriktirish</button>') + (current ? '<span class="group-set-current">Biriktirilgan: ' + esc(current.name) + '</span>' : '') + '</div></form></section>';
}
function groupPage(id) {
  const g = data().groups.find(g => g.id === id); if (!g) return notFound();
  const students = data().students.filter(s => s.groupId === id);
  const interviews = data().interviews.filter(i => i.groupId === id);
  return `<a class="back-link" href="#groups">${icon('back')} Guruhlarga qaytish</a>${heading('GURUH SAHIFASI', esc(g.name), `${students.filter(s => !s.archived).length} faol o‘quvchi · ${interviews.length} interview${g.archived ? ' · Arxivlangan' : ''}`, `<div class="button-row">${iconBtn('Guruh nomini tahrirlash', 'edit-group', attrId(id))}${btn(g.archived ? 'Arxivdan chiqarish' : 'Arxivlash', 'archive-group', 'secondary', attrId(id), 'archive')}${!g.archived ? btn('O‘quvchi qo‘shish', 'add-students', 'primary', attrId(id), 'plus') : ''}</div>`)}
    ${groupQuestionSetSection(id)}
    <div class="detail-grid"><section class="panel"><div class="panel-heading"><div><h2>O‘quvchilar</h2><p>Guruhingizning har bir a’zosi</p></div><span class="count-badge">${students.length}</span></div>${students.length ? `<div class="student-list">${students.map((s, n) => `<div class="student-row ${s.archived ? 'archived-row' : ''}">${avatar(s.name, n)}<div class="row-main"><strong>${esc(s.name)}</strong><span>${s.archived ? 'Arxivda' : 'Guruh a’zosi'}</span></div>${iconBtn('O‘quvchi ismini tahrirlash', 'edit-student', attrId(s.id))}${iconBtn(s.archived ? 'Arxivdan chiqarish' : 'O‘quvchini arxivlash', 'archive-student', attrId(s.id), 'archive')}</div>`).join('')}</div>` : empty('users', 'Jamoani yig‘amiz', 'Ismlarni bittadan yoki tayyor ro‘yxatdan qo‘shishingiz mumkin.', !g.archived ? btn('O‘quvchi qo‘shish', 'add-students', 'secondary', attrId(id), 'plus') : '')}</section>
    <section class="panel"><div class="panel-heading"><div><h2>Interviewlar tarixi</h2><p>Oyma-oy o‘sishni kuzating</p></div>${!g.archived ? iconBtn('Yangi interview', 'new-interview', `data-group="${esc(id)}"`, 'plus') : ''}</div>${interviews.length ? `<div class="interview-list compact">${interviews.map(interviewRow).join('')}</div>` : empty('calendar', 'Hali interview o‘tkazilmadi', 'Birinchi interviewdan keyin natijalar shu yerda saqlanadi.')}</section></div>`;
}
function questionsPage() {
  const sets = data().questionSets;
  if (!sets.length) return heading('YAXSHI SAVOL — YANGI FIKR', 'Savollar banki', 'Savollarni mavzu bo‘yicha to‘plang, keyin guruhga biriktiring.', btn('Yangi to‘plam', 'new-question-set', 'primary', '', 'plus')) + '<section class="panel question-set-empty">' + empty('book', 'Birinchi savol to‘plamini yarating', 'Masalan, JavaScript asoslari yoki HTML va CSS. Keyin uni kerakli guruhga biriktirasiz.', btn('Savol to‘plami yaratish', 'new-question-set', 'primary', '', 'plus')) + '</section>';
  if (!sets.some(set => set.id === ui.activeQuestionSetId)) ui.activeQuestionSetId = sets[0].id;
  const draft = getQuestionDraft();
  const visible = draft.rows.filter(q => q.text.toLocaleLowerCase().includes(ui.questionSearch.toLocaleLowerCase()));
  return `${heading('YAXSHI SAVOL — YANGI FIKR', 'Savollar banki', 'Mavzu bo‘yicha to‘plam tanlang, savollarni ketma-ket yozib bir marta saqlang.', btn('Yangi to‘plam', 'new-question-set', 'primary', '', 'plus'))}
    ${questionSetBar()}
    <div class="question-builder">
      <section class="builder-intro"><span class="builder-intro-icon">${icon('book')}</span><div><h2>Savollar muharriri</h2><p>Har bir kartochka — bitta savol. Istaganingizcha qo‘shing va tahrirlang.</p></div><span class="pill purple">Har biri 1 ball</span></section>
      <div class="toolbar builder-toolbar">${searchInput('question-search', ui.questionSearch, 'Savol matnidan qidirish…')}<span id="builder-count" class="muted">${draft.rows.filter(q => q.text.trim()).length} ta savol tayyor</span></div>
      <div class="question-cards">${visible.map(q => {
        const n = draft.rows.indexOf(q) + 1;
        const changed = !draft.base.some(saved => saved.id === q.id && saved.text === q.text.trim() && (saved.topicId || null) === (q.topicId || null));
        return `<article class="question-editor-card" data-question-card="${esc(q.id)}"><div class="editor-card-heading"><label for="question-${esc(q.id)}"><span class="question-number">${String(n).padStart(2, '0')}</span>${n}-savol</label><span class="editor-card-state ${changed ? 'unsaved' : ''}">${changed ? 'Qoralama' : 'Saqlangan'}</span></div><textarea id="question-${esc(q.id)}" class="question-editor-input" data-question-id="${esc(q.id)}" rows="3" maxlength="8000" placeholder="Savolingizni shu yerga yozing…" aria-describedby="builder-help">${esc(q.text)}</textarea>${questionTopicSelect(q, ui.activeQuestionSetId)}<div class="editor-card-footer"><span>${icon('chat')} Og‘zaki javob <span class="dot-separator">·</span> 1 ball</span><div class="row-actions">${iconBtn('Shu savoldan keyin qo‘shish', 'insert-question', attrId(q.id), 'plus')}${iconBtn('Savolni nusxalash', 'duplicate-question', attrId(q.id), 'copy')}${iconBtn('Savolni olib tashlash', 'remove-question', attrId(q.id), 'trash')}</div></div></article>`;
      }).join('') || empty('search', 'Mos savol topilmadi', 'Qidiruv matnini o‘zgartiring yoki yangi savol qo‘shing.')}</div>
      ${btn('Yana savol qo‘shish', 'new-question', 'add-question-card', '', 'plus')}
      <p id="builder-help" class="builder-help">${icon('info')} Bo‘sh yangi kartochkalar saqlanmaydi. Ctrl + Enter — keyingi savol.</p>
      <div class="builder-savebar"><div class="builder-save-status"><span class="save-status-icon">${icon('shield')}</span><div><strong id="builder-status">${draft.dirty ? 'O‘zgarishlar bankka saqlanmagan' : 'Barcha savollar saqlangan'}</strong><p id="builder-draft-note">${draft.persisted ? 'Qoralama shu oynada saqlanadi, sahifa yangilansa ham tiklanadi.' : 'Qoralamani saqlab bo‘lmadi. Bu oynani yopmang.'}</p></div></div><div class="button-row">${btn('Saqlanganini qayta ochish', 'reset-questions', 'text-button', draft.dirty ? '' : 'disabled')}${btn('Barchasini saqlash', 'save-questions', 'primary', draft.dirty ? '' : 'disabled', 'check')}</div></div>
    </div>`;
}

function getQuestionDraft() {
  const setId = ui.activeQuestionSetId;
  if (questionDraftSetId !== setId) { questionDraft = null; questionDraftSetId = setId; }
  if (!questionDraft) {
    let storage;
    try { storage = sessionStorage; } catch { /* The editor still works in memory. */ }
    const defaultSet = data().questionSets[0];
    const draftKey = defaultSet?.id === setId && defaultSet.name === 'Umumiy savollar' ? 'suhbat.question-draft.v1' : 'suhbat.question-draft.v1.' + (setId || 'none');
    questionDraft = new QuestionDraft(data().questions.filter(q => q.setId === setId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null })), storage, draftKey);
  }
  return questionDraft;
}
function updateBuilderStatus() {
  if (!$('#builder-status')) return;
  const draft = getQuestionDraft();
  $('#builder-status').textContent = draft.dirty ? 'O‘zgarishlar bankka saqlanmagan' : 'Barcha savollar saqlangan';
  $('#builder-count').textContent = `${draft.rows.filter(q => q.text.trim()).length} ta savol tayyor`;
  $('#builder-draft-note').textContent = draft.persisted ? 'Qoralama shu oynada saqlanadi, sahifa yangilansa ham tiklanadi.' : 'Qoralamani saqlab bo‘lmadi. Bu oynani yopmang.';
  $('[data-action="save-questions"]').disabled = !draft.dirty;
  $('[data-action="reset-questions"]').disabled = !draft.dirty && JSON.stringify(draft.base) === JSON.stringify(data().questions.filter(q => q.setId === ui.activeQuestionSetId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null })));
}
function focusQuestion(id) {
  const field = document.getElementById(`question-${id}`);
  if (!field) return;
  field.focus({ preventScroll: true });
  field.closest('.question-editor-card').scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function addQuestion(afterId, duplicate = false) {
  const draft = getQuestionDraft();
  const text = duplicate ? draft.rows.find(q => q.id === afterId)?.text || '' : '';
  const id = draft.add(afterId, text, duplicate);
  ui.questionSearch = '';
  render();
  focusQuestion(id);
}
function interviewsPage() {
  const all = data().interviews;
  const filtered = all.filter(i => (ui.interviewFilter === 'all' || i.status === ui.interviewFilter) && `${i.title} ${i.groupName} ${i.month}`.toLocaleLowerCase().includes(ui.interviewSearch.toLocaleLowerCase()));
  return `${heading('BILIMNI SUHBATDA KASHF ETING', 'Interviewlar', 'Bugungi suhbatdan keyingi oyning natijasigacha — hammasi shu yerda.', btn('Yangi interview', 'new-interview', 'primary', '', 'plus'))}<div class="toolbar"><div class="tabs" role="group" aria-label="Interview holati">${[['all', 'Barchasi'], ['active', 'Davom etmoqda'], ['completed', 'Yakunlangan']].map(([key, label]) => `<button class="tab ${ui.interviewFilter === key ? 'selected' : ''}" data-action="filter-interviews" data-filter="${key}" aria-pressed="${ui.interviewFilter === key}">${label}<span>${all.filter(i => key === 'all' || i.status === key).length}</span></button>`).join('')}</div>${searchInput('interview-search', ui.interviewSearch, 'Interview yoki guruh…')}</div><section class="panel">${filtered.length ? `<div class="interview-list spacious">${filtered.map(interviewRow).join('')}</div>` : empty('chat', all.length ? 'Interview topilmadi' : 'Har bir javob — o‘sish sari qadam', all.length ? 'Qidiruv yoki holat filtrini o‘zgartiring.' : 'Guruhni va savollarni tanlab, birinchi interviewni boshlang.', !all.length ? btn('Interview yaratish', 'new-interview', 'primary', '', 'plus') : '')}</section>`;
}
function runnerPage(id) {
  const i = data().interviews.find(i => i.id === id); if (!i) return notFound();
  if (i.status === 'completed') return resultsPage(id);
  const p = i.participants.find(p => p.id === i.cursor.studentId);
  const qIndex = i.cursor.questionIndex;
  const done = i.participants.filter(p => ['done', 'absent'].includes(progress(p))).length;
  const answered = p.answers.filter(a => a !== null).length;
  const ready = canComplete(i);
  let questionContent;
  if (p.absent) {
    questionContent = empty('users', 'O‘quvchi qatnashmadi', `${esc(p.name)} reytingda ko‘rsatilmaydi.`, btn('Qatnashmoqda deb belgilash', 'restore-participant', 'secondary', attrId(i.id), 'plus'));
  } else if (progress(p) === 'done' && !ui.review) {
    questionContent = `<div class="participant-done"><span class="success-ring">${icon('check')}</span><span class="eyebrow">SUHBAT YAKUNLANDI</span><h2>Barakalla, ${esc(p.name.split(' ')[0])}!</h2><p>Barcha ${i.questions.length} ta savol baholandi.</p><div class="score-display"><strong>${score(p)}<span> / ${i.questions.length}</span></strong><span class="pill green">${percentage(p)}%</span></div><div class="button-row centered">${btn('Javoblarni ko‘rish', 'review-answers', 'secondary')}${btn('Keyingi o‘quvchi', 'next-student', 'primary', attrId(i.id), 'arrow')}</div></div>`;
  } else {
    questionContent = `<div class="question-stage"><div class="question-stage-top"><span class="eyebrow">${qIndex + 1}-SAVOL <span>/ ${i.questions.length}</span></span><span class="point-tag">1 ball</span></div><h2 class="live-question">${esc(i.questions[qIndex].text)}</h2><p class="grading-hint">O‘quvchining javobini tinglang va baholang.</p><div class="answer-buttons">${btn('To‘g‘ri', 'answer', `answer-correct ${p.answers[qIndex] === true ? 'chosen' : ''}`, 'data-value="true"', 'check')}${btn('Noto‘g‘ri', 'answer', `answer-incorrect ${p.answers[qIndex] === false ? 'chosen' : ''}`, 'data-value="false"', 'close')}</div>${p.answers[qIndex] !== null ? `<p class="answer-saved">${icon('check')} Belgilangan: ${p.answers[qIndex] ? 'to‘g‘ri' : 'noto‘g‘ri'}. Bahoni o‘zgartirishingiz mumkin.</p>` : '<p class="answer-saved muted">Javob hali belgilanmagan</p>'}</div>`;
  }
  return `<a class="back-link" href="#interviews">${icon('back')} Interviewlarga qaytish</a>${heading(esc(i.groupName).toUpperCase(), esc(i.title), `${esc(monthLabel(i.month))} · ${i.questions.length} savol · Har bir to‘g‘ri javob 1 ball`, statusPill('active'))}
    <div class="interview-workspace"><aside class="panel participant-panel"><div class="panel-heading"><div><h2>O‘quvchilar</h2><p>${done}/${i.participants.length} yakunlandi</p></div><span class="count-badge">${i.participants.length}</span></div><div class="progress-track overall-progress"><span style="width:${done / i.participants.length * 100}%"></span></div><div class="participant-list">${i.participants.map((s, n) => `<button class="participant ${s.id === p.id ? 'selected' : ''}" data-action="select-student" ${attrId(s.id)} aria-pressed="${s.id === p.id}">${avatar(s.name, n)}<span><strong>${esc(s.name)}</strong><small>${({ pending: 'Navbatda', started: `${s.answers.filter(a => a !== null).length}/${i.questions.length} javob`, done: `${score(s)}/${i.questions.length} ball`, absent: 'Qatnashmadi' })[progress(s)]}</small></span>${progress(s) === 'done' ? `<span class="participant-check">${icon('check')}</span>` : progress(s) === 'absent' ? icon('close', 'muted') : ''}</button>`).join('')}</div><div class="finish-area">${btn('Interviewni yakunlash', 'finish-interview', 'primary full-width', `${attrId(i.id)} ${!ready ? 'disabled' : ''}`, 'trophy')}<p>${ready ? 'Barchasi tayyor. Reytingni ochishingiz mumkin.' : 'Barcha o‘quvchilar baholangach, yakunlash mumkin.'}</p></div></aside>
    <section class="panel live-panel"><div class="live-student"><div class="student-identity">${avatar(p.name, i.participants.indexOf(p))}<div><strong>${esc(p.name)}</strong><span>${answered}/${i.questions.length} savol baholandi</span></div></div>${!p.absent ? btn('Qatnashmadi', 'mark-absent', 'text-button', attrId(i.id)) : '<span class="pill">Qatnashmadi</span>'}</div>${questionContent}<div class="question-navigation"><div class="question-dots" aria-label="Savollar bo‘yicha o‘tish">${i.questions.map((q, n) => `<button class="question-dot ${p.answers[n] === true ? 'correct' : p.answers[n] === false ? 'incorrect' : ''} ${qIndex === n ? 'current' : ''}" data-action="select-question" data-index="${n}" aria-label="${n + 1}-savol${p.answers[n] === true ? ', to‘g‘ri' : p.answers[n] === false ? ', noto‘g‘ri' : ', javobsiz'}" ${p.absent ? 'disabled' : ''}>${n + 1}</button>`).join('')}</div><span class="saved-note">${icon('shield')} Avtomatik saqlanadi</span></div></section></div>`;
}
function resultsPodium(i, rows) {
  const tied = rows.some((p, index) => index > 0 && p.score === rows[index - 1].score);
  return `<section class="podium-stage" aria-label="Birinchi uch o‘rin"><div class="podium-confetti" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="podium-title"><span>${icon('spark')} SUHBAT YULDUZLARI ${icon('spark')}</span><h3>Bilimingiz bilan porlang!</h3></div><div class="podium-lineup">${[1, 2, 3].map(rank => {
    const winners = rows.filter(p => p.rank === rank);
    return `<section class="podium-place podium-place-${rank} ${winners.length ? '' : 'podium-vacant'}" aria-label="${rank}-o‘rin" data-rank="${rank}"><div class="podium-contestants">${winners.length ? `<div class="podium-medal" aria-hidden="true">${rank === 1 ? icon('trophy') : icon('spark')}</div><div class="podium-winners">${winners.map(p => `<div class="podium-winner" data-student-id="${esc(p.id)}">${avatar(p.name, rank - 1)}<strong>${esc(p.name)}</strong></div>`).join('')}</div><div class="podium-score"><strong>${winners[0].score}<span> / ${i.questions.length} ball</span></strong><span>${winners[0].percentage}%</span></div>` : `<div class="podium-empty-medal" aria-hidden="true">${icon('trophy')}</div><p>Bu o‘rin<br>band emas</p>`}</div><div class="podium-block" aria-hidden="true"><span class="podium-position">${rank}</span><span class="podium-position-label">O‘RIN</span><span class="podium-block-star">✦</span></div></section>`;
  }).join('')}</div><p class="podium-caption">${icon('users')}${tied ? 'Ball teng bo‘lsa, o‘rinlar ismning alifbo tartibida belgilanadi.' : 'Har bir javob — yangi marralar sari bir qadam.'}</p></section>`;
}
function resultsTable(i, board = false) {
  const rows = leaderboard(i);
  if (!rows.length) return empty('users', 'Bu interviewda hech kim qatnashmadi', 'Qatnashmagan o‘quvchilar reytingga kiritilmaydi.');
  const remaining = rows.filter(p => p.rank > 3);
  return resultsPodium(i, rows) + (remaining.length ? `<div class="remaining-heading"><h3>Qolgan qatnashchilar</h3><span>${remaining.length} o‘quvchi</span></div><div class="table-scroll" tabindex="0" aria-label="Natijalar jadvali"><table class="results-table ${board ? 'board-table' : ''}"><thead><tr><th scope="col">O‘rin</th><th scope="col">O‘quvchi</th><th scope="col">To‘g‘ri javoblar</th><th scope="col">Natija</th></tr></thead><tbody>${remaining.map(p => `<tr data-student-id="${esc(p.id)}"><td><span class="rank-badge rank-${p.rank}">${p.rank}</span></td><td><div class="table-person">${avatar(p.name, rows.indexOf(p))}<strong>${esc(p.name)}</strong></div></td><td><strong>${p.score}</strong><span class="muted"> / ${i.questions.length}</span></td><td><div class="result-percentage"><strong>${p.percentage}%</strong><div class="progress-track"><span style="width:${p.percentage}%"></span></div></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="podium-all">Barcha qatnashchilar podiumda. Barakalla!</p>');
}
function studentTopicReports(interview) {
  const participants = interview.participants.filter(participant => !participant.absent && progress(participant) === 'done');
  if (!participants.length) return '';
  const cards = participants.map((participant, index) => {
    const report = topicMastery(interview, participant);
    const mastered = report.mastered.map(topic => '<li>' + esc(topic.name) + '</li>').join('') || '<li class="empty-topic">' + (report.topics.length ? 'Yaxshi o‘zlashtirilgan mavzu yo‘q' : 'Savollarga mavzu biriktirilmagan') + '</li>';
    const needsReview = report.needsReview.map(topic => '<li>' + esc(topic.name) + ' <small>' + topic.correct + '/' + topic.total + ' to‘g‘ri</small></li>').join('') || '<li class="empty-topic">' + (report.topics.length ? 'Takrorlash kerak bo‘lgan mavzu yo‘q' : 'Mavzular belgilangandan keyin tahlil chiqadi') + '</li>';
    const noteForm = '<form class="teacher-note-form" data-form="teacher-note" data-id="' + esc(participant.id) + '" data-interview-id="' + esc(interview.id) + '"><label class="field">Ustoz izohi<textarea name="teacherNote" maxlength="2000" rows="3" placeholder="Bolaning ishtiroki, kuchli tomoni yoki tavsiyangiz…">' + esc(participant.teacherNote || '') + '</textarea></label><div class="report-actions"><button class="button secondary" type="submit">Izohni saqlash</button>' + btn('PDF / chop etish', 'print-student-report', 'primary', 'data-id="' + esc(participant.id) + '" data-interview-id="' + esc(interview.id) + '"', 'download') + '</div></form>';
    return '<article class="student-topic-report"><div class="report-student-heading">' + avatar(participant.name, index) + '<div><h3>' + esc(participant.name) + '</h3><p>' + score(participant) + '/' + interview.questions.length + ' to‘g‘ri javob · ' + report.topics.length + ' mavzu tahlil qilindi</p></div></div><div class="topic-report-stats"><span><strong>' + report.topics.length + '</strong> o‘tilgan</span><span><strong>' + report.mastered.length + '</strong> yaxshi o‘zlashtirgan</span><span class="needs-review-count"><strong>' + report.needsReview.length + '</strong> takrorlaydi</span></div><div class="topic-report-columns"><div><h4>Yaxshi o‘zlashtirgan mavzular</h4><ul>' + mastered + '</ul></div><div><h4>Takrorlash kerak</h4><ul>' + needsReview + '</ul></div></div>' + (report.needsReview.length ? '<p class="extra-lesson-callout">Bu mavzularni mustahkamlash uchun bolani qo‘shimcha darsga taklif qiling.</p>' : '') + noteForm + '</article>';
  }).join('');
  return '<section class="student-reports"><div class="panel-heading"><div><h2>O‘quvchilar uchun mavzu hisobotlari</h2><p>Har bir bolaga izoh qoldiring va alohida PDF tayyorlang. Mavzu bo‘yicha 80% va undan yuqori natija yaxshi o‘zlashtirilgan hisoblanadi.</p></div></div><div class="student-report-grid">' + cards + '</div></section>';
}
function printStudentReport(interviewId, participantId) {
  const interview = data().interviews.find(item => item.id === interviewId);
  const participant = interview?.participants.find(item => item.id === participantId);
  if (!interview || !participant || participant.absent) throw new Error('Hisobot uchun o‘quvchi topilmadi.');
  const report = topicMastery(interview, participant);
  const topicList = (topics, kind) => topics.length
    ? '<ul class="topic-list ' + kind + '">' + topics.map(topic => '<li><span class="check">' + (kind === 'mastered' ? '✓' : '•') + '</span><span class="topic-name">' + esc(topic.name) + '</span><small>' + topic.correct + '/' + topic.total + ' to‘g‘ri</small></li>').join('') + '</ul>'
    : '<p class="empty">' + (report.topics.length ? 'Bu ro‘yxatda mavzu yo‘q.' : 'Savollarga mavzular biriktirilmagan.') + '</p>';
  const reviewCallout = report.needsReview.length
    ? '<section class="recommendation"><div class="recommendation-icon">✦</div><div><h2>Qo‘shimcha dars tavsiyasi</h2><p>Quyidagi mavzularni mustahkamlash uchun farzandingizni qo‘shimcha darsga taklif qilamiz.</p></div></section>'
    : '<section class="recommendation success"><div class="recommendation-icon">✓</div><div><h2>Ajoyib natija!</h2><p>Hozircha takrorlash uchun alohida mavzu aniqlanmadi. Barakalla!</p></div></section>';
  const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(participant.name)} — oylik hisobot</title><style>
    @page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}html{background:#f8f6f2}body{font:12px/1.45 Arial,"Helvetica Neue",sans-serif;color:#242331;margin:0 auto;max-width:186mm;background:#f8f6f2;padding:0 0 8mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.report{background:#fff;border-radius:18px;padding:10mm 9mm;min-height:265mm;display:flex;flex-direction:column}.topline{display:flex;justify-content:space-between;align-items:center;padding-bottom:8mm}.brand{font-size:19px;font-weight:800;letter-spacing:-.8px}.brand-dot{color:#f26a43}.date{color:#6e6b79;font-size:11px}.date strong{color:#ef5b38}.eyebrow{font-size:9px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#8c8797;margin:0 0 2mm}h1{font-size:27px;line-height:1.1;letter-spacing:-.9px;margin:0 0 2mm}.meta{font-size:10px;color:#888394}.course{margin-top:7mm;display:flex;align-items:center;gap:10px;font-size:10px;color:#6e6b79}.course strong{color:#e95735}.course-line{height:5px;border-radius:8px;background:#f0ebe6;flex:1;overflow:hidden}.course-line span{display:block;background:#f05c39;width:${report.topics.length ? Math.round(report.mastered.length / report.topics.length * 100) : 0}%;height:100%}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:5mm 0}.stat{border:1px solid #f0ede9;border-radius:12px;padding:4mm 4.5mm;background:#fff}.stat-label{font-size:8px;letter-spacing:.6px;text-transform:uppercase;color:#898594;font-weight:700}.stat strong{display:block;font-size:23px;line-height:1.1;margin:1mm 0;color:#242331}.stat small{font-size:9px;color:#858190}.stat.mastered{background:#edf8f2;border-color:#e0f0e8}.stat.mastered strong{color:#14956b}.stat.review{background:#fff3e4;border-color:#f8ead7}.stat.review strong{color:#d47a20}.note{border-radius:12px;padding:4mm 5mm;background:#f1f8f6;margin:0 0 5mm;break-inside:avoid}.note h2,.topic-panel h2,.recommendation h2{font-size:10px;letter-spacing:.5px;text-transform:uppercase;margin:0 0 1.5mm}.note h2{color:#168c69}.note p{font-size:11px;margin:0;white-space:pre-wrap}.topics-heading{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#96909e;margin:0 0 2.5mm}.topics{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.topic-panel{border:1px solid #f0ede9;border-radius:12px;padding:4mm;break-inside:avoid}.topic-panel.mastered-panel{background:#fff}.topic-panel.review-panel{background:#fffaf4;border-color:#f4e8da}.topic-panel h2{color:#258668}.review-panel h2{color:#b8731e}.topic-list{list-style:none;padding:0;margin:0}.topic-list li{display:grid;grid-template-columns:5mm 1fr auto;align-items:start;gap:1.5mm;margin:2mm 0;font-size:10px}.check{font-weight:700;color:#1a9a70}.review .check{color:#e18132}.topic-name{font-weight:600}.topic-list small{font-size:8px;color:#8e8995;white-space:nowrap}.empty{font-size:10px;color:#8e8995;margin:2mm 0}.recommendation{display:flex;align-items:flex-start;gap:3mm;padding:4mm 5mm;margin-top:4mm;border-radius:12px;background:#fff1df;border:1px solid #f5e1c8;break-inside:avoid}.recommendation-icon{flex:none;width:7mm;height:7mm;border-radius:50%;display:grid;place-items:center;background:#ffe0b4;color:#b76e20;font-weight:bold}.recommendation h2{color:#a96719;margin-top:.5mm}.recommendation p{font-size:10px;margin:0;color:#625b55}.recommendation.success{background:#edf8f2;border-color:#dfefe7}.recommendation.success .recommendation-icon{background:#d8f0e4;color:#168a65}.recommendation.success h2{color:#168a65}.footer{margin-top:auto;padding-top:5mm;display:flex;justify-content:space-between;border-top:1px solid #eeeae5;color:#9993a0;font-size:8px}.footer strong{color:#77717f}@media screen{body{padding:12px}.report{box-shadow:0 10px 45px #241c1112}}@media print{html,body{background:#fff!important}.report{padding:0;min-height:273mm;border-radius:0}.note,.stat,.recommendation,.topic-panel{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
    </style></head><body><main class="report"><header><div class="topline"><div class="brand">suhbat<span class="brand-dot">°</span></div><div class="date"><strong>${esc(monthLabel(interview.month))}</strong> · oylik hisobot</div></div><p class="eyebrow">O‘quvchi rivojlanish hisoboti</p><h1>${esc(participant.name)}</h1><div class="meta">${esc(interview.groupName)} · ${esc(interview.title)} · ${interview.questions.length} ta savol</div><div class="course"><strong>${report.mastered.length} ta mavzu o‘zlashtirildi</strong><div class="course-line"><span></span></div><span>${report.topics.length} ta mavzu</span></div></header>
    <section class="stats"><div class="stat"><span class="stat-label">O‘tilgan mavzu</span><strong>${report.topics.length}</strong><small>ushbu hisobotda</small></div><div class="stat mastered"><span class="stat-label">Yaxshi o‘zlashtirgan</span><strong>${report.mastered.length}</strong><small>mavzu</small></div><div class="stat review"><span class="stat-label">Takrorlash kerak</span><strong>${report.needsReview.length}</strong><small>mavzu</small></div></section>
    <section class="note"><h2>O‘qituvchining izohi</h2><p>${participant.teacherNote ? esc(participant.teacherNote) : 'Farzandingizning natijalari bilan tanishib chiqing. Savollaringiz bo‘lsa, o‘qituvchi bilan bog‘laning.'}</p></section>
    <p class="topics-heading">Mavzular bo‘yicha natija</p><div class="topics"><section class="topic-panel mastered-panel"><h2>✓ Yaxshi o‘zlashtirilgan</h2>${topicList(report.mastered, 'mastered')}</section><section class="topic-panel review-panel"><h2>↻ Takrorlash tavsiya etiladi</h2>${topicList(report.needsReview, 'review')}</section></div>
    ${reviewCallout}<footer class="footer"><span>Farzandingizning har bir qadami — yangi yutuq!</span><strong>SUHBAT · ${esc(interview.title)}</strong></footer></main></body></html>`;
  const printWindow = window.open('', '_blank');
  if (!printWindow) throw new Error('PDF oynasi ochilmadi. Brauzerda yangi oyna ochishga ruxsat bering.');
  printWindow.addEventListener('load', () => printWindow.print(), { once: true });
  printWindow.document.open(); printWindow.document.write(html); printWindow.document.close();
}
function resultsPage(id) {
  const i = data().interviews.find(i => i.id === id); if (!i) return notFound();
  if (i.status !== 'completed') return runnerPage(id);
  const rows = leaderboard(i); const absent = i.participants.filter(p => p.absent);
  const average = rows.length ? Number((rows.reduce((sum, p) => sum + p.percentage, 0) / rows.length).toFixed(1)) : 0;
  return `<a class="back-link" href="#interviews">${icon('back')} Interviewlarga qaytish</a>${heading('MEHNATNING NATIJASI', esc(i.title), `${esc(i.groupName)} · ${esc(monthLabel(i.month))} · Yakunlandi: ${esc(dateLabel(i.completedAt))}`, btn('Doskada ko‘rsatish', 'open-board', 'primary', attrId(id), 'monitor'))}
    <div class="results-summary"><div><span class="stat-icon purple">${icon('users')}</span><p>Qatnashchilar<strong>${rows.length}<small> / ${i.participants.length} o‘quvchi</small></strong></p></div><div><span class="stat-icon orange">${icon('book')}</span><p>Savollar<strong>${i.questions.length}<small> ta savol</small></strong></p></div><div><span class="stat-icon green">${icon('trophy')}</span><p>Guruh o‘rtachasi<strong>${average}<small>%</small></strong></p></div></div>
    <section class="panel"><div class="panel-heading"><div><h2>Guruh reytingi</h2><p>Har bir natija — keyingi qadam uchun imkoniyat.</p></div>${statusPill('completed')}</div>${resultsTable(i)}</section>${absent.length ? `<div class="absent-note">${icon('info')}<p><strong>Qatnashmaganlar (${absent.length}):</strong> ${absent.map(p => esc(p.name)).join(', ')}</p></div>` : ''}${studentTopicReports(i)}<div class="results-footnote">Ball teng bo‘lsa, o‘rinlar ismning alifbo tartibida belgilanadi.</div>`;
}
function boardPage(id) {
  const i = data().interviews.find(i => i.id === id);
  if (!i || i.status !== 'completed') return shell(notFound(), 'interviews');
  const ranked = leaderboard(i);
  return `<main class="board" id="main-content" tabindex="-1"><header class="board-top"><a class="brand" href="#home"><span class="brand-mark">${icon('logo')}</span>suhbat<span class="brand-dot">.</span></a><div class="button-row">${themeButton()}${btn('To‘liq ekran', 'fullscreen', 'secondary', '', 'expand')}${btn('Natijalarga qaytish', 'exit-board', 'secondary', attrId(id), 'close')}</div></header><div class="board-heading"><div class="board-headline"><span class="board-kicker">${icon('spark')} ${esc(monthLabel(i.month))} · NATIJALAR TAYYOR</span><h1>Bilim qahramonlari! <span>✦</span></h1><p>${esc(i.groupName)} <span>·</span> ${esc(i.title)}</p></div><div class="board-achievements"><span>${icon('users')}<strong>${ranked.length}</strong> bilimdon</span><span>${icon('code')}<strong>${i.questions.length}</strong> savol</span>${btn('Qarsaklar!', 'celebrate', 'primary', '', 'spark')}</div></div><section class="board-results">${resultsTable(i, true)}</section><footer class="board-footer">${icon('spark')} Bugungi harakat — ertangi katta yutuq!</footer></main>`;
}
function backupPage() {
  return `${heading('HAMMASI O‘Z QO‘LINGIZDA', 'Zaxira nusxa', 'Guruhlar, savollar va natijalaringizni asrab qo‘ying.')}<div class="storage-info">${icon('shield')}<div><strong>Ma’lumotlar faqat shu brauzerda saqlanadi</strong><p>Brauzer ma’lumotlari tozalansa, yozuvlar ham o‘chadi. Boshqa qurilmaga o‘tishdan oldin zaxira nusxasini yuklab oling.</p></div></div><div class="backup-grid"><section class="panel backup-card"><span class="big-icon purple">${icon('download')}</span><h2>Nusxasini saqlash</h2><p>Barcha guruhlar, o‘quvchilar, savollar va interviewlarni bitta JSON faylga yuklab oling.</p><div class="backup-stats"><span>${data().groups.length} guruh</span><span>${data().students.length} o‘quvchi</span><span>${data().interviews.length} interview</span></div>${btn('Zaxirani yuklab olish', 'export', 'primary', '', 'download')}</section><section class="panel backup-card"><span class="big-icon blue">${icon('upload')}</span><h2>Nusxadan tiklash</h2><p>Avval yuklab olingan Suhbat zaxira faylini tanlang. Fayl tekshirilgach, tiklashni tasdiqlaysiz.</p><div class="backup-caution">Tiklash mavjud ma’lumotlarni almashtiradi.</div><label class="button secondary file-button">${icon('upload')} JSON faylni tanlash<input type="file" id="import-file" accept=".json,application/json"></label></section></div>`;
}
function notFound() { return `<section class="panel">${empty('search', 'Sahifa topilmadi', 'Yozuv o‘chirilgan yoki havola noto‘g‘ri bo‘lishi mumkin.', '<a class="button primary" href="#home">Bosh sahifaga qaytish</a>')}</section>`; }
function recoveryPage() {
  return `<main class="recovery"><span class="brand-mark">${icon('logo')}</span><h1>Ma’lumotlarni ochib bo‘lmadi</h1><p>Brauzer xotirasiga ruxsatni tekshiring yoki avvalgi zaxira faylidan tiklang. Mavjud yozuvlar avtomatik o‘chirilmaydi.</p><div class="button-row">${btn('Mavjud yozuvni yuklab olish', 'export-raw', 'secondary', '', 'download')}<label class="button primary file-button">${icon('upload')} Zaxiradan tiklash<input type="file" id="import-file" accept=".json,application/json"></label>${btn('Qayta urinish', 'reload', 'secondary')}</div><div class="inline-error">${esc(loadError?.message)}</div></main>`;
}
function render() {
  const focused = document.activeElement;
  const focusId = focused?.id;
  const selection = typeof focused?.selectionStart === 'number' ? [focused.selectionStart, focused.selectionEnd] : null;
  if (loadError) { $('#app').innerHTML = recoveryPage(); return; }
  const [page = 'home', id] = route();
  document.body.classList.toggle('board-mode', page === 'board');
  const views = { home: homePage, groups: groupsPage, group: () => groupPage(id), questions: questionsPage, interviews: interviewsPage, interview: () => runnerPage(id), results: () => resultsPage(id), backup: backupPage };
  const section = ['interview', 'results', 'board'].includes(page) ? 'interviews' : page === 'group' ? 'groups' : page || 'home';
  $('#app').innerHTML = page === 'board' ? boardPage(id) : shell((views[page || 'home'] || notFound)(), views[page || 'home'] ? section : 'home');
  const labels = { home: 'Bosh sahifa', groups: 'Guruhlar', questions: 'Savollar banki', interviews: 'Interviewlar', backup: 'Zaxira nusxa' };
  document.title = `${labels[section] || 'Reyting'} — Suhbat`;
  if (focusId && document.getElementById(focusId)) { const next = document.getElementById(focusId); next.focus({ preventScroll: true }); if (selection) next.setSelectionRange(...selection); }
}

function closeModal() { $('dialog')?.close(); $('#modal-root').innerHTML = ''; confirmAction = null; }
function modal(title, subtitle, body, wide = false) {
  $('#modal-root').innerHTML = `<dialog class="modal ${wide ? 'wide' : ''}" aria-labelledby="modal-title"><div class="modal-header"><div><h2 id="modal-title">${title}</h2><p>${subtitle}</p></div>${iconBtn('Yopish', 'close-modal', '', 'close')}</div>${body}</dialog>`;
  const dialog = $('dialog');
  dialog.showModal();
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeModal(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeModal(); } });
  const field = $('input:not([type="checkbox"]), textarea, select', dialog);
  if (field) field.focus();
}
const formFooter = (label = 'Saqlash') => `<p class="form-error" role="alert"></p><div class="modal-footer">${btn('Bekor qilish', 'close-modal', 'secondary')}<button class="button primary" type="submit">${icon('check')}${label}</button></div>`;
function confirmation(title, description, action, label = 'Tasdiqlash', danger = false) {
  modal(title, '', `<div class="confirmation-body">${description}</div><div class="modal-footer">${btn('Bekor qilish', 'close-modal', 'secondary')}${btn(label, 'confirm', danger ? 'danger' : 'primary')}</div>`);
  confirmAction = action;
}
function questionSetModal(id) {
  const set = data().questionSets.find(item => item.id === id);
  const title = set ? 'To‘plam va mavzularni tahrirlash' : 'Yangi savol to‘plami';
  const topicNames = (set?.topics || []).map(topic => topic.name).join('\n');
  modal(title, 'Har bir mavzuni yangi qatordan yozing. Keyin har savolga bittadan mavzu biriktiring.', '<form data-form="question-set" data-id="' + esc(id || '') + '"><label class="field">To‘plam nomi<input name="name" maxlength="100" required placeholder="Masalan: JavaScript asoslari" value="' + esc(set?.name || '') + '"></label><label class="field">O‘tilgan mavzular<textarea name="topics" rows="7" maxlength="5000" placeholder="O‘zgaruvchilar&#10;Shart operatorlari&#10;Sikllar">' + esc(topicNames) + '</textarea></label><p class="field-hint">Bitta qatorda bitta mavzu. Bir to‘plamga 50 tagacha mavzu kiritish mumkin.</p>' + formFooter(set ? 'Saqlash' : 'To‘plam yaratish') + '</form>');
}
function questionSetBar() {
  const sets = data().questionSets;
  return '<div class="question-set-bar"><div class="question-set-tabs" role="tablist" aria-label="Savol to‘plamlari">' + sets.map(set => '<button type="button" class="question-set-tab ' + (set.id === ui.activeQuestionSetId ? 'selected' : '') + '" data-action="select-question-set" data-id="' + esc(set.id) + '" role="tab" aria-selected="' + (set.id === ui.activeQuestionSetId) + '"><span>' + icon('book') + esc(set.name) + '</span><small>' + data().questions.filter(q => q.setId === set.id).length + '</small></button>').join('') + '</div><div class="question-set-actions">' + iconBtn('To‘plam va mavzularni tahrirlash', 'edit-question-set', 'data-id="' + esc(ui.activeQuestionSetId) + '"') + btn('Savol qo‘shish', 'new-question', 'primary', '', 'plus') + '</div></div>';
}
function questionTopicSelect(question, setId) {
  const topics = data().questionSets.find(set => set.id === setId)?.topics || [];
  return '<div class="question-topic-field"><label for="topic-' + esc(question.id) + '">Mavzu</label><select id="topic-' + esc(question.id) + '" data-question-topic data-question-id="' + esc(question.id) + '"><option value="">Mavzuni tanlang</option>' + topics.map(topic => '<option value="' + esc(topic.id) + '" ' + (topic.id === question.topicId ? 'selected' : '') + '>' + esc(topic.name) + '</option>').join('') + '</select>' + (topics.length ? '' : '<small>Avval to‘plamga mavzular kiriting.</small>') + '</div>';
}
function groupModal(id) {
  const group = data().groups.find(g => g.id === id);
  modal(group ? 'Guruhni tahrirlash' : 'Yangi guruh', 'Yangi bilimlar uchun kichik jamoa.', `<form data-form="group" data-id="${esc(id || '')}"><label class="field">Guruh nomi<input name="name" maxlength="100" required placeholder="Masalan: Frontend N24" value="${esc(group?.name || '')}"></label>${formFooter(group ? 'Saqlash' : 'Guruh yaratish')}</form>`);
}
function studentsModal(groupId) {
  const group = data().groups.find(g => g.id === groupId && !g.archived);
  if (!group) throw new Error('Faol guruhni tanlang.');
  modal('O‘quvchilarni qo‘shish', `${esc(group.name)} guruhiga yangi a’zolar.`, `<form data-form="students" ${attrId(groupId)}><label class="field">Ism va familiyalar<textarea name="names" rows="7" maxlength="20000" required placeholder="Azizbek Karimov&#10;Madina Rasulova&#10;Sardor Aliyev"></textarea></label><p class="field-hint">Har qatorga bitta o‘quvchini yozing. Bir martada 200 tagacha ism qo‘shish mumkin.</p>${formFooter('O‘quvchilarni qo‘shish')}</form>`);
}
function studentModal(id) {
  const student = data().students.find(s => s.id === id);
  modal('O‘quvchi ismini tahrirlash', 'Oldingi interviewlardagi ism o‘zgarmaydi.', `<form data-form="student" ${attrId(id)}><label class="field">Ism va familiya<input name="name" maxlength="100" required value="${esc(student.name)}"></label>${formFooter()}</form>`);
}
function interviewModal(groupId) {
  const groups = data().groups.filter(g => !g.archived && data().students.some(s => s.groupId === g.id && !s.archived));
  const sets = data().questionSets.filter(set => data().questions.some(q => q.setId === set.id));
  if (!groups.length || !sets.length) {
    const readyGroups = groups.length > 0;
    const groupClass = readyGroups ? 'complete' : '';
    const groupNumber = readyGroups ? icon('check') : '1';
    const setClass = sets.length ? 'complete' : '';
    const setNumber = sets.length ? icon('check') : '2';
    const groupNote = readyGroups ? 'Tayyor' : 'Guruh yarating va unga o‘quvchilar qo‘shing';
    const setNote = sets.length ? 'Tayyor' : 'To‘plam yarating va savollar kiriting';
    const html = '<div class="prerequisites"><a href="#groups" class="setup-step"><span class="step-number ' + groupClass + '">' + groupNumber + '</span><div><strong>Guruh va o‘quvchilar</strong><p>' + groupNote + '</p></div>' + icon('arrow') + '</a><a href="#questions" class="setup-step"><span class="step-number ' + setClass + '">' + setNumber + '</span><div><strong>Savollar to‘plami</strong><p>' + setNote + '</p></div>' + icon('arrow') + '</a></div>';
    modal('Avval suhbatga tayyorlanamiz', 'Interview uchun faol guruh va savollar to‘plami kerak.', html);
    return;
  }
  const initialGroup = groups.find(g => g.id === groupId) || groups[0];
  const selectedSetId = sets.some(set => set.id === initialGroup.questionSetId) ? initialGroup.questionSetId : sets[0].id;
  const selectedQuestions = data().questions.filter(q => q.setId === selectedSetId);
  const questionRows = selectedQuestions.map((q, n) => { const topic = data().questionSets.find(set => set.id === selectedSetId)?.topics?.find(item => item.id === q.topicId); return '<label class="pick-question"><input type="checkbox" name="questionIds" value="' + esc(q.id) + '"><span><small>' + String(n + 1).padStart(2, '0') + ' · 1 BALL</small><span>' + esc(q.text) + '</span><small class="question-topic-label ' + (topic ? '' : 'missing') + '">' + (topic ? esc(topic.name) : 'Mavzu biriktirilmagan') + '</small></span></label>'; }).join('');
  const missingTopicCount = selectedQuestions.filter(q => !q.topicId).length;
  const groupOptions = groups.map(g => '<option value="' + esc(g.id) + '" ' + (g.id === initialGroup.id ? 'selected' : '') + '>' + esc(g.name) + ' (' + data().students.filter(s => s.groupId === g.id && !s.archived).length + ' o‘quvchi)</option>').join('');
  const setOptions = sets.map(set => '<option value="' + esc(set.id) + '" ' + (set.id === selectedSetId ? 'selected' : '') + '>' + esc(set.name) + ' (' + data().questions.filter(q => q.setId === set.id).length + ' savol)</option>').join('');
  const html = '<form data-form="interview"><label class="field">Interview nomi<input name="title" required maxlength="150" placeholder="Masalan: JavaScript asoslari"></label><div class="form-grid"><label class="field">Guruh<select name="groupId" required>' + groupOptions + '</select></label><label class="field">Interview oyi<input type="month" name="month" required value="' + monthNow() + '"></label></div><label class="field">Savol to‘plami<select name="questionSetId" required>' + setOptions + '</select></label><div class="question-picker-heading"><strong>Savollarni tanlang</strong><span id="selected-count">0 ta tanlandi</span></div><div class="picker-toolbar">' + searchInput('picker-search', '', 'Savol qidirish') + btn('Barchasini tanlash', 'select-all-questions', 'text-button') + '</div><div class="question-picker">' + questionRows + '</div><div class="form-note">' + icon('shield') + ' Tanlangan to‘plam guruhga biriktiriladi. Interview boshlanganda savollar nusxalanadi.' + (missingTopicCount ? '<p class="topic-warning">' + missingTopicCount + ' ta savolga mavzu belgilanmagan. Ularni tanlasangiz interview boshlanmaydi; savollar bankida mavzu biriktiring.</p>' : '') + '</div>' + formFooter('Interviewni boshlash') + '</form>';
  modal('Yangi interview', 'Guruhga biriktirilgan to‘plamdan savollar tanlang.', html, true);
}

function currentInterview() { return data().interviews.find(i => i.id === route()[1]); }
function download(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function importBackup(file) {
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) throw new Error('Fayl 8 MB dan katta. Suhbat zaxira faylini tanlang.');
  let incoming;
  try { incoming = validateState(JSON.parse(await file.text())); }
  catch { throw new Error('Faylni o‘qib bo‘lmadi. Yaroqli Suhbat JSON zaxirasini tanlang.'); }
  confirmation('Zaxiradan tiklansinmi?', `<p>Faylda <strong>${incoming.groups.length} guruh</strong>, <strong>${incoming.students.length} o‘quvchi</strong>, <strong>${incoming.questions.length} savol</strong> va <strong>${incoming.interviews.length} interview</strong> bor.</p><div class="form-note warning">Mavjud ma’lumotlar almashtiriladi. Kerak bo‘lsa, avval ularning zaxirasini yuklab oling.</div>`, () => {
    if (loadError) { localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming)); store = new Store(localStorage); loadError = null; }
    else store.replace(incoming);
    questionDraft = null; questionDraftSetId = null; ui.activeQuestionSetId = data().questionSets[0]?.id || null; getQuestionDraft().reset(data().questions.filter(q => q.setId === ui.activeQuestionSetId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null })));
    closeModal(); navigate('home'); render(); toast('Zaxira muvaffaqiyatli tiklandi.');
  }, 'Ma’lumotlarni tiklash', true);
}
function updateQuestionCount() {
  const checkboxes = [...document.querySelectorAll('input[name="questionIds"]')];
  $('#selected-count').textContent = `${checkboxes.filter(c => c.checked).length} ta tanlandi`;
  $('[data-action="select-all-questions"]').textContent = checkboxes.every(c => c.checked) ? 'Tanlovni tozalash' : 'Barchasini tanlash';
}

function renderInterviewQuestions(setId) {
  const questions = data().questions.filter(q => q.setId === setId);
  const picker = $('.question-picker');
  if (!picker) return;
  picker.innerHTML = questions.map((q, n) => { const topic = data().questionSets.find(set => set.id === setId)?.topics?.find(item => item.id === q.topicId); return '<label class="pick-question"><input type="checkbox" name="questionIds" value="' + esc(q.id) + '"><span><small>' + String(n + 1).padStart(2, '0') + ' · 1 BALL</small><span>' + esc(q.text) + '</span><small class="question-topic-label ' + (topic ? '' : 'missing') + '">' + (topic ? esc(topic.name) : 'Mavzu biriktirilmagan') + '</small></span></label>'; }).join('') || '<p class="empty-picker">Bu to‘plamda hozircha savol yo‘q.</p>';
  const search = $('#picker-search');
  if (search) search.value = '';
  updateQuestionCount();
}
document.addEventListener('submit', event => {
  const form = event.target.closest('form[data-form]'); if (!form) return;
  event.preventDefault();
  const fields = new FormData(form); const id = form.dataset.id;
  try {
    switch (form.dataset.form) {
      case 'teacher-note': {
        const interviewId = form.dataset.interviewId;
        const note = String(fields.get('teacherNote') || '').trim();
        if (note.length > 2000) throw new Error('Izoh 2000 ta belgidan oshmasin.');
        commit(d => { const participant = d.interviews.find(item => item.id === interviewId)?.participants.find(item => item.id === id); if (!participant) throw new Error('O‘quvchi topilmadi.'); participant.teacherNote = note; }, 'Ustoz izohi saqlandi.'); break;
      }
      case 'group-question-set': {
        const groupId = form.dataset.id; const setId = fields.get('questionSetId') || null;
        commit(d => { const group = d.groups.find(g => g.id === groupId); if (!group || group.archived) throw new Error('Faol guruh topilmadi.'); if (setId && !d.questionSets.some(set => set.id === setId)) throw new Error('Savol to‘plami topilmadi.'); group.questionSetId = setId; }, setId ? 'Savol to‘plami guruhga biriktirildi.' : 'Guruhdan savol to‘plami olib tashlandi.'); break;
      }
      case 'question-set': {
        const name = cleanText(fields.get('name'), 'To‘plam nomi', 100);
        const topicNames = String(fields.get('topics') || '').split(/\r?\n/).map(value => value.trim()).filter(Boolean).map((value, index) => cleanText(value, `${index + 1}-mavzu`, 100));
        if (topicNames.length > 50) throw new Error('Bir to‘plamga 50 tagacha mavzu kiriting.');
        if (new Set(topicNames.map(value => value.toLocaleLowerCase())).size !== topicNames.length) throw new Error('Mavzu nomlari takrorlanmasin.');
        if (data().questionSets.some(set => set.id !== id && set.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) throw new Error('Bu nomdagi to‘plam allaqachon bor.');
        const previous = data().questionSets.find(set => set.id === id);
        const topics = topicNames.map(topicName => ({ id: previous?.topics?.find(topic => topic.name.toLocaleLowerCase() === topicName.toLocaleLowerCase())?.id || uid(), name: topicName }));
        if (id) { commit(d => { const set = d.questionSets.find(set => set.id === id); set.name = name; set.topics = topics; const topicIds = new Set(topics.map(topic => topic.id)); d.questions.filter(q => q.setId === id).forEach(q => { if (!topicIds.has(q.topicId)) q.topicId = null; }); }, 'To‘plam va mavzular saqlandi.'); questionDraft = null; questionDraftSetId = null; closeModal(); render(); }
        else { const created = { id: uid(), name, topics }; commit(d => d.questionSets.push(created), 'Savol to‘plami yaratildi.'); ui.activeQuestionSetId = created.id; questionDraft = null; questionDraftSetId = null; closeModal(); render(); }
        break;
      }
      case 'group': {
        const name = cleanText(fields.get('name'), 'Guruh nomi');
        const groupId = id || uid();
        commit(d => { if (id) d.groups.find(g => g.id === id).name = name; else d.groups.push({ id: groupId, name, archived: false }); });
        closeModal(); navigate(`group/${groupId}`); toast(id ? 'Guruh nomi saqlandi.' : 'Yangi guruh yaratildi.'); break;
      }
      case 'students': {
        const names = String(fields.get('names')).split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(s => cleanText(s, 'O‘quvchi ismi'));
        if (!names.length || names.length > 200) throw new Error('1 tadan 200 tagacha o‘quvchi kiriting.');
        commit(d => { if (!d.groups.some(g => g.id === id && !g.archived)) throw new Error('Guruh arxivlangan yoki topilmadi.'); names.forEach(name => d.students.push({ id: uid(), groupId: id, name, archived: false })); }, `${names.length} ta o‘quvchi qo‘shildi.`);
        closeModal(); break;
      }
      case 'student': {
        const name = cleanText(fields.get('name'), 'O‘quvchi ismi');
        commit(d => { d.students.find(s => s.id === id).name = name; }, 'Ism saqlandi.'); closeModal(); break;
      }
      case 'interview': {
        const groupId = fields.get('groupId'); const questionSetId = fields.get('questionSetId'); const i = commit(d => { const group = d.groups.find(g => g.id === groupId); group.questionSetId = questionSetId; return createInterview(d, { groupId, title: fields.get('title'), month: fields.get('month'), questionSetId, questionIds: fields.getAll('questionIds') }); });
        closeModal(); ui.review = false; navigate(`interview/${i.id}`); toast('Interview boshlandi. Omad!'); break;
      }
    }
  } catch (error) { const area = $('.form-error', form); if (area) area.textContent = error.message; else toast(error.message, true); render(); }
});

document.addEventListener('click', async event => {
  if (event.target.closest('.skip-link')) { event.preventDefault(); $('#main-content')?.focus(); return; }
  const button = event.target.closest('[data-action]'); if (!button || button.disabled) return;
  const id = button.dataset.id;
  try {
    switch (button.dataset.action) {
      case 'toggle-theme': window.SuhbatTheme.toggle(); break;
      case 'celebrate': {
        const board = $('.board'); if (!board) break;
        board.classList.remove('celebrating'); void board.offsetWidth; board.classList.add('celebrating');
        toast('Barakalla, bilimdonlar! Har biringizga qarsaklar!'); break;
      }
      case 'toggle-menu': ui.menu = !ui.menu; render(); break;
      case 'close-modal': closeModal(); break;
      case 'confirm': if (confirmAction) await confirmAction(); break;
      case 'new-group': groupModal(); break;
      case 'new-question-set': questionSetModal(); break;
      case 'edit-question-set': if (questionDraft?.dirty) toast('Avval ochiq savol tahrirlarini saqlang.', true); else questionSetModal(id); break;
      case 'print-student-report': {
        const interviewId = button.dataset.interviewId;
        const note = button.closest('.student-topic-report')?.querySelector('[name="teacherNote"]')?.value.trim();
        const participant = data().interviews.find(item => item.id === interviewId)?.participants.find(item => item.id === id);
        if (participant && note !== undefined && note !== (participant.teacherNote || '')) commit(d => { d.interviews.find(item => item.id === interviewId).participants.find(item => item.id === id).teacherNote = note; }, 'PDF uchun izoh ham saqlandi.');
        printStudentReport(interviewId, id); break;
      }
      case 'select-question-set': {
        const select = () => { ui.activeQuestionSetId = id; ui.questionSearch = ''; questionDraft = null; questionDraftSetId = null; render(); };
        if (id !== ui.activeQuestionSetId && questionDraft?.dirty) confirmation('Qoralamani saqlamadingiz', '<p>To‘plamni almashtirsangiz, saqlanmagan savollar qoralama holida qoladi.</p>', () => { closeModal(); select(); }, 'To‘plamga o‘tish');
        else select();
        break;
      }
      case 'edit-group': groupModal(id); break;
      case 'add-students': studentsModal(id); break;
      case 'edit-student': studentModal(id); break;
      case 'archive-group': {
        const group = data().groups.find(g => g.id === id);
        confirmation(group.archived ? 'Guruh arxivdan chiqarilsinmi?' : 'Guruh arxivlansinmi?', `<p><strong>${esc(group.name)}</strong> ${group.archived ? 'yana faol guruhlar ro‘yxatida ko‘rinadi.' : 'uchun yangi interview ochilmaydi. Oldingi natijalar va davom etayotgan interviewlar saqlanadi.'}</p>`, () => { commit(d => { const g = d.groups.find(g => g.id === id); g.archived = !g.archived; }, 'Guruh holati yangilandi.'); closeModal(); }); break;
      }
      case 'archive-student': {
        const student = data().students.find(s => s.id === id);
        confirmation(student.archived ? 'O‘quvchi arxivdan chiqarilsinmi?' : 'O‘quvchi arxivlansinmi?', `<p><strong>${esc(student.name)}</strong> ${student.archived ? 'yangi interviewlarda qatnashadi.' : 'yangi interviewlarga qo‘shilmaydi. Oldingi natijalar saqlanadi.'}</p>`, () => { commit(d => { const s = d.students.find(s => s.id === id); s.archived = !s.archived; }, 'O‘quvchi holati yangilandi.'); closeModal(); }); break;
      }
      case 'new-question': addQuestion(); break;
      case 'insert-question': addQuestion(id); break;
      case 'duplicate-question': addQuestion(id, true); break;
      case 'remove-question': {
        const draft = getQuestionDraft(); const index = draft.rows.findIndex(q => q.id === id);
        draft.remove(id); render(); focusQuestion(draft.rows[Math.min(index, draft.rows.length - 1)].id); break;
      }
      case 'save-questions': {
        const draft = getQuestionDraft();
        const emptySaved = draft.rows.find(q => !q.text.trim() && draft.base.some(saved => saved.id === q.id));
        if (emptySaved) { ui.questionSearch = ''; render(); focusQuestion(emptySaved.id); throw new Error('Saqlangan savol matni bo‘sh bo‘lmasin. O‘chirish uchun kartochkadagi savat tugmasini bosing.'); }
        store.update(d => { const setId = ui.activeQuestionSetId; const saved = draft.prepare(d.questions.filter(q => q.setId === setId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null }))).map(q => ({ ...q, setId })); d.questions = [...d.questions.filter(q => q.setId !== setId), ...saved]; });
        draft.reset(data().questions.filter(q => q.setId === ui.activeQuestionSetId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null }))); render(); toast('To‘plamdagi savollar saqlandi.'); break;
      }
      case 'reset-questions': confirmation('Saqlangan savollar qayta ochilsinmi?', '<p>Bu oynadagi saqlanmagan o‘zgarishlar bekor qilinadi. Bankdagi oxirgi saqlangan savollar ochiladi.</p>', () => { getQuestionDraft().reset(data().questions.filter(q => q.setId === ui.activeQuestionSetId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null }))); ui.questionSearch = ''; closeModal(); render(); }, 'Qayta ochish'); break;
      case 'new-interview': interviewModal(button.dataset.group); break;
      case 'select-all-questions': {
        const checks = [...document.querySelectorAll('input[name="questionIds"]')]; const all = checks.every(c => c.checked);
        checks.forEach(c => { c.checked = !all; }); updateQuestionCount(); break;
      }
      case 'filter-interviews': ui.interviewFilter = button.dataset.filter; render(); break;
      case 'select-student': {
        ui.review = false;
        commit(d => { const i = d.interviews.find(i => i.id === currentInterview().id); const p = i.participants.find(p => p.id === id); i.cursor = { studentId: id, questionIndex: Math.max(0, p.answers.findIndex(a => a === null)) }; }); break;
      }
      case 'select-question': {
        ui.review = true; commit(d => { const i = d.interviews.find(i => i.id === currentInterview().id); i.cursor.questionIndex = Number(button.dataset.index); }); break;
      }
      case 'review-answers': ui.review = true; render(); break;
      case 'answer': {
        const current = currentInterview(); const { studentId, questionIndex } = current.cursor;
        const isLast = questionIndex === current.questions.length - 1;
        if (isLast) ui.review = false;
        commit(d => setAnswer(d.interviews.find(i => i.id === current.id), studentId, questionIndex, button.dataset.value === 'true'));
        if (isLast && progress(currentInterview().participants.find(p => p.id === studentId)) !== 'done') toast('Oldingi javobsiz savollarni ham baholang.');
        break;
      }
      case 'mark-absent': {
        const i = currentInterview(); const studentId = i.cursor.studentId; const p = i.participants.find(p => p.id === studentId);
        confirmation('O‘quvchi qatnashmadimi?', `<p><strong>${esc(p.name)}</strong> reytingga kiritilmaydi.${p.answers.some(a => a !== null) ? ' Uning shu interviewdagi belgilangan javoblari tozalanadi.' : ''}</p>`, () => { commit(d => setAbsent(d.interviews.find(i => i.id === id), studentId, true), 'Qatnashmadi deb belgilandi.'); closeModal(); }); break;
      }
      case 'restore-participant': {
        const i = currentInterview(); ui.review = false;
        commit(d => setAbsent(d.interviews.find(item => item.id === i.id), i.cursor.studentId, false), 'O‘quvchini baholash mumkin.'); break;
      }
      case 'next-student': {
        const i = currentInterview(); const start = i.participants.findIndex(p => p.id === i.cursor.studentId);
        const ordered = [...i.participants.slice(start + 1), ...i.participants.slice(0, start + 1)];
        const next = ordered.find(p => ['pending', 'started'].includes(progress(p)));
        if (!next) { toast('Barcha o‘quvchilar baholandi. Interviewni yakunlashingiz mumkin.'); $('[data-action="finish-interview"]').focus(); }
        else { ui.review = false; commit(d => { d.interviews.find(item => item.id === i.id).cursor = { studentId: next.id, questionIndex: Math.max(0, next.answers.findIndex(a => a === null)) }; }); }
        break;
      }
      case 'finish-interview': {
        const i = currentInterview(); if (!canComplete(i)) throw new Error('Barcha o‘quvchilarni baholang.');
        confirmation('Interview yakunlansinmi?', '<p>Natijalar saqlanadi va guruh reytingi ochiladi. Yakunlangandan keyin javoblarni o‘zgartirib bo‘lmaydi.</p>', () => { commit(d => finishInterview(d.interviews.find(item => item.id === i.id))); closeModal(); navigate(`results/${i.id}`); toast('Interview yakunlandi!'); }, 'Yakunlash va reytingni ochish'); break;
      }
      case 'open-board': navigate(`board/${id}`); break;
      case 'fullscreen':
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
        else toast('Bu brauzer to‘liq ekran rejimini qo‘llamaydi.');
        break;
      case 'exit-board': if (document.fullscreenElement) await document.exitFullscreen(); navigate(`results/${id}`); break;
      case 'export': download(store.export(), `suhbat-zaxira-${new Date().toISOString().slice(0, 10)}.json`); toast('Zaxira fayli tayyor.'); break;
      case 'export-raw': { const raw = localStorage.getItem(STORAGE_KEY); if (raw === null) throw new Error('Saqlangan yozuv topilmadi.'); download(raw, 'suhbat-tiklash-uchun.json'); break; }
      case 'reload': location.reload(); break;
    }
  } catch (error) { toast(error.message || 'Amalni bajarib bo‘lmadi.', true); render(); }
});
document.addEventListener('input', event => {
  if (event.target.matches('.question-editor-input')) {
    const draft = getQuestionDraft();
    const q = draft.rows.find(q => q.id === event.target.dataset.questionId);
    q.text = event.target.value; draft.persist(); updateBuilderStatus();
    const changed = !draft.base.some(saved => saved.id === q.id && saved.text === q.text.trim() && (saved.topicId || null) === (q.topicId || null));
    const label = $('.editor-card-state', event.target.closest('.question-editor-card'));
    label.textContent = changed ? 'Qoralama' : 'Saqlangan'; label.classList.toggle('unsaved', changed);
  }
  const bindings = { 'group-search': 'groupSearch', 'question-search': 'questionSearch', 'interview-search': 'interviewSearch' };
  if (bindings[event.target.id]) { ui[bindings[event.target.id]] = event.target.value; render(); }
  if (event.target.id === 'picker-search') {
    const query = event.target.value.toLocaleLowerCase();
    document.querySelectorAll('.pick-question').forEach(label => { label.hidden = !label.textContent.toLocaleLowerCase().includes(query); });
  }
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.target.matches('.question-editor-input')) {
    event.preventDefault(); addQuestion(event.target.dataset.questionId);
  }
});
window.addEventListener('beforeunload', event => {
  if (questionDraft?.dirty && !questionDraft.persisted) { event.preventDefault(); event.returnValue = ''; }
});
document.addEventListener('change', async event => {
  if (event.target.id === 'show-archived') { ui.showArchived = event.target.checked; render(); }
  if (event.target.name === 'questionIds') updateQuestionCount();
  if (event.target.matches('[data-question-topic]')) {
    const draft = getQuestionDraft(); const question = draft.rows.find(q => q.id === event.target.dataset.questionId);
    if (question) { question.topicId = event.target.value || null; draft.persist(); updateBuilderStatus(); const card = event.target.closest('.question-editor-card'); const changed = !draft.base.some(saved => saved.id === question.id && saved.text === question.text.trim() && (saved.topicId || null) === question.topicId); const state = $('.editor-card-state', card); state.textContent = changed ? 'Qoralama' : 'Saqlangan'; state.classList.toggle('unsaved', changed); }
  }
  if (event.target.name === 'questionSetId' && event.target.form?.dataset.form === 'interview') renderInterviewQuestions(event.target.value);
  if (event.target.name === 'groupId' && event.target.form?.dataset.form === 'interview') {
    const group = data().groups.find(g => g.id === event.target.value);
    const setSelect = event.target.form.elements.questionSetId;
    const sets = data().questionSets.filter(set => data().questions.some(q => q.setId === set.id));
    if (group?.questionSetId && sets.some(set => set.id === group.questionSetId)) setSelect.value = group.questionSetId;
    renderInterviewQuestions(setSelect.value);
  }
  if (event.target.id === 'import-file') {
    try { await importBackup(event.target.files[0]); } catch (error) { toast(error.message, true); }
    event.target.value = '';
  }
});
window.addEventListener('hashchange', () => { closeModal(); ui.menu = false; ui.review = false; render(); window.scrollTo(0, 0); });
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  try { store = new Store(localStorage); loadError = null; if (questionDraft && !questionDraft.dirty) questionDraft.reset(data().questions.filter(q => q.setId === ui.activeQuestionSetId).map(({ id, text, topicId }) => ({ id, text, topicId: topicId || null }))); closeModal(); render(); toast('Ma’lumotlar boshqa oynadan yangilandi.'); }
  catch (error) { loadError = error; closeModal(); render(); }
});
render();

window.addEventListener('suhbat-theme-change', () => { document.querySelectorAll('[data-action="toggle-theme"]').forEach(button => { const focused = button === document.activeElement; const holder = document.createElement('div'); holder.innerHTML = themeButton(); const next = holder.firstElementChild; button.replaceWith(next); if (focused) next.focus({ preventScroll: true }); }); });
