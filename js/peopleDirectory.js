// The people directory: search and filter every named Velmoran on record.
// Mirrors clubsDirectory.js's pattern (state in the URL, filter -> sort ->
// render), adapted for three kinds of record instead of one:
//   - "legend"  a club's own historic figures (founders, early managers/players)
//   - "icon"    a club's current standout names
//   - "voice"   a supporter, quoted in their own words
import { PEOPLE } from '../data/people.js';
import { clubUrl, logoUrl, esc } from './clubHelpers.js';
import { renderNav, wireNav } from './siteNav.js';

document.getElementById('site-nav').innerHTML = renderNav('nation-people');
wireNav();
const content = document.getElementById('content');

const TYPE_LABEL = { legend: 'Club Legend', icon: 'Club Icon', voice: 'Supporter Voice' };
const TYPE_ORDER = { legend: 0, icon: 1, voice: 2 };

const params = new URLSearchParams(window.location.search);
const state = {
  q: params.get('q') || '',
  region: params.get('region') || '',
  type: params.get('type') || '',
  sort: params.get('sort') || 'club',
};

const regions = [...new Map(PEOPLE.map((p) => [p.region, p.regionName])).entries()].sort((a, b) => a[1].localeCompare(b[1]));

content.innerHTML = `
  <div class="cd-controls" role="search">
    <div><label for="f-q">Search</label><input id="f-q" type="search" placeholder="Name, club or quote" value="${esc(state.q)}" /></div>
    <div><label for="f-region">Region</label><select id="f-region"><option value="">All regions</option>${regions.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></div>
    <div><label for="f-type">Kind</label><select id="f-type"><option value="">Everyone</option><option value="legend">Club legends</option><option value="icon">Club icons</option><option value="voice">Supporter voices</option></select></div>
    <div><label for="f-sort">Sort by</label><select id="f-sort"><option value="club">Club</option><option value="name">Name</option><option value="region">Region</option></select></div>
  </div>
  <p class="cd-count" id="count" aria-live="polite"></p>
  <ul class="cd-grid people-grid" id="grid"></ul>`;

const $ = (id) => document.getElementById(id);
$('f-region').value = state.region; $('f-type').value = state.type; $('f-sort').value = state.sort;

function matches(p) {
  if (state.region && p.region !== state.region) return false;
  if (state.type && p.type !== state.type) return false;
  if (state.q) {
    const hay = `${p.name} ${p.club} ${p.role || ''} ${p.text || ''}`.toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

function card(p) {
  const badgeClass = `people-badge people-badge-${p.type}`;
  const sub = p.type === 'voice'
    ? (p.venue ? esc(p.venue) : '')
    : esc(p.role || '');
  const quote = p.type === 'voice' && p.text
    ? `<p class="people-quote">&ldquo;${esc(p.text)}&rdquo;</p>`
    : '';
  return `<li><a class="cd-card people-card" href="${clubUrl(p.club)}">
    <img src="${logoUrl(p.club)}" alt="" loading="lazy" />
    <div>
      <span class="${badgeClass}">${TYPE_LABEL[p.type]}</span>
      <h3>${esc(p.name)}</h3>
      ${sub ? `<p class="nick">${sub}</p>` : ''}
      <p>${esc(p.club)} &middot; ${esc(p.regionName)}</p>
      ${quote}
    </div></a></li>`;
}

function render() {
  const list = PEOPLE.filter(matches);
  if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  else if (state.sort === 'region') list.sort((a, b) => a.regionName.localeCompare(b.regionName) || a.club.localeCompare(b.club));
  else list.sort((a, b) => a.club.localeCompare(b.club) || (TYPE_ORDER[a.type] - TYPE_ORDER[b.type]));
  $('count').textContent = `Showing ${list.length} of ${PEOPLE.length} people`;
  $('grid').innerHTML = list.length ? list.map(card).join('') : '<li class="cd-empty">No one matches those filters.</li>';
  sync();
}
function sync() {
  const p = new URLSearchParams();
  Object.entries(state).forEach(([k, v]) => { if (v && !(k === 'sort' && v === 'club')) p.set(k, v); });
  history.replaceState(null, '', p.toString() ? `?${p}` : window.location.pathname);
}

$('f-q').addEventListener('input', (ev) => { state.q = ev.target.value.trim(); render(); });
[['f-region', 'region'], ['f-type', 'type'], ['f-sort', 'sort']].forEach(([id, key]) => {
  $(id).addEventListener('change', (ev) => { state[key] = ev.target.value; render(); });
});
render();
