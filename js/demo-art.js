// Gezeichnete Platzhalter-Gerichte für den Demo-Modus (keine echten Fotos nötig).

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 800, H = 1000, CX = 400, CY = 520;

function table(tone = '#2a1f17', tone2 = '#120d09') {
  return `
  <defs>
    <radialGradient id="tbl" cx="50%" cy="45%" r="75%">
      <stop offset="0" stop-color="${tone}"/><stop offset="1" stop-color="${tone2}"/>
    </radialGradient>
    <radialGradient id="light" cx="35%" cy="25%" r="70%">
      <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset=".7" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="plate" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#f3efe8"/><stop offset="1" stop-color="#c9c2b6"/>
    </radialGradient>
    <radialGradient id="darkplate" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#4a4540"/><stop offset="1" stop-color="#1f1c19"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#tbl)"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${110 * i + 40} C 260 ${110 * i + 10}, 520 ${110 * i + 80}, 800 ${110 * i + 30}" stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none"/>`).join('')}`;
}

function plate(r = 330, fill = 'url(#plate)') {
  return `
  <ellipse cx="${CX + 18}" cy="${CY + 26}" rx="${r + 24}" ry="${r + 24}" fill="url(#shadow)"/>
  <circle cx="${CX}" cy="${CY}" r="${r}" fill="${fill}"/>
  <circle cx="${CX}" cy="${CY}" r="${r * 0.72}" fill="#000" fill-opacity=".05"/>
  <circle cx="${CX}" cy="${CY}" r="${r * 0.72}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`;
}

function leaf(x, y, s, rot, c1 = '#3f7a35', c2 = '#5fa24c') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0 C 18 -22, 52 -22, 70 0 C 52 22, 18 22, 0 0 Z" fill="${c2}"/>
    <path d="M0 0 C 22 -10, 48 -10, 70 0" stroke="${c1}" stroke-width="2.5" fill="none"/>
  </g>`;
}

function pasta(seed) {
  const r = rng(seed);
  let strands = '';
  for (let i = 0; i < 120; i++) {
    const a = r() * Math.PI * 2, d = r() * 170;
    const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
    const rx = 40 + r() * 90, ry = 20 + r() * 60, rot = r() * 180;
    const c = ['#e9c46a', '#f2d17f', '#d9ae4c', '#f6dc95'][i % 4];
    strands += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="${c}" stroke-width="7" stroke-opacity=".95"/>`;
  }
  let sauce = '';
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = r() * 90;
    sauce += `<circle cx="${CX + Math.cos(a) * d}" cy="${CY - 20 + Math.sin(a) * d}" r="${22 + r() * 30}" fill="${i % 3 ? '#b8321f' : '#d24a2c'}"/>`;
  }
  let cheese = '';
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2, d = r() * 150;
    cheese += `<rect x="${CX + Math.cos(a) * d}" y="${CY + Math.sin(a) * d}" width="${4 + r() * 6}" height="3" fill="#fff6dc" transform="rotate(${r() * 180} ${CX + Math.cos(a) * d} ${CY + Math.sin(a) * d})"/>`;
  }
  return table() + plate() +
    `<g>${strands}</g><g>${sauce}</g>${cheese}` +
    leaf(CX - 10, CY - 40, 1.1, -30) + leaf(CX + 20, CY - 20, 0.9, 40) + leaf(CX - 30, CY + 5, 0.8, 160);
}

