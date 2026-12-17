const L = require('./lib.cjs');
const [ROOT, OUT, ONLY] = process.argv.slice(2);
const want = (n) => !ONLY || ONLY.split(',').includes(n);

async function answerRun(p) {
  // Répond à la question affichée (challenge / défi du jour), y compris une manche « Associer ».
  if (await p.locator('.asso').count()) {
    for (let i = 0; i < 4; i++) { await p.locator('.asso-cell.left').nth(i).click(); await p.locator('.asso-cell.right').nth(i).click(); }
    await p.getByRole('button', { name: 'Valider mes associations' }).click();
  } else await p.locator('.choices .choice:not([disabled])').first().click();
}
async function invite(oa, jsk, kind, setup) {
  await L.go(oa, `ensemble/nouveau/${kind}`);
  if (setup) await setup(oa);
  await oa.getByRole('button', { name: /Envoyer l’invitation à JSK/ }).click();
  await L.go(jsk, 'ensemble');
  await jsk.getByText(/OA vous invite/).first().waitFor({ timeout: 20000 });
  await jsk.locator('.invite').first().getByRole('button', { name: 'Accepter' }).click();
}
async function results(p, t = 60000) { await p.getByRole('heading', { name: 'Résultats' }).waitFor({ timeout: t }); return (await p.locator('.result-table').first().innerText()).replace(/\s+/g, ' '); }

