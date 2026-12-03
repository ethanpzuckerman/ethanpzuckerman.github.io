# Reflection: where AI helped me, where it failed, and what I learned

Ethan Zuckerman · AI and Real Estate · NOLA Assessment Navigator, final submission (Dec. 2026)

**Live site (no sign-in):** https://ethanpzuckerman.github.io/nola-assessment-navigator/  
**Claude version (adds AI explanations):** https://claude.ai/artifact/PMnTiHc5EGih7pzGky6bWB

## What I built

The NOLA Assessment Navigator helps New Orleans property owners understand their assessment. An owner can ask
general questions about values, millage, exemptions and appeals (Layer 1); find their own property among 163,135
parcels and see its record, its tax and how that tax is calculated (Layer 2); and see market context from outside
data: how the property compares with similar parcels, its census neighborhood, and how Zillow's typical home value
in its ZIP code has moved since the roll's Jan. 1, 2023 valuation date (Layer 3). Every number is labeled as
recorded in the state's roll, calculated by the tool, or explained from an official source, and every answer cites
one of 42 sources. The tool refuses legal and tax advice and hands owners to the right office with a note they can
send.

I built it with an AI coding agent (Claude Code) over about seven weeks. I decided what it should do, supplied the
course data and the instructor's feedback, tested it, and made the judgment calls. The agent did most of the
research, wrote the code and ran the automated tests.

## Where AI helped

**Work I could not have done alone, at a scale no person would.** The agent read the state's raw tax-roll files,
worked out their undocumented format, and reproduced the course's 2026 file exactly on every parcel. Comparing the
2026 and 2027 rolls by parcel ID produced the project's most important finding: 98% of values didn't change, which
contradicted what I had been telling owners about a 2027 reappraisal. One automated test asks five questions about
every parcel in the city, about 822,000 answers, and checks each against the record. An independent AI tester ran
695 conversations and found 23 real defects, including answers that blamed a tax increase on millage when the owner
had actually lost a homestead exemption, a mistake that touched about 4,000 parcels.

**Checking its own facts when it was made to read the source.** The agent's first draft said 2027 was a
parish-wide reappraisal. When it went back and read all 44 pages of the Legislative Auditor's report, the answer was
there in plain words: values are as of Jan. 1, 2023 for tax years 2024 through 2027. The same habit settled the tax
example the grader flagged. The agent pulled the City's own millage table and rebuilt it: 121.20 mills citywide plus
the levee district, $2,813.33 before the levee and $3,056.10 with it, with homestead saving $903.60.

**Turning a request into a working feature quickly.** After the final draft I asked for a map, charts, a way to
compare houses, recommended similar homes, neighborhood tax differences and the official bill. Each one was working
and tested within hours. The agent also did the unglamorous parts I would have skipped: it validated the chart
colors for color-blind readers, built an index so the map loads only the nearby data, and ran Lighthouse and an
accessibility scanner (axe) until the site scored 100 on accessibility with zero violations.

**Finding things worth knowing.** Two findings came out of the data, not out of my questions. First, tax rates are
almost the same across the city (131.99 mills on the East Bank, 132.01 in Algiers), yet the median residential tax
runs from about $495 in one neighborhood to about $12,559 in another. The difference comes from values, homestead
and special districts, not rates. Second, when the agent checked the City's official bill for one property against
the roll, the amounts differed from the roll's computed tax ($5,021.42). The tool can't explain why, so it now says
the official bill is what the owner owes and sends questions to the Treasury.

## Where AI failed