function ramen(seed) {
  const r = rng(seed);
  const R = 320;
  let noodles = '';
  for (let i = 0; i < 40; i++) {
    const y = CY - 120 + i * 7 + r() * 6;
    noodles += `<path d="M${CX - 210} ${y} C ${CX - 120} ${y - 30 + r() * 60}, ${CX - 20} ${y + 30 - r() * 60}, ${CX + 60} ${y + r() * 10}" stroke="#f0d48a" stroke-width="6" fill="none" stroke-opacity=".9"/>`;
  }
  let onions = '';
  for (let i = 0; i < 28; i++) {
    const a = r() * Math.PI * 2, d = 60 + r() * 180;
    onions += `<circle cx="${CX + Math.cos(a) * d}" cy="${CY + Math.sin(a) * d}" r="${7 + r() * 5}" fill="none" stroke="#7cc35a" stroke-width="4"/>`;
  }
  const egg = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <ellipse rx="62" ry="44" fill="#fbf7ee"/><ellipse cx="4" rx="34" ry="26" fill="#f0a13a"/><ellipse cx="4" rx="22" ry="16" fill="#e8892a"/></g>`;
  const pork = (x, y) => `<g transform="translate(${x} ${y})"><circle r="70" fill="#c98f6c"/><circle r="70" fill="none" stroke="#8a4f33" stroke-width="10"/><path d="M-40 -10 C -10 -30, 20 10, 45 -5" stroke="#f1d4bd" stroke-width="8" fill="none"/></g>`;
  return table('#1d2226', '#0b0d0f') +
    `<ellipse cx="${CX + 18}" cy="${CY + 26}" rx="${R + 30}" ry="${R + 30}" fill="url(#shadow)"/>
     <circle cx="${CX}" cy="${CY}" r="${R}" fill="#1b1a19"/>
     <circle cx="${CX}" cy="${CY}" r="${R - 14}" fill="#2a2725"/>
     <circle cx="${CX}" cy="${CY}" r="${R - 34}" fill="#c9772f"/>
     <circle cx="${CX - 40}" cy="${CY - 40}" r="${R - 90}" fill="#d98b3f" fill-opacity=".6"/>` +
    noodles + pork(CX + 110, CY - 120) + pork(CX + 150, CY + 10) +
    egg(CX - 80, CY + 120, -20) + egg(CX + 40, CY + 150, 25) +
    `<rect x="${CX + 120}" y="${CY + 60}" width="110" height="160" rx="6" fill="#18261c" transform="rotate(-18 ${CX + 175} ${CY + 140})"/>` +
    onions +
    `<g transform="rotate(-28 ${CX} ${CY})"><rect x="${CX - 380}" y="${CY - 330}" width="560" height="14" rx="7" fill="#c2a27a"/><rect x="${CX - 380}" y="${CY - 300}" width="560" height="14" rx="7" fill="#b08f66"/></g>`;
}

function bowl(seed) {
  const r = rng(seed);
  let greens = '';
  for (let i = 0; i < 40; i++) {
    const a = Math.PI * 0.8 + r() * Math.PI * 0.9, d = 60 + r() * 190;
    greens += leaf(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 0.9 + r() * 0.7, r() * 360, '#2f6b2b', ['#4f9a3c', '#6ab04c', '#3f8a37'][i % 3]);
  }
  let tomatoes = '';
  for (let i = 0; i < 7; i++) {
    const x = CX + 60 + r() * 140, y = CY - 200 + r() * 120;
    tomatoes += `<circle cx="${x}" cy="${y}" r="34" fill="#d23a2a"/><circle cx="${x - 10}" cy="${y - 10}" r="9" fill="#fff" fill-opacity=".35"/>`;
  }
  let avocado = '';
  for (let i = 0; i < 6; i++) {
    avocado += `<g transform="translate(${CX + 120 + i * 12} ${CY + 60 + i * 26}) rotate(${-30 + i * 4})"><ellipse rx="92" ry="26" fill="#cfe08a"/><ellipse rx="92" ry="26" fill="none" stroke="#4d7a2a" stroke-width="6"/></g>`;
  }
  let chick = '';
  for (let i = 0; i < 26; i++) {
    const x = CX - 60 + r() * 120, y = CY + 120 + r() * 120;
    chick += `<circle cx="${x}" cy="${y}" r="18" fill="#e0b46a"/><circle cx="${x - 5}" cy="${y - 5}" r="6" fill="#f4d39a"/>`;
  }
  let quinoa = '';
  for (let i = 0; i < 160; i++) {
    const a = Math.PI * 1.55 + r() * Math.PI * 0.6, d = 40 + r() * 200;
    quinoa += `<circle cx="${CX + Math.cos(a) * d}" cy="${CY + Math.sin(a) * d}" r="5" fill="${i % 4 ? '#efe2c3' : '#b98f5b'}"/>`;
  }
  return table('#2c2620', '#110e0b') + plate(330, 'url(#darkplate)') +
    greens + quinoa + tomatoes + avocado + chick +
    `<path d="M${CX - 150} ${CY - 20} C ${CX - 60} ${CY - 60}, ${CX + 40} ${CY + 10}, ${CX + 140} ${CY - 30}" stroke="#f3ead2" stroke-width="10" fill="none" stroke-linecap="round" stroke-opacity=".85"/>`;
}

function pancakes(seed) {
  const r = rng(seed);
  let stack = '';
  for (let i = 0; i < 4; i++) {
    const rr = 210 - i * 6, y = CY + 40 - i * 26;
    stack += `<ellipse cx="${CX}" cy="${y + 10}" rx="${rr}" ry="${rr * 0.92}" fill="#9a5b22"/>
      <ellipse cx="${CX}" cy="${y}" rx="${rr}" ry="${rr * 0.92}" fill="#d99a4e"/>
      <ellipse cx="${CX - 20}" cy="${y - 10}" rx="${rr * 0.7}" ry="${rr * 0.6}" fill="#e9b56a" fill-opacity=".7"/>`;
  }
  let berries = '';
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2, d = r() * 120;
    const x = CX + Math.cos(a) * d, y = CY - 50 + Math.sin(a) * d;
    berries += i % 3
      ? `<circle cx="${x}" cy="${y}" r="20" fill="#3b3f8f"/><circle cx="${x - 6}" cy="${y - 6}" r="5" fill="#9aa0e0" fill-opacity=".6"/>`
      : `<path d="M${x} ${y - 24} C ${x + 26} ${y - 24}, ${x + 22} ${y + 18}, ${x} ${y + 26} C ${x - 22} ${y + 18}, ${x - 26} ${y - 24}, ${x} ${y - 24} Z" fill="#d8303a"/>`;
  }
  return table('#2b2119', '#100c08') + plate() +
    stack +
    `<path d="M${CX - 120} ${CY - 120} C ${CX - 40} ${CY - 170}, ${CX + 80} ${CY - 60}, ${CX + 150} ${CY - 100} C ${CX + 170} ${CY - 20}, ${CX + 60} ${CY + 40}, ${CX - 30} ${CY + 10} C ${CX - 120} ${CY - 10}, ${CX - 170} ${CY - 60}, ${CX - 120} ${CY - 120} Z" fill="#8a4a12" fill-opacity=".55"/>` +
    `<rect x="${CX - 30}" y="${CY - 90}" width="60" height="44" rx="6" fill="#fbe7a6"/>` + berries +
    leaf(CX + 60, CY - 120, 0.7, -20, '#2f6b2b', '#5aa347');
}

function shakshuka(seed) {
  const r = rng(seed);
  let sauce = '';
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, d = r() * 250;
    sauce += `<circle cx="${CX + Math.cos(a) * d}" cy="${CY + Math.sin(a) * d}" r="${14 + r() * 30}" fill="${['#a8281a', '#c2381f', '#d2502a', '#8e2014'][i % 4]}" fill-opacity=".8"/>`;
  }
  const egg = (x, y) => `<path d="M${x - 70} ${y} C ${x - 80} ${y - 60}, ${x + 50} ${y - 80}, ${x + 72} ${y - 10} C ${x + 90} ${y + 50}, ${x - 40} ${y + 80}, ${x - 70} ${y} Z" fill="#fbf6ea"/><circle cx="${x}" cy="${y}" r="30" fill="#f2a32f"/><circle cx="${x - 9}" cy="${y - 9}" r="8" fill="#fff" fill-opacity=".45"/>`;
  let herbs = '';
  for (let i = 0; i < 50; i++) {
    const a = r() * Math.PI * 2, d = r() * 250;
    herbs += `<rect x="${CX + Math.cos(a) * d}" y="${CY + Math.sin(a) * d}" width="10" height="6" rx="2" fill="#5aa347" transform="rotate(${r() * 180} ${CX + Math.cos(a) * d} ${CY + Math.sin(a) * d})"/>`;
  }
  let feta = '';
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = 60 + r() * 190;
    feta += `<rect x="${CX + Math.cos(a) * d}" y="${CY + Math.sin(a) * d}" width="26" height="22" rx="5" fill="#f5f1e6"/>`;
  }
  return table('#272321', '#0e0c0b') +
    `<ellipse cx="${CX + 18}" cy="${CY + 26}" rx="360" ry="360" fill="url(#shadow)"/>
     <rect x="${CX + 300}" y="${CY - 40}" width="260" height="70" rx="30" fill="#141210"/>
     <circle cx="${CX}" cy="${CY}" r="330" fill="#1a1816"/>
     <circle cx="${CX}" cy="${CY}" r="300" fill="#7a1a10"/>` +
    sauce + egg(CX - 110, CY - 80) + egg(CX + 100, CY - 40) + egg(CX - 20, CY + 130) + feta + herbs;
}

const kinds = { pasta, ramen, bowl, pancakes, shakshuka };

export function dishArt(kind, seed = 7) {
  const body = (kinds[kind] || pasta)(seed);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${body}<rect width="${W}" height="${H}" fill="url(#light)"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