(async () => {
  const srv = L.serve(ROOT, 4300);
  const browser = await L.chromium.launch();
  const oa = await L.player(browser, 'oa', 'iPhone 13', 'http://localhost:4300', OUT);
  const jsk = await L.player(browser, 'jsk', 'Pixel 7', 'http://localhost:4300', OUT);
  try {
    await L.login(oa); await L.login(jsk);

    if (want('race')) {
      console.log('— Challenge immédiat, avec coupure réseau de JSK');
      await invite(oa, jsk, 'challenge', async (p) => {
        await p.getByRole('group', { name: 'Nombre de questions' }).getByRole('button', { name: '5', exact: true }).click();
        await p.getByRole('group', { name: 'Durée' }).getByRole('button', { name: '2 min' }).click();
      });
      await oa.getByRole('button', { name: '✓ Je suis prêt' }).click();
      await jsk.getByRole('button', { name: '✓ Je suis prêt' }).click();
      await oa.getByText('Question 1 / 5').waitFor({ timeout: 20000 });
      await jsk.getByText('Question 1 / 5').waitFor({ timeout: 20000 });
      for (let q = 1; q <= 5; q++) { await oa.getByText(`Question ${q} / 5`).waitFor(); await answerRun(oa); }
      await oa.getByText('Partie terminée ✓').waitFor({ timeout: 10000 });
      await answerRun(jsk);
      await oa.getByText(/1\/5/).first().waitFor({ timeout: 15000 });
      L.check(true, 'OA voit en direct la progression de JSK (1/5)');
      await L.shot(oa, 'oa-race-waiting');
      await jsk.ctx.setOffline(true);
      await jsk.getByText('Question 2 / 5').waitFor(); await answerRun(jsk);
      await jsk.getByText('Question 3 / 5').waitFor(); await answerRun(jsk);
      await L.shot(jsk, 'jsk-race-offline');
      L.check(await jsk.getByText('Hors connexion').first().isVisible(), 'JSK voit le bandeau « Hors connexion »');
      await L.sleep(3000);
      await jsk.ctx.setOffline(false);
      await jsk.getByText('Question 4 / 5').waitFor(); await answerRun(jsk);
      await jsk.getByText('Question 5 / 5').waitFor(); await answerRun(jsk);
      const a = await results(oa, 90000), b = await results(jsk, 90000);
      console.log('   OA :', a);
      L.check(a === b, 'résultats identiques après la coupure');
      L.check(/Sans réponse 0 0/.test(a), 'les réponses données hors connexion ont été enregistrées (aucune « sans réponse »)');
      await L.shot(jsk, 'jsk-race-results');
    }

    if (want('async')) {
      console.log('— Challenge différé');
      await L.go(oa, 'ensemble/nouveau/challenge');
      await oa.getByRole('button', { name: /Différé/ }).click();
      await oa.getByRole('group', { name: 'Nombre de questions' }).getByRole('button', { name: '5', exact: true }).click();
      await oa.getByRole('button', { name: /Envoyer l’invitation à JSK/ }).click();
      await oa.getByRole('button', { name: /Commencer ma partie/ }).click();
      for (let q = 1; q <= 5; q++) { await oa.getByText(`Question ${q} / 5`).waitFor({ timeout: 15000 }); await answerRun(oa); }
      await oa.getByText(/En attente de JSK/).waitFor({ timeout: 15000 });
      L.check(true, 'OA joue avant que JSK ait accepté, puis attend JSK (correction masquée)');
      await L.go(jsk, 'ensemble');
      await jsk.getByText(/OA vous invite/).first().waitFor({ timeout: 20000 });
      await jsk.locator('.invite').first().getByRole('button', { name: 'Accepter' }).click();
      await jsk.getByRole('button', { name: /Commencer ma partie/ }).click();
      for (let q = 1; q <= 5; q++) { await jsk.getByText(`Question ${q} / 5`).waitFor({ timeout: 15000 }); await answerRun(jsk); }
      const a = await results(jsk), b = await results(oa);
      L.check(a === b, 'challenge différé : résultats comparés sur les deux appareils');
      L.check(/Temps utilisé/.test(a), 'temps utilisé affiché');
    }

    if (want('collective')) {
      console.log('— Préparation collective (réponse commune + discussion)');
      await invite(oa, jsk, 'collective');
      await jsk.getByText('Salle d’attente').waitFor({ timeout: 15000 });
      await jsk.getByRole('group', { name: 'Nombre de questions' }).getByRole('button', { name: '5', exact: true }).click();
      await jsk.getByRole('button', { name: /Une réponse ensemble/ }).click();
      await oa.getByRole('button', { name: /Une réponse ensemble/, pressed: true }).waitFor({ timeout: 10000 });
      L.check(true, 'réglages choisis par JSK visibles chez OA');
      await oa.getByRole('button', { name: '✓ Je suis prêt' }).click();
      await jsk.getByRole('button', { name: '✓ Je suis prêt' }).click();
      await oa.getByText('Question 1 / 5').waitFor({ timeout: 20000 });
      await oa.locator('.choices .choice').nth(2).click();
      await jsk.getByText('Proposé par OA').waitFor({ timeout: 10000 });
      L.check(true, 'JSK voit la proposition de OA');
      await jsk.locator('.chat .quick .chip').first().click();
      await oa.locator('.chat .msg', { hasText: 'Je pense que c’est la A' }).waitFor({ timeout: 10000 });
      L.check(true, 'message de discussion reçu par OA');
      await L.shot(jsk, 'jsk-collective-proposal');
      await jsk.getByRole('button', { name: /Valider la réponse commune/ }).click();
      await oa.getByText(/Réponse :/).first().waitFor({ timeout: 10000 });
      L.check(true, 'correction et explication affichées après validation');
      await L.shot(oa, 'oa-collective-reveal');
      await oa.getByRole('button', { name: /Question suivante/ }).click();
      await jsk.getByText('Question 2 / 5').waitFor({ timeout: 10000 });
      await jsk.getByRole('button', { name: /Terminer la séance/ }).click();
      await oa.getByText('Séance terminée').waitFor({ timeout: 15000 });
      await jsk.getByText('Séance terminée').waitFor({ timeout: 15000 });
      L.check(true, 'séance collective terminée sur les deux appareils');
    }

    if (want('rapide')) {
      console.log('— Qui répond le plus vite ?');
      await invite(oa, jsk, 'rapide', async (p) => {
        await p.getByRole('group', { name: 'Nombre de questions' }).getByRole('button', { name: '5', exact: true }).click();
        await p.getByRole('group', { name: 'Temps par question' }).getByRole('button', { name: '10 s' }).click();
      });
      await oa.getByRole('button', { name: '✓ Je suis prêt' }).click();
      await jsk.getByRole('button', { name: '✓ Je suis prêt' }).click();
      for (let q = 1; q <= 5; q++) {
        await oa.getByText(`Question ${q} / 5`).waitFor({ timeout: 25000 });
        await jsk.getByText(`Question ${q} / 5`).waitFor({ timeout: 25000 });
        for (const p of [jsk, oa]) await p.locator('.choices .choice').nth(q % 4).click();
      }
      const a = await results(oa), b = await results(jsk);
      L.check(a === b, 'Qui répond le plus vite : résultats identiques');
    }

    if (want('daily')) {
      console.log('— Défi du jour');
      for (const p of [oa, jsk]) {
        await L.go(p, 'ensemble');
        await p.getByRole('button', { name: /Défi du jour/ }).click();
        await p.getByRole('button', { name: /Commencer ma partie/ }).click({ timeout: 20000 });
        for (let q = 1; q <= 12; q++) {
          await p.getByText(`Question ${q} / 12`).waitFor({ timeout: 15000 });
          if (q === 11) await L.shot(p, `${p.who}-daily-asso`);
          await answerRun(p);
        }
      }
      const a = await results(oa), b = await results(jsk);
      L.check(a === b, 'défi du jour : mêmes questions, résultats comparés');
      await L.shot(oa, 'oa-daily-results');
    }

    console.log('— Tableau des scores');
    await L.go(jsk, 'ensemble/tableau');
    await jsk.getByRole('heading', { name: 'Historique' }).waitFor();
    await L.sleep(3000);
    const hist = await jsk.locator('.list > li').count();
    console.log('   historique JSK :', hist, 'partie(s) ;', (await jsk.locator('.sb-head').innerText()).replace(/\s+/g, ' '));
    L.check(hist >= 1, 'historique et résultats conservés');
    await L.shot(jsk, 'jsk-scoreboard');
  } catch (e) {
    console.log('✘ ERREUR', e.message.split('\n')[0]);
    await L.shot(oa, 'err-oa').catch(() => 0); await L.shot(jsk, 'err-jsk').catch(() => 0);
    L.check(false, 'scénario interrompu');
  }
  const errs = [...oa.errors, ...jsk.errors];
  L.check(errs.length === 0, `aucune erreur console (${errs.length})`); errs.slice(0, 6).forEach((e) => console.log('   ', e.slice(0, 400)));
  await browser.close(); srv.close();
  console.log(L.failures() ? `ÉCHECS : ${L.failures()}` : 'TOUT VERT');
  process.exitCode = L.failures() ? 1 : 0;
})();
