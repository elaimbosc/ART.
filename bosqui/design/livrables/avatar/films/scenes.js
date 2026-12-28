// Films du carrousel : chaque scène est une liste [seconde, action]
(() => {
  const b = window.bosqui; cancelAnimationFrame(b.raf); b.fige = true; b.o.disconnect(); b.taille = () => {};
  let g = 7; Math.random = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
  const W = 1080, H = 1350, c = b.c; document.body.replaceChildren(c); c.style.cssText = `position:fixed;inset:0;width:${W}px;height:${H}px`;
  b.r.setPixelRatio(1.25); b.r.setSize(W, H, false);
  const t = Math.tan(Math.PI * 11 / 180), d = Math.max(168 / 2 / t, 136 / 2 / t / .8) * 1.04;
  b.cam.aspect = .8; b.cam.position.set(0, 14, d); b.cam.lookAt(0, -12, 0); b.cam.updateProjectionMatrix();
  const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let mots = '', vus = 0, montre = 0, doigt = null, champ = null, T = 0, i = 0, S;
  const dit = s => { mots = s; vus = T; montre = 1; }, tait = () => { montre = 0; vus = T; };
  const tap = (px, py) => { doigt = { x: px, y: py, t: T }; b.regarde((px - 540) / 540, (590 - py) / 540, 1); b.touche(Math.sign(px - 540) * .5); };
  const ecrit = (s, dt = .058) => { champ = { s, t: T, dt }; }, envoie = () => { champ.fin = T; b.oeil.jusque = 0; };
  const tape = s => { mots = s; vus = T; montre = 1; tape.t = T; }; // les mots arrivent au fil de l'eau
  const hum = (n, s) => [[.55, () => b.humeur(n, s)]];
  const SC = {
    '01-entree': [5.6, [[0, () => b.entre()], [3.0, () => dit('Déjà ?')], [5.0, tait]]],
    '02-timide': [4.4, [...hum('timide', 3), [1.7, () => b.regarde(.9, .5, .55)], [2.7, () => b.regarde(.2, .1, .4)]]],
    '03-ennuye': [4.8, [...hum('ennuye', 3.4), [1.6, () => { b.d.ecrase += 1.3; b.d.y += 34; }], [2.3, () => b.saut = { x: -.9, y: -.2, a: 1e9 }], [3.2, () => b.saut = { x: .2, y: .5, a: 1e9 }], [4, () => b.saut = { x: 0, y: 0, a: 1e9 }]]],
    '04-fatigue': [6.6, [...hum('fatigue', 1.5), [1.6, () => { b.fin = 0; b.pique = b.t; }]]],
    '05-reflechit': [4.8, [...hum('pense', 2.7), [1.5, () => b.saut = { x: -1, y: .5, a: 1e9 }], [2.3, () => b.saut = { x: .6, y: .8, a: 1e9 }], [3.3, () => { b.saut = { x: 0, y: 0, a: 1e9 }; b.suite = null; b.humeur('curieux', .9); b.d.y += 50; }]]],
    '06-curieux': [4.6, [...hum('curieux', 3.1), [1.1, () => b.regarde(-1, .1, .9)], [2.2, () => b.regarde(1, -.1, .9)]]],
    '07-content': [5.2, [[.6, () => b.regarde(0, .5, .5)], ...Array.from({ length: 34 }, (_, n) => [.9 + n * .07, () => { b.caresser(); const a = n * .42; doigt = { x: 540 + Math.sin(a) * 170, y: 430 + Math.cos(a * 2) * 14, t: T, glisse: 1 }; b.regarde(Math.sin(a) * .35, .5, .3); }]), [1.5, () => dit('Mmh.')], [3.4, tait]]],
    '08-boude': [11.2, [[.7, () => { tap(610, 640); dit('Doucement.'); }], [2.2, () => { tap(450, 620); dit('Hm ?'); }], [3.6, () => { tap(620, 600); dit("C'est bon, là."); }], [4.6, () => tap(470, 660)], [5.3, () => { tap(600, 630); dit('…'); }], [6.9, tait], [9.6, () => dit('Hé.')], [10.9, tait]]],
    '09-dort': [8.4, [[.7, () => b.dors()], [4.3, () => { doigt = { x: 590, y: 620, t: T }; b.reveille(); }], [5.5, () => dit('Je dormais pas.')], [7.7, tait]]],
    '11-bouche': [6.2, [[.75, () => b.dessine(9)]]],
    '10-devinette': [16.2, [[.4, () => { ecrit("t'as une devinette ?"); b.humeur('curieux', 2.4); }], [2.35, envoie], [2.6, () => { b.humeur('pense'); dit('…'); }],
      [4.2, () => { b.humeur('ennuye', 3.4); b.parle(true); tape('Bon. Je tombe sans jamais\nme faire mal. Je suis quoi ?'); }], [6.4, () => b.parle(false)], [8.3, tait],
      [8.6, () => { ecrit('aucune idée'); b.humeur('curieux', 1.6); }], [10.0, envoie], [10.4, () => { b.humeur('repos'); b.parle(true); dit('La nuit.'); }], [10.9, () => b.parle(false)],
      [12.1, () => { b.humeur('fatigue', 3); b.parle(true); tape("D'ailleurs, je vais dormir."); }], [13.2, () => b.parle(false)], [13.9, () => b.dors()], [14.9, tait]]],
  };
  window.duree = n => SC[n][0];
  window.prepare = n => { S = SC[n][1].sort((p, q) => p[0] - q[0]); b.e = null; b.chute = b.penche = 0; b.vivant = false; b.nom = 'repos'; b.gonfle = 1; b.saut = { x: 0, y: 0, a: 1e9 }; b.oeil.jusque = 0; b.ph = 0; b.cligne = { a: b.t + 1.1, t: -9, d: .24 }; b.finPlus = 0;
    const r = b.r.render; b.r.render = () => {}; for (let q = 0; q < 150; q++) b.pas(1 / 60); b.r.render = r; b.ph = 0; b.cligne.a = b.t + 1.5; };
  const doux = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  window.im = () => {
    while (i < S.length && S[i][0] <= T + 1e-6) S[i++][1]();
    if (champ && !champ.fin) { const n = Math.min(champ.s.length, (T - champ.t - .35) / champ.dt); b.regarde(-.45 + .9 * Math.max(0, n) / 20, -1.1, .3); }
    b.pas(1 / 60); x.globalAlpha = 1; x.fillStyle = '#403e3c'; x.fillRect(0, 0, W, H); x.drawImage(c, 0, 0, W, H);
    if (doigt) { const u = T - doigt.t, a = doigt.glisse ? 1 - doux(u / .3) : 1 - doux(u / .45), r = doigt.glisse ? 34 : 26 + 34 * doux(u / .4); if (a > 0) { x.globalAlpha = .38 * a; x.fillStyle = '#fff'; x.beginPath(); x.arc(doigt.x, doigt.y, r, 0, 7); x.fill(); x.globalAlpha = .55 * a; x.lineWidth = 3; x.strokeStyle = '#222'; x.stroke(); } }
    const Y = 1245, am = montre ? doux((T - vus) / .22) : 1 - doux((T - vus) / .3);
    if (mots && am > 0) { x.globalAlpha = am; x.fillStyle = '#f6f4f0'; x.font = '500 50px FigtreeB'; const L = mots.split('\n'), n = tape.t === vus && montre ? (T - vus) * 34 : 1e9; let q = 0;
      L.forEach((l, j) => { const v = l.slice(0, Math.max(0, Math.floor(n - q))); q += l.length; const w = x.measureText(l).width; x.textAlign = 'left'; x.fillText(v, 540 - w / 2, Y + (j - (L.length - 1) / 2) * 64); }); }
    if (champ) { const a = Math.min(doux((T - champ.t) / .25), champ.fin ? 1 - doux((T - champ.fin - .12) / .25) : 1); if (a > 0) { x.globalAlpha = a; const n = Math.max(0, Math.floor((T - champ.t - .35) / champ.dt)), dy = (1 - a) * 24, y0 = Y - 50 + dy;
      x.fillStyle = '#262524'; x.beginPath(); x.roundRect(120, y0, 720, 100, 50); x.fill(); const pr = champ.fin ? 1 - .12 * Math.sin(Math.PI * Math.min(1, (T - champ.fin) / .2)) : 1; x.fillStyle = n ? '#f6f4f0' : '#8b8882'; x.beginPath(); x.arc(910, y0 + 50, 50 * pr, 0, 7); x.fill();
      x.strokeStyle = '#403e3c'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(910, y0 + 68); x.lineTo(910, y0 + 33); x.moveTo(895, y0 + 47); x.lineTo(910, y0 + 32); x.lineTo(925, y0 + 47); x.stroke();
      x.textAlign = 'left'; x.font = '500 42px FigtreeB'; const v = champ.s.slice(0, n); x.fillStyle = '#f6f4f0'; x.fillText(v, 168, y0 + 52); if (!champ.fin && (T * 1.9 % 1 < .6 || n < champ.s.length)) x.fillRect(172 + x.measureText(v).width, y0 + 28, 3, 46); } }
    T += 1 / 60; return k;
  };
})();
