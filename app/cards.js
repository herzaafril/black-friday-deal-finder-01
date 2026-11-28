// Rendering: deal cards, verdict stamps, cross-store compare strips, and the deal detail view.

export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const discountPct = (d) => Math.round(((d.usual - d.price) / d.usual) * 100);

export const VERDICTS = {
  'new-low': { label: 'NEW LOW', cls: 'v-new' },
  strong: { label: 'STRONG PRICE', cls: 'v-strong' },
  routine: { label: 'ROUTINE SALE', cls: 'v-routine' },
};

const usualText = (d) => (d.usualKind === 'avg' ? `90-day avg ${money(d.usual)}` : `was ${money(d.usual)}`);

function compareStrip(d) {
  if (!d.stores || d.stores.length < 2) return '';
  const cheapest = Math.min(...d.stores.map((s) => s.price));
  const rows = d.stores
    .map((s) => `<a class="cmp-row${s.price === cheapest ? ' cmp-best' : ''}" href="${s.url}" target="_blank" rel="noopener"><span>${s.store}</span><span class="cmp-price">${money(s.price)}${s.price === cheapest ? ' ★ cheapest' : ''}</span></a>`)
    .join('');
  return `<div class="compare"><div class="cmp-head">Same product, ${d.stores.length} stores</div>${rows}</div>`;
}

export function cardHtml(d) {
  const v = VERDICTS[d.verdict];
  const pct = discountPct(d);
  const flag = d.flag ? `<span class="flag">${d.flag}</span>` : '';
  return `<article class="card">
    <div class="card-top">
      <span class="cat">${d.cat}</span>
      <span class="stamp ${v.cls}">${v.label}</span>
    </div>
    <h3 class="name"><a href="#/deal/${d.id}">${d.name}</a></h3>
    <div class="price-row">
      <span class="price">${money(d.price)}</span>
      <span class="usual">${usualText(d)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="evidence">${d.evidence}</p>
    ${flag}
    ${compareStrip(d)}
    <div class="card-foot">
      <span class="meta">${d.store} · checked ${d.checked}<br>via ${d.source}${d.ends ? ` · ${d.ends}` : ''}</span>
      <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} →</a>
    </div>
  </article>`;
}

function priceBar(d) {
  const max = Math.max(d.usual, d.price, d.low ?? 0) * 1.05;
  const pos = (n) => `${Math.min(100, (n / max) * 100).toFixed(1)}%`;
  const lowMark = d.low ? `<div class="bar-mark low" style="left:${pos(d.low)}"><span>record low ${money(d.low)}</span></div>` : '';
  return `<div class="bar" role="img" aria-label="Price position: today ${money(d.price)} against ${usualText(d)}">
    <div class="bar-fill" style="width:${pos(d.price)}"></div>
    ${lowMark}
    <div class="bar-mark today" style="left:${pos(d.price)}"><span>today ${money(d.price)}</span></div>
    <div class="bar-mark usual" style="left:${pos(d.usual)}"><span>${usualText(d)}</span></div>
  </div>`;
}

export function detailHtml(d) {
  const v = VERDICTS[d.verdict];
  const pct = discountPct(d);
  const flag = d.flag ? `<span class="flag">${d.flag}</span>` : '';
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <div class="card-top">
      <span class="cat">${d.cat}</span>
      <span class="stamp ${v.cls}">${v.label}</span>
    </div>
    <h2 class="name">${d.name}</h2>
    <div class="price-row big">
      <span class="price">${money(d.price)}</span>
      <span class="usual">${usualText(d)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    ${priceBar(d)}
    <h4>Why this verdict</h4>
    <p class="evidence">${d.evidence}</p>
    ${flag}
    ${compareStrip(d)}
    <table class="facts">
      <tr><th>Store</th><td>${d.store}</td></tr>
      <tr><th>Price checked</th><td>${d.checked}</td></tr>
      <tr><th>Source</th><td>${d.source}</td></tr>
      ${d.ends ? `<tr><th>Sale window</th><td>${d.ends}</td></tr>` : ''}
      ${d.low ? `<tr><th>Recorded low</th><td>${money(d.low)}</td></tr>` : ''}
    </table>
    <a class="buy big" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} →</a>
    <p class="fineprint">Prices were read on 28 Nov 2026 from the source named above and can change or sell out — the store page is the final word.</p>
  </article>`;
}
