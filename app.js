'use strict';

const root = document.documentElement;
const find = (s, element = document) => element.querySelector(s);
const selectAll = (s, element = document) => Array.from(element.querySelectorAll(s));
const nav = find('#navigation');
const burger = find('.burger');
const header = find('.topbar');
const menuItems = selectAll('a', nav);
const sections = selectAll('main > section');
const pageTitle = document.title;
const projectDialog = find('#project-dialog');
const projectCards = selectAll('.project');
const languageButton = find('#language');
const textNodes = selectAll('[data-ar]').map(el => [el, el.textContent]);
const labelNodes = selectAll('[data-label-ar]').map(el => [el, el.getAttribute('aria-label')]);
const arabic = () => root.lang === 'ar';

function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  find('use', burger).setAttribute('href', open ? '#i-close' : '#i-menu');
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

let waitingForFrame = false;
function updateCurrentSection() {
  waitingForFrame = false;
  const threshold = header.offsetHeight + Math.min(170, window.innerHeight * 0.26);
  const current = sections.filter(el => el.getBoundingClientRect().top <= threshold).pop() || sections[0];
  for (const item of menuItems) {
    if (item.hash === '#' + current.id) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  }
}
function queueHighlight() {
  if (!waitingForFrame) {
    waitingForFrame = true;
    requestAnimationFrame(updateCurrentSection);
  }
}
window.addEventListener('scroll', queueHighlight, {passive: true});
window.addEventListener('resize', queueHighlight);
window.addEventListener('load', queueHighlight);
selectAll('details').forEach(detail => detail.addEventListener('toggle', queueHighlight));

function setLanguage(lang) {
  const ar = lang === 'ar';
  root.lang = ar ? 'ar' : 'en';
  root.dir = ar ? 'rtl' : 'ltr';
  document.title = ar ? 'يوسف عصام | مطوّر ويب بتقنيات ‎.NET' : pageTitle;
  for (const [el, en] of textNodes) el.textContent = ar ? el.dataset.ar : en;
  for (const [el, en] of labelNodes) el.setAttribute('aria-label', ar ? el.dataset.labelAr : en);
  find('span', languageButton).lang = ar ? 'en' : 'ar';
  queueHighlight();
}
try { if (localStorage.getItem('ye-language') === 'ar') setLanguage('ar'); } catch {}
languageButton.addEventListener('click', () => {
  const anchor = sections.find(el => el.getBoundingClientRect().bottom > header.offsetHeight + 5);
  const offset = anchor?.getBoundingClientRect().top;
  setLanguage(arabic() ? 'en' : 'ar');
  try { localStorage.setItem('ye-language', root.lang); } catch {}
  if (anchor) {
    const restore = () => window.scrollBy({top:anchor.getBoundingClientRect().top - offset,behavior:'instant'});
    restore();
    document.fonts.ready.then(restore);
  }
});

const projects = [
  {
    role: 'I worked with my graduation team on system analysis and database design. I helped build the backend for filtering listings, negotiating in real time, and managing contracts. Our project earned 196 out of 200 (A+).',
    roleAr: 'شاركت مع فريق مشروع التخرج في تحليل النظام وتصميم قاعدة البيانات. وطوّرت مع الفريق وظائف فلترة العروض والتفاوض اللحظي وإدارة العقود في الواجهة الخلفية. حصل مشروعنا على ١٩٦ من ٢٠٠ بتقدير ممتاز مرتفع (A+).',
    extra: 'Entity Framework',
    website: 'https://recycleup.runasp.net/'
  },
  {
    role: 'I designed and built the platform, including user authentication and the booking logic. I used SQL Server to manage property listings, accounts, and reservation data.',
    roleAr: 'صمّمت المنصة وطوّرتها، بما في ذلك تسجيل الدخول والتحقق من هوية المستخدم وتنفيذ الحجوزات. استخدمت SQL Server لإدارة بيانات العقارات والحسابات والحجوزات.',
    website: 'https://wayhouse.runasp.net/'
  },
  {
    role: 'I designed the relational database for members and memberships, then built the screens that gym administrators use to review and update those records.',
    roleAr: 'صمّمت قاعدة بيانات علائقية تربط كل عضو باشتراكاته، ثم أنشأت واجهات تتيح لمسؤولي الصالة مراجعة سجلات الأعضاء وتحديثها.'
  }
];

function showProject(index) {
  const card = projectCards[index];
  const info = projects[index];
  find('.cover', projectDialog).className = find('.cover', card).className;
  find('#project-title').textContent = find('h3', card).textContent;
  find('#project-overview').textContent = find('p', card).textContent;
  find('#project-role').textContent = arabic() ? info.roleAr : info.role;
  const tech = find('.chips', projectDialog);
  tech.replaceChildren(...selectAll('.chips li', card).map(el => el.cloneNode(true)));
  if (info.extra) {
    const li = document.createElement('li');
    li.textContent = info.extra;
    tech.append(li);
  }
  find('.repository', projectDialog).href = find('.source', card).href;
  const demo = find('.demo', projectDialog);
  demo.hidden = !info.website;
  if (info.website) demo.href = info.website;
  else demo.removeAttribute('href');
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}
selectAll('.details-btn').forEach(btn => btn.addEventListener('click', () => showProject(Number(btn.dataset.project))));
find('.close', projectDialog).addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', event => {
  if (event.target === projectDialog) projectDialog.close();
});

const copy = find('#copy');
const feedback = find('.copied');
let copyTimer;
copy.addEventListener('click', async () => {
  const address = find('.email-bar a');
  const email = address.textContent.trim();
  let success = false;
  try {
    await navigator.clipboard.writeText(email);
    success = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try { success = document.execCommand('copy'); } catch {}
    if (success) selection.removeAllRanges();
  }
  clearTimeout(copyTimer);
  feedback.textContent = success ? (arabic() ? 'تم نسخ البريد الإلكتروني' : 'Email copied') : (arabic() ? 'حدّد البريد وانسخه' : 'Select the address to copy it');
  if (success) find('use', copy).setAttribute('href','#i-check');
  copyTimer = setTimeout(() => {
    find('use', copy).setAttribute('href','#i-copy');
    feedback.textContent = '';
  }, 2400);
});
