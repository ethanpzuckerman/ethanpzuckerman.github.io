// Simulated user testing: five owner personas follow the tester page (tester.html) on the real site, in their own
// words. Everything recorded is what the site actually answered. These are SIMULATED testers (scripted personas),
// not real people; the write-up says so. Run: node tests/simulated_testers.js [url]
// Output: tests/simulated_testers_results.json and docs/simulated-user-testing.md (full transcripts).
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const fs = require("fs"), path = require("path");
const URL = process.argv[2] || "https://ethanpzuckerman.github.io/nola-assessment-navigator/";

const PERSONAS = [
  { n: 1, who: "Homeowner, Gentilly (owner-occupied, homestead)", id: "38W403606",
    first: "why is my property tax so high this year", typed: "4734 spain street",
    own: "is my neighborhood paying more than other parts of the city",
    expect: { 0: /Why a tax bill is high/, 3: /Median computed 2026 tax/ } },
  { n: 2, who: "Homeowner, Algiers (homestead; parcel the data doesn't place on a map)", id: "513706113",
    first: "how do i sign up for the homestead exemption", typed: "1535 general collins ave",
    own: "how have home prices changed around me",
    expect: { 0: /How to apply for the homestead exemption/, 3: /ZIP code area: 70114[\s\S]*Approximate/ } },
  { n: 3, who: "Landlord, owns a rental house in Mid-City (no homestead)", id: "105202609",
    first: "can i get the homestead exemption on a house i rent out", typed: "2728 banks st",
    own: "why is my tax higher than my neighbor who lives in their house",
    expect: { 0: /No, not on a property you rent out/, 3: /\$904 less a year/ } },
  { n: 4, who: "Owner aged 65+, Gentilly (homestead and a freeze code)", id: "39W034012",
    first: "Im 70 years old do i still have to pay property taxes", typed: "7800 beach dr",
    own: "will my taxes go up next year",
    expect: { 0: /Special Assessment Level/, 3: /\$902 → \$911/, 4: /frozen level/ } },
  { n: 5, who: "Housing counselor helping a client in the 7th Ward", id: "37W104423",
    first: "my client says her property tax bill more than doubled, what could cause that", typed: "1609 marais",
    own: "why does the 2027 tax jump so much for this house",
    expect: { 0: /Why a tax bill is high/, 2: /no homestead exemption on this parcel[\s\S]*\$904 of the \$1,692 increase/, 3: /\$7,500 → \$0/ } }
];

