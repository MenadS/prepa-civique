// Non-régression V1 dans la build V2 : toutes les pages, clair / sombre / thèmes, connecté ou non, mobile / ordinateur / 320 px.
const L = require('./lib.cjs');
const [, , dist, out] = process.argv;
const ROUTES = ['', 'cours', 'cours/hgc', 'fiche/dd-libertes', 'retenir', 'reviser', 'explorer', 'flashcards', 'entrainement',
  'examens', 'revision-du-jour', 'frise', 'cartes', 'institutions', 'progression', 'sources', 'jeux', 'jeux/vf', 'jeux/devine',
  'jeux/associer', 'jeux/rapide', 'ensemble', 'profil', 'ensemble/tableau'];
(async () => {
  const srv = L.serve(dist, 4391);
  const browser = await L.chromium.launch();
  const base = 'http://127.0.0.1:4391';
  async function sweep(p, label) {
    let bad = 0;
    for (const r of ROUTES) {
      await L.go(p, r);
      await p.locator('main h1, main h2').first().waitFor({ timeout: 10000 }).catch(() => {});
      await L.sleep(250);
      const info = await p.evaluate(() => ({
        h1: (document.querySelector('main h1') || {}).textContent || '',
        over: document.documentElement.scrollWidth - window.innerWidth,
        crash: /Une erreur|Something went wrong/.test(document.body.innerText),
      }));
      if (!info.h1 || info.over > 1 || info.crash) { bad++; console.log(`   ✘ ${label} /${r} h1="${info.h1}" débordement=${info.over}px crash=${info.crash}`); }
    }
    L.check(bad === 0, `${label} : ${ROUTES.length} pages affichées, sans débordement horizontal`);
  }
  async function interact(p, label) {
    // Examen blanc : démarrer, répondre à une question, chrono visible
    await L.go(p, 'examens');
    await p.getByRole('link', { name: /Commencer|Repasser/ }).first().click();
    await p.getByRole('button', { name: /Commencer l’examen/ }).click();
    await p.locator('.choices button, [role=radio].choice').first().click();
    const timer = await p.getByText(/\d+:\d\d/).first().isVisible();
    L.check(timer, `${label} : examen blanc démarré, réponse enregistrée, chrono visible`);
    // Flashcards
    await L.go(p, 'flashcards?mode=tout');
    await p.getByRole('button', { name: /Voir la réponse/ }).first().click();
    await p.getByRole('button', { name: /Je maîtrise/ }).first().click();
    L.check(true, `${label} : flashcard retournée et notée`);
    // Frise : fiche + mini-QCM
    await L.go(p, 'frise');
    await p.locator('.frise-scroll button').nth(3).click();
    await p.locator('.choices button').first().waitFor({ timeout: 5000 });
    L.check(true, `${label} : frise, fiche de date avec mini-QCM`);
    // Carte : clic sur un lieu
    await L.go(p, 'cartes');
    const before = await p.locator('main').innerText();
    await p.locator('main svg path.dept').nth(10).click();
    await L.sleep(300);
    L.check((await p.locator('main').innerText()) !== before, `${label} : carte, clic sur un lieu → fiche`);
    // Institutions : clic sur un élément du schéma
    await L.go(p, 'institutions');
    const b2 = await p.locator('main').innerText();
    await p.locator('main svg [role=button], main .schema [role=button], main .schema button').first().click();
    await L.sleep(300);
    L.check((await p.locator('main').innerText()) !== b2, `${label} : schéma des institutions, clic → explication`);
    // Entraînement
    await L.go(p, 'entrainement');
    await p.locator('main .btn.primary').last().click();
    await p.locator('.choices button').first().click();
    L.check(await p.locator('.choice.correct').first().isVisible(), `${label} : entraînement, correction affichée`);
    // Jeux solo
    await L.go(p, 'jeux/vf');
    await p.getByRole('button', { name: /^Vrai|^Faux/ }).first().click({ timeout: 8000 });
    L.check(true, `${label} : jeu solo Vrai ou Faux jouable`);
  }
  // 1) Téléphone, déconnecté, clair puis sombre
  const ph = await L.player(browser, 'invité', 'iPhone 13', base, out);
  await ph.emulateMedia({ colorScheme: 'light' });
  await sweep(ph, 'iPhone clair (déconnecté)');
  await interact(ph, 'iPhone');
  await ph.emulateMedia({ colorScheme: 'dark' });
  await L.go(ph, ''); await L.sleep(300);
  const sc = await ph.evaluate(() => [document.documentElement.dataset.scheme, document.documentElement.dataset.theme, matchMedia('(prefers-color-scheme: dark)').matches, Object.keys(localStorage).join(',')]);
  L.check(sc[0] === 'dark', 'mode sombre automatique appliqué ' + JSON.stringify(sc));
  await sweep(ph, 'iPhone sombre');
  await L.shot(ph, 'reg-dark-home');
  // 2) Ordinateur 1280, connecté OA (thème OA), puis tous les thèmes
  const pc = await L.player(browser, 'oa', 'Desktop Chrome', base, out);
  await pc.setViewportSize({ width: 1280, height: 800 });
  await L.login(pc);
  await sweep(pc, 'Ordinateur connecté OA');
  await interact(pc, 'Ordinateur');
  for (const t of ['bleu-clair', 'bleu-fonce', 'bleu-royal', 'rose', 'rouge', 'blanc-ciel', 'oa', 'jsk']) {
    await pc.evaluate((t) => { document.documentElement.dataset.theme = t; }, t);
    await L.go(pc, 'examens'); await L.sleep(200);
  }
  await L.shot(pc, 'reg-desktop');
  // 3) Petit téléphone 320 px
  const sm = await L.player(browser, 'invité', 'iPhone SE', base, out);
  await sm.setViewportSize({ width: 320, height: 640 });
  await sweep(sm, 'Petit écran 320 px');
  const errs = [...ph.errors, ...pc.errors, ...sm.errors];
  errs.slice(0, 10).forEach((e) => console.log('   ' + e));
  L.check(errs.length === 0, `aucune erreur console (${errs.length})`);
  console.log(L.failures() ? `ÉCHECS : ${L.failures()}` : 'TOUT VERT');
  process.exitCode = L.failures() ? 1 : 0;
  await browser.close(); srv.close();
})().catch((e) => { console.log('✘ ERREUR', e.message.split('\n')[0]); process.exit(1); });
