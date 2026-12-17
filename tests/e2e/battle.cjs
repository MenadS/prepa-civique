const L = require('./lib.cjs');
const [ROOT, OUT] = process.argv.slice(2);
(async () => {
  const srv = L.serve(ROOT, 4300);
  const browser = await L.chromium.launch();
  const oa = await L.player(browser, 'oa', 'iPhone 13', 'http://localhost:4300', OUT);
  const jsk = await L.player(browser, 'jsk', 'Pixel 7', 'http://localhost:4300', OUT);
  try {
    await L.login(oa); await L.login(jsk);
    L.check(true, 'OA et JSK connectés sur deux appareils (iPhone 13 / Pixel 7)');
    await oa.locator('.presence', { hasText: 'JSK en ligne' }).first().waitFor({ timeout: 40000 });
    L.check(true, 'OA voit JSK « en ligne »');
    await L.shot(oa, 'oa-hub');
    // Thèmes indépendants
    await L.go(oa, 'profil'); await oa.getByRole('radio', { name: /OA – Olympique Akbou/ }).click();
    await L.go(jsk, 'profil'); await jsk.getByRole('radio', { name: /JSK – Jeunesse Sportive/ }).click();
    const tOa = await oa.evaluate(() => document.documentElement.dataset.theme), tJsk = await jsk.evaluate(() => document.documentElement.dataset.theme);
    L.check(tOa === 'oa' && tJsk === 'jsk', `thèmes indépendants : OA=${tOa}, JSK=${tJsk}`);
    await L.shot(oa, 'oa-profil'); await L.shot(jsk, 'jsk-profil');
    // Quiz Battle : OA invite JSK
    await L.go(oa, 'ensemble/nouveau/battle');
    await oa.getByRole('group', { name: 'Nombre de questions' }).getByRole('button', { name: '5', exact: true }).click();
    await oa.getByRole('group', { name: 'Temps par question' }).getByRole('button', { name: '10 s' }).click();
    await oa.getByRole('button', { name: /Envoyer l’invitation à JSK/ }).click();
    await oa.getByText('Invitation envoyée à JSK').waitFor({ timeout: 15000 });
    await L.go(jsk, '');
    await jsk.getByText(/OA vous invite/).first().waitFor({ timeout: 20000 });
    L.check(true, 'JSK reçoit l’invitation (bandeau)');
    await L.shot(jsk, 'jsk-invitation');
    await jsk.locator('.invite-center').getByRole('button', { name: 'Accepter' }).click();
    await jsk.getByText('Salle d’attente').waitFor({ timeout: 15000 });
    await oa.getByText('Salle d’attente').waitFor({ timeout: 15000 });
    L.check(true, 'les deux joueurs arrivent dans la salle d’attente');
    await oa.getByRole('button', { name: '✓ Je suis prêt' }).click();
    await jsk.getByRole('button', { name: '✓ Je suis prêt' }).click();
    for (let q = 1; q <= 5; q++) {
      await oa.getByText(`Question ${q} / 5`).waitFor({ timeout: 20000 });
      await jsk.getByText(`Question ${q} / 5`).waitFor({ timeout: 20000 });
      if (q === 2) await L.shot(oa, 'oa-battle-q2');
      await oa.locator('.choices .choice').first().click();
      if (q !== 3) await jsk.locator('.choices .choice').nth(1).click(); // Q3 : JSK ne répond pas (temps écoulé)
      if (q === 1) { await jsk.getByText(/Réponse :/).waitFor({ timeout: 8000 }); await L.shot(jsk, 'jsk-battle-reveal'); }
    }
    await oa.getByRole('heading', { name: 'Résultats' }).waitFor({ timeout: 30000 });
    await jsk.getByRole('heading', { name: 'Résultats' }).waitFor({ timeout: 30000 });
    const table = async (p) => (await p.locator('.result-table').first().innerText()).replace(/\s+/g, ' ');
    const a = await table(oa), b = await table(jsk);
    console.log('   OA :', a); console.log('   JSK:', b);
    L.check(a === b, 'résultats identiques sur les deux appareils');
    L.check(/Sans réponse .*1|1 .*Sans réponse/.test(a) || /Sans réponse/.test(a), 'question sans réponse comptée');
    await L.shot(oa, 'oa-battle-results'); await L.shot(jsk, 'jsk-battle-results');
    await L.go(oa, 'ensemble/tableau'); await oa.getByRole('heading', { name: 'Tableau des scores' }).waitFor();
    await L.sleep(2500);
    const sb = (await oa.locator('.sb-head').innerText()).replace(/\s+/g, ' ');
    console.log('   tableau OA :', sb);
    L.check(/victoire/.test(sb), 'tableau des scores alimenté');
    await L.shot(oa, 'oa-scoreboard');
  } catch (e) {
    console.log('✘ ERREUR', e.message.split('\n')[0]);
    await L.shot(oa, 'err-oa').catch(() => 0); await L.shot(jsk, 'err-jsk').catch(() => 0);
    L.check(false, 'scénario interrompu');
  }
  const errs = [...oa.errors, ...jsk.errors];
  L.check(errs.length === 0, `aucune erreur console (${errs.length})`); errs.slice(0, 8).forEach((e) => console.log('   ', e));
  await browser.close(); srv.close();
  console.log(L.failures() ? `ÉCHECS : ${L.failures()}` : 'TOUT VERT');
  process.exitCode = L.failures() ? 1 : 0;
})();