**It stated wrong facts with complete confidence.** My first submission said 121.20 mills was the whole tax rate
(it is only the citywide part), applied homestead to the police and fire millages (which don't get it), taught that
the reappraisal cycle had "moved" to 2027, and cited a "393 valuation neighborhoods" figure that isn't in the report
it was credited to. These weren't marked as guesses. They came in the same confident voice as the correct facts,
with citations. The citations were the problem: the agent had read search-result summaries, not the pages. Then,
after being corrected, it over-corrected and called the 121.20 figure "wrong" when it was a subtotal. The grader
caught that too.

**Its tests passed while the product was wrong.** The agent wrote tests, ran them, and reported "all passing" while
the bot was telling owners their taxes rose "all from the millage change" when a homestead had been removed. Since
the final draft it happened again in smaller ways: the comparison table marked the *highest* market value as
"lowest", and the map showed "API KEY REQUIRED" across every tile because the free map service it chose had started
requiring a key. The tests passed in both cases. Both were caught only when the agent took a screenshot and actually
looked at the page. The lesson is the same as before: tests check what the tester thought to check.

**It built features I couldn't find.** This was the most frustrating failure after the final draft. The agent added
a full property dashboard, but it only appeared after you picked a property and sat below the long chat. When I
opened the site I told it, "I don't see anything new." Then I said the dashboard was incomplete. The agent measured
and found that about 14% of parcels (22,420) have no location in the data, so their map, ZIP trend and similar homes
were blank. It fixed both: it moved the dashboard under the search box, put the map and a tax chart next to the chat
the moment a property is picked, and gave unlocated parcels an approximate, clearly labeled location from the
nearest house on the same street or the center of their neighborhood. But none of that happened until I, as the
user, said something was wrong. The agent judged the work by whether the code ran, not by whether a person could
see it.

**It put the wrong thing first until I said what the site is for.** Even after the redesign, a looked-up property
opened on a map. I had to say that the assessment is the main purpose of the site. Now the dashboard opens with the
assessment itself: market value, × 10%, assessed value, minus homestead, taxable value, times the millage, and the
2026 tax, with the 2027 change and whether the appeal window is open. The agent could build anything I asked for,
but it didn't know what mattered most to an owner until I told it.

**It doesn't understand ordinary speech as well as it seems to.** The bot first answered "I don't know" to "I'm 67
and on a fixed income. Is there any break for seniors?" because the word "freeze" wasn't in the question. It often
knew the answer but didn't recognize the way a real person asked, and the simulated testers below found the same
pattern again.

**It added its own mistakes while fixing others.** The first accessibility audit found that the page downloaded
about 6.5 MB of data the moment it loaded, to fill one example card. The agent had built that card itself. Later,
while making the layout easier to navigate, it wrapped the mini map in a button, which broke keyboard and
screen-reader access. Its own scan caught that one, but only because the scan was part of the routine by then.

**Things it could not do at all.** It cannot reach the Assessor's website, which blocks automated readers, so the
homestead application steps still rest on a 2021 flyer and the answer tells owners to confirm. It cannot test with
real people. Its simulated owners found real bugs, but it cannot tell me whether a 70-year-old on a phone understands
an answer or trusts it. It also couldn't decide what an owner in New Orleans actually worries about, or when an
honest "I don't know" serves someone better than a longer answer. When my instructions were unclear, for example
when I asked to make the site look "similar to X", it asked what I meant. When I didn't answer, it assumed X.com and
said so, and it darkened X's blue so the text would stay readable. That was a reasonable guess, but it was still a
guess.

## What I learned from this course

**About property assessment.** Before this course I didn't know how a market value becomes a tax bill. Now I can
walk an owner through it: fair market value, times 10% for a home (15% for commercial buildings), equals the
assessed value; minus the $7,500 homestead exemption, equals the taxable value; times the millage, divided by 1,000,
equals the tax. Homestead does not reduce the police and fire millages. Values are reset only in reappraisal years,
and the 2024 values (as of Jan. 1, 2023) hold through 2027. In a reappraisal year each millage is rolled back so it
raises the same amount, but taxing bodies can vote to roll it forward, as the City Council did on Nov. 5, 2026
(4.039 mills). Neighborhoods pay very different amounts even though the rate is nearly the same. And the record I
can read is not always the bill an owner receives.

**About using AI in real estate.** AI is fast at the parts of real estate work that are reading, sorting and
arithmetic: parsing a 163,000-row roll, checking every parcel's tax to the cent, comparing two years, drawing a map.
It is weak at the parts that are judgment and trust: knowing which number matters to the person in front of you,
knowing when a source is out of date, and knowing when to stop and send someone to a human. The useful skill is not
prompting. It is knowing which of those two kinds of work a task is, and checking the first kind as hard as the
second.

**About the class itself.** Several features came straight from class: the instructor's comments in the Nov. 4 and
Nov. 9 sessions led to address suggestions while typing, a downloadable property summary, using the census and
Zillow data from the course folder, and plain-language cautions on every market answer. The grader's feedback on
Parts 1 and 2 (the tax example, the reappraisal claim, the sign-in problem, the missing test evidence) changed how I
work more than any tool did: since then, every fact in the instruction file records which source was actually read
and on what date.

What I'll take from the course beyond this project is the order of the work. The course had us write the
instruction file, with its rules, sources and data notes, before we wrote any code, and at first that felt like
paperwork. By the end it was the most important file in the project: every time the AI drifted, the fix was a
clearer rule, not a better prompt. The in-class feedback also taught me to look at the tool from the owner's side.
Small things like suggesting street names while someone types, or a plain caution next to a Zillow number, mattered
more to a real person than another feature. I expect to use AI in real estate work, and I'll start the same way:
write down what it must never do, then let it work.

**Lessons I'll keep.**
1. **A citation is not verification.** Did someone open the page and read the sentence?
2. **Data beats sources, and sources beat memory.** Where the roll and a source disagreed, the roll was right.
3. **Label what is recorded, calculated and explained.** Errors are easier to see that way.
4. **Let the AI write, but don't let it grade itself.** The best testing came from an independent tester, the
   grader, screenshots, and me using the site.
5. **Tell it what it may not do.** No advice, say "I don't know", never judge whether one home is over-assessed,
   never invent tester results. Those rules mattered more than any prompt.
6. **Look at it.** A feature that passes its tests but can't be found or read isn't finished.

## What changed since my final draft

My final draft (Nov. 15) had Layers 1 and 2 working and an early Layer 3. Since then:

- **The assessment comes first.** Looking up a property now opens on the assessment calculation, step by step,
  with the 2027 change and the current appeal status.
- **A property dashboard (Layer 3).** It has:
  - a map of the parcel and its neighbors
  - the tax history (2026 vs. 2027, with the Nov. 5 roll-forward shown as a range)
  - "where your 2026 tax goes", split by levy; shown only when the parts add up to the recorded tax within $1,
    which is 92% of parcels
  - the property vs. its neighborhood vs. the city
  - Zillow's monthly ZIP trend since 2020
  - recommended similar homes and a side-by-side comparison of up to four properties
  - a link to the City's official bill
- **Every parcel gets a full dashboard,** including the 14% the data doesn't place, at a labeled approximate
  location.
- **Four new answers:** "Do taxes differ by neighborhood?", "Where can I see my official bill?", "Why is my bill so
  high (or why did it jump)?" and "Can I get homestead on a rental?" (37 entries, 42 sources).
- **A professional, easier-to-use site.** I asked for it to look like a real website. The agent researched design
  systems (U.S. Web Design System, GOV.UK), Zillow and Redfin, and Webby-winning government sites, and documented
  every pattern it borrowed. Later I asked for X.com's visual style. The dashboard sits under the search box, with
  a section bar and a menu that follow the page.
- **Measured quality.** Lighthouse scores 100 on accessibility, best practices and SEO; the axe scan finds zero
  accessibility problems in light and dark mode; and the page loads about 211 KB instead of 6.5 MB.
- **Testing.** The 32 end-to-end checks, 22 dashboard checks and the simulated-tester checks all pass on the
  public site.

At the Nov. 16 demo, the main feedback was that the site should be easier to navigate. I took that seriously. The
property dashboard now sits right under the search box instead of below the chat, the menu follows the order of the
page, a bar lets you jump to any part of a property's dashboard, and a button takes you back to the top. I also made
a looked-up property open on its assessment, so the thing an owner came for is the first thing they see.

I didn't get real owners in front of the site, so I ran five simulated testers instead: scripted owner
profiles (two homeowners, a landlord, an owner over 65 and a housing counselor) who followed my tester page on the live
site in their own words. All five found their property and got a proper hand-off note, but they found eight real
problems, every one about everyday wording. "Why is my property tax so high this year" got "I don't know", and "my
client's bill more than doubled" got "I don't know about client". I fixed all eight. Testing with real owners is still
the next step.

**What I planned but did not finish.** The final 2027 millage rates still aren't published, so the 2027 bill is
shown as a range. I didn't build a server so the public site could use the AI explanation; only the claude.ai copy
can. The Assessor's pages still need to be checked by a person.

## If I did it again

I would have the agent read primary sources from the first day, keep the verification log from the start, and put
real people in front of the site in week one instead of the last week. I would look at the site myself after every
change instead of trusting a passing test. And I would call the Assessor's Office early. The questions my tool
still can't answer, like how homestead applies to the rented half of a double, are ones a ten-minute phone call
would settle.
