// Receipts — Black Friday deal finder. Wiring: controls, grid rendering, deal detail route.

import { DEALS } from './data.js';
import { cardHtml, detailHtml } from './cards.js';
import { readState, matches, sortDeals, categoriesOf, storesOf } from './filters.js';

const $ = (sel) => document.querySelector(sel);
const state = readState();

function chipRow(el, values, current, key) {
  el.innerHTML = values
    .map((v) => `<button type="button" class="chip${v.value === current ? ' on' : ''}" data-key="${key}" data-value="${v.value}">${v.label}</button>`)
    .join('');
}

function buildControls() {
  $('#q').value = state.q;
  $('#store').innerHTML = '<option value="all">All stores</option>' + storesOf(DEALS).map((s) => `<option${s === state.store ? ' selected' : ''}>${s}</option>`).join('');
  $('#min').value = String(state.min);
  $('#sort').value = state.sort;
  chipRow($('#cats'), [{ value: 'all', label: 'All categories' }, ...categoriesOf(DEALS).map((c) => ({ value: c, label: c }))], state.cat, 'cat');
  chipRow($('#verdicts'), [
    { value: 'all', label: 'Any verdict' },
    { value: 'new-low', label: 'New low' },
    { value: 'strong', label: 'Strong price' },
    { value: 'routine', label: 'Routine sale' },
  ], state.verdict, 'verdict');
}

function renderGrid() {
  const list = sortDeals(DEALS.filter((d) => matches(d, state)), state.sort);
  $('#count').textContent = `Showing ${list.length} of ${DEALS.length} deals`;
  $('#grid').innerHTML = list.length
    ? list.map(cardHtml).join('')
    : '<p class="empty">No deals match those filters. <button type="button" id="reset" class="linklike">Reset filters</button></p>';
  const reset = $('#reset');
  if (reset) reset.addEventListener('click', () => { location.search = ''; });
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  $('#grid-wrap').hidden = true;
  $('#detail').hidden = false;
  $('#detail').innerHTML = deal ? detailHtml(deal) : '<p class="empty">That deal is not in the list. <a href="#/">Back to all deals</a></p>';
  window.scrollTo(0, 0);
}

function route() {
  const m = location.hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    renderDetail(decodeURIComponent(m[1]));
  } else {
    $('#detail').hidden = true;
    $('#grid-wrap').hidden = false;
    renderGrid();
  }
}

function onControls() {
  $('#q').addEventListener('input', (e) => { state.q = e.target.value.trim(); renderGrid(); });
  $('#store').addEventListener('change', (e) => { state.store = e.target.value; renderGrid(); });
  $('#min').addEventListener('change', (e) => { state.min = Number(e.target.value) || 0; renderGrid(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state[chip.dataset.key] = chip.dataset.value;
    buildControls();
    renderGrid();
  });
  window.addEventListener('hashchange', route);
}

buildControls();
onControls();
route();
