// timeline.js — renders the nine historical eras as a vertical spine, each
// linked back to its full telling in about.html, with an expandable list of
// every club actually founded during that era (computed from real club data
// in data/timelineEras.js — nothing here is invented, only aggregated).
import { TIMELINE_ERAS } from '../data/timelineEras.js';
import { clubUrl, esc } from './clubHelpers.js';
import { renderNav, wireNav } from './siteNav.js';

document.getElementById('site-nav').innerHTML = renderNav('nation-timeline');
wireNav();

// One original, compressed sentence per era -- not a quote from about.html,
// just a table-of-contents-style summary, with a link to the full chapter.
const SUMMARY = {
  landing: 'The Velmar clans arrive by longship, and the sagas begin.',
  quiet: 'A thousand years of clan life, before the ore rush changes everything.',
  iron: 'The Kovarai arrive for the mines and the railways — and bring the game with them.',
  collapse: "The clan order breaks in a single year that Velmorans still argue about.",
  charter: 'A decade of negotiation turns collapse into a republic.',
  boom: "More of the country's clubs are founded in these five decades than in any other.",
  occupation: 'The coast goes dark. Football moves inland and carries on.',
  compact: 'Nationalization, then forty years of slow commercial opening.',
  today: "The republic's institutions, and its football, as they stand now.",
};

const root = document.getElementById('timeline-root');
const totalClubs = TIMELINE_ERAS.reduce((sum, e) => sum + e.clubs.length, 0);
document.getElementById('total-count').textContent = totalClubs + 1; // +1 for The Vanished XI, undated
document.getElementById('undated-count').textContent = '1';

function clubItem(c) {
  return `<li><a href="${clubUrl(c.club)}">${esc(c.club)}<span class="tl-club-city">${esc(c.city)}, ${esc(c.regionName)} &middot; ${c.founded}</span></a></li>`;
}

function eraBlock(era, i) {
  const count = era.clubs.length;
  const isEmpty = count === 0;
  const clubsSorted = [...era.clubs].sort((a, b) => a.founded - b.founded || a.club.localeCompare(b.club));
  return `
    <div class="tl-era${isEmpty ? ' tl-empty' : ''}" id="tl-${era.id}">
      <p class="tl-era-range">${esc(era.range)}</p>
      <h2><a href="about.html#${era.id}">${esc(era.title)}</a> ${count ? `<span class="tl-count">${count} club${count === 1 ? '' : 's'} founded</span>` : ''}</h2>
      <p class="tl-summary">${esc(SUMMARY[era.id] || '')}</p>
      ${count ? `<button type="button" class="tl-toggle" aria-expanded="false" aria-controls="tl-clubs-${era.id}" data-era="${era.id}">Show the ${count} club${count === 1 ? '' : 's'} founded in this era</button>
      <ul class="tl-clubs" id="tl-clubs-${era.id}" hidden>${clubsSorted.map(clubItem).join('')}</ul>` : `<p class="tl-summary" style="opacity:.6;font-style:italic;">No club in the current pyramid was founded in this era.</p>`}
    </div>`;
}

root.innerHTML = `<div class="tl-spine">${TIMELINE_ERAS.map(eraBlock).join('')}</div>`;

root.querySelectorAll('.tl-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const list = document.getElementById('tl-clubs-' + btn.dataset.era);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    list.hidden = expanded;
    const count = list.querySelectorAll('li').length;
    btn.textContent = expanded ? `Show the ${count} club${count === 1 ? '' : 's'} founded in this era` : `Hide the ${count} club${count === 1 ? '' : 's'} founded in this era`;
  });
});

if (window.linkGlossaryTerms) window.linkGlossaryTerms('#timeline-root');