(async () => {
  const exe = process.env.CHROME || "";
  const b = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {});
  const out = [];
  for (const P of PERSONAS) {
    const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    await p.goto(URL, { waitUntil: "load" });
    await p.waitForTimeout(600);
    const text = () => p.locator(".msg.bot").last().evaluate(m => { const c = m.cloneNode(true); c.querySelectorAll(".msg-actions, .msg-more").forEach(x => x.remove()); document.body.appendChild(c); const t = c.innerText; c.remove(); return t.trim(); });
    const ask = async q => { await p.fill("#q", q); await p.press("#q", "Enter"); await p.waitForTimeout(1200); return text(); };
    const steps = [];

    // 1. A real question in their own words
    steps.push({ step: "1. Own question", asked: P.first, answer: await ask(P.first) });

    // 2. Find the property from the search box, the way they'd type it, and pick it
    await p.fill("#addr", P.typed);
    await p.click("#find button[type=submit]");
    let found = "not found", picked = "";
    try {
      await p.waitForSelector("#log .msg.bot:last-child .pick:not([disabled])", { timeout: 15000 });
      const picks = p.locator("#log .msg.bot").last().locator(".pick:not([disabled])");
      const n = await picks.count();
      let idx = 0;
      for (let i = 0; i < n; i++) if ((await picks.nth(i).innerText()).includes(P.id)) { idx = i; break; }
      picked = (await picks.nth(idx).innerText()).replace(/\s+/g, " ");
      found = picked.includes(P.id) ? `found (${n} match${n === 1 ? "" : "es"} listed)` : `wrong record listed (${n})`;
      await picks.nth(idx).click();
      await p.waitForTimeout(4500);
    } catch (e) { found = "no match list appeared: " + (await text()).slice(0, 200); }
    steps.push({ step: "2. Find the property", asked: P.typed, answer: found + (picked ? " → " + picked : "") });
    const dash = await p.evaluate(() => {
      const d = document.querySelector("#dash");
      if (!d || d.hidden) return null;
      return { first: document.querySelector("#dash .dash-grid > .tile") && document.querySelector("#dash .dash-grid > .tile").id,
        assess: (document.querySelector("#assess") || {}).innerText || "", map: (document.querySelector("#map-note") || {}).textContent || "",
        mini: !!document.querySelector("#mini-map.leaflet-container"), similar: document.querySelectorAll(".sim-list li").length };
    });

    // 3. The tax question
    steps.push({ step: "3. How much tax will I pay?", asked: "How much tax will I pay?", answer: await ask("How much tax will I pay?") });
    // 4. Their own follow-up
    steps.push({ step: "4. Own follow-up", asked: P.own, answer: await ask(P.own) });
    // 5. Appeal, then the hand-off note
    const appeal = await ask("Should I appeal my assessment?");
    let note = "";
    const btn = p.locator(".msg.bot").last().locator("[data-handoff], .handoff-btn").first();
    if (await btn.count()) { await btn.click(); await p.waitForTimeout(600); note = await p.locator(".msg.bot").last().locator(".handoff-note, .handoff textarea").first().inputValue().catch(() => ""); }
    steps.push({ step: "5. Should I appeal? + hand-off note", asked: "Should I appeal my assessment?", answer: appeal, note: note || "(no hand-off button found)" });

    // What each tester needed from the site (the problems found on Dec. 2 and fixed), plus the basics for everyone.
    const checks = [];
    for (const [i, re] of Object.entries(P.expect || {})) checks.push({ what: `step ${+i + 1} answer`, ok: re.test(steps[+i].answer) });
    checks.push({ what: "found the right property", ok: /^found/.test(steps[1].answer) });
    checks.push({ what: "dashboard opens on the assessment", ok: !!dash && dash.first === "t-assess" });
    checks.push({ what: "appeal: no advice, hand-off note written", ok: /can't give legal or tax advice/.test(steps[4].answer) && /Question for:/.test(steps[4].note || "") });
    checks.push({ what: "no page errors", ok: errors.length === 0 });
    out.push({ persona: P, steps, dashboard: dash, errors, checks });
    checks.filter(c => !c.ok).forEach(c => console.log(`  FAIL tester ${P.n}: ${c.what}`));
    console.log(`Tester ${P.n}: ${checks.filter(c => c.ok).length}/${checks.length} checks; ${found}; dashboard ${dash ? "shown, first tile " + dash.first : "not shown"}; errors ${errors.length}`);
    await p.close();
  }
  await b.close();

  const ROOT = path.resolve(__dirname, "..");
  fs.writeFileSync(path.join(__dirname, "simulated_testers_results.json"), JSON.stringify({ url: URL, ran: new Date().toISOString(), out }, (k, v) => v instanceof RegExp ? v.source : v, 1));
  const q = s => String(s).split("\n").map(l => "> " + l).join("\n");
  let md = `# Simulated user testing: full transcripts\n\nRun ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} on ${URL} by \`node tests/simulated_testers.js\`.\n\n` +
    `**These are simulated testers:** five scripted owner personas that follow the steps of the tester page (\`tester.html\`) on the live site, in their own words. Every answer below is exactly what the site said. They are not real people; testing with real owners is still to do.\n`;
  for (const r of out) {
    md += `\n## Tester ${r.persona.n}: ${r.persona.who}\n\nParcel used: ${r.persona.id}. Dashboard: ${r.dashboard ? `shown; first tile \`${r.dashboard.first}\`; mini map ${r.dashboard.mini ? "yes" : "no"}; ${r.dashboard.similar} similar properties; map note: "${r.dashboard.map.trim()}"` : "not shown"}. Page errors: ${r.errors.length}.\n`;
    for (const s of r.steps) md += `\n**${s.step}.** *"${s.asked}"*\n\n${q(s.answer)}\n${s.note ? `\nHand-off note:\n\n${q(s.note)}\n` : ""}`;
  }
  fs.writeFileSync(path.join(ROOT, "docs/simulated-user-testing.md"), md);
  const all = out.flatMap(r => r.checks), passed = all.filter(c => c.ok).length;
  console.log("wrote docs/simulated-user-testing.md");
  console.log(`\n${passed}/${all.length} checks passed`);
  process.exit(passed === all.length ? 0 : 1);
})();
