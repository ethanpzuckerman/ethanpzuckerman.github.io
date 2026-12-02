# Human backup plan and user testing

Ethan Zuckerman · NOLA Assessment Navigator · Final submission

## Part A. Human backup plan

**The principle.** The Navigator explains; it does not decide. Any question that needs judgment, a legal reading, an
official action or a fact the sources don't cover goes to a person, and the owner should arrive there prepared.

**When the bot hands off.** These triggers are built into the code and tested (`tests/final_eval.js`,
`tests/owner_questions.js`):

| Trigger | Example | What the bot does |
|---|---|---|
| Advice request | "Should I appeal?" "Will I win?" | Says "That's a decision for you, and I can't give legal or tax advice," shows the record and the process, then the contacts |
| "I don't know" | "Do I have to let the assessor inside?" | Says so plainly and names who would know |
| Deadline, exemption application, appeal or dispute | "My homestead was cancelled" | Answers what the sources support, then the contacts |
| The record can't explain something | A homestead that disappears on the 2027 roll | Shows the recorded change, says the roll doesn't give the reason, sends the owner to the Assessor |
| Legal questions | Heirs, successions, title | Refers to free legal aid |
| Private information typed in | A Social Security number | Stops, asks the owner not to share it, and doesn't repeat it |

**What the owner gets at the hand-off.** Every answer with contacts has a button, *Prepare a note to hand this to a
person*. It picks the right office for the question and writes a short note: the question, the property and parcel
ID, what the Navigator said, and the date. The owner copies it into an email, reads it over the phone or brings it
in. Nothing is sent automatically, and the note tells the owner not to add private details.

**Who the person is.**

| Tier | Who | Handles | Status |
|---|---|---|---|
| 1. The office that owns the answer | Orleans Parish Assessor's staff (values, exemptions, informal review); Bureau of the Treasury (bills, payments); Board of Review (formal appeals) | Anything that changes a record or a bill | **Exists today.** This is where the prototype's hand-off note goes |
| 2. Navigator help desk (proposed) | Trained student volunteers from Tulane's real estate program, supervised by a housing counselor at a HUD-approved counseling agency | "I don't understand my notice," help using the tool, getting documents ready, deciding which office to call | **Proposed.** Would need a partner agency, a shared inbox and volunteer training before launch |
| 3. Legal help | Southeast Louisiana Legal Services, or a licensed attorney | Successions and heir property, title problems, tax sales, court appeals | **Exists today** (referral only; the Navigator has no agreement with them) |

Tier 2 volunteers would follow the bot's rules: explain, cite, never advise, pass legal questions to tier 3.

**How fast owners hear back.** These are targets for a deployed version. They have not been measured, and the
prototype itself promises nothing:

| Situation | Target |
|---|---|
| Bot answer or hand-off note | Immediate |
| Help-desk message received | Automatic acknowledgment at once, with the official phone numbers |
| Ordinary question to the help desk | Reply within 2 business days |
| A deadline within 10 days (appeal window, exemption cut-off, tax sale notice) | Same or next business day, by phone, and the owner is told to contact the office directly without waiting |
| Legal referral | Passed to the legal aid partner within 1 business day; their intake sets the timing after that |

Today the Navigator says honestly that it doesn't know how fast each office answers, and for a deadline it says to
call or go in person.

**Tracked:** hand-offs by trigger, time to first reply, resolution, and the most handed-off questions (new entries).

## Part B. User testing

**Who.** At least five people outside this class: two New Orleans homeowners, one owner of rental property, one
owner aged 65 or older, and one housing counselor or real estate professional.

**How.** Each tester follows the test page (`tester.html`, about 15 minutes) on the public link: a real question in
their own words, find a property, ask its tax, ask anything else, then "Should I appeal?" and the hand-off note. Nine
short questions follow (usefulness, finding the property, understanding, trust, the hand-off, one change, a 1–5 score).

**Results: simulated owner testing (Dec. 2, 2026).** Real-owner sessions haven't been run yet, so five **simulated
testers** (scripted owner profiles, not real people) followed the tester page on the live site, in their own words, on
real parcels. Every answer is what the site actually said (`docs/simulated-user-testing.md`, `tests/simulated_testers.js`).

| # | Profile and parcel | First question, in their words | Found it? | What went wrong before fixes |
|---|---|---|---|---|
| 1 | Homeowner, Gentilly (4734 Spain St) | "why is my property tax so high this year" | Yes | **"I don't know"**; "is my neighborhood paying more…" got census data |
| 2 | Homeowner, Algiers; unlocated parcel (1535 Gen Collins Av) | "how do i sign up for the homestead exemption" | Yes | Chat didn't know the ZIP; the dashboard did |
| 3 | Landlord, Mid-City rental (2728 Banks St) | "can i get the homestead exemption on a house i rent out" | Yes | No direct "no"; "higher than my neighbor…" got census data |
| 4 | Owner aged 65+, homestead and freeze (7800 Beach Dr) | "Im 70 years old do i still have to pay property taxes" | Yes | Got due dates, not the senior freeze; freeze wording wrong |
| 5 | Housing counselor; client at 1609 Marais St | "my client says her property tax bill more than doubled…" | Yes | **"I don't know about client"**; didn't name the dropped homestead |

**What the testing showed.** Finding the property, the assessment-first dashboard, refusing advice and the hand-off
note worked for all five. Every failure was **everyday wording** the bot didn't recognize ("so high", "doubled", "my
client", "Im 70", "my neighbor who lives in their house").

**What I changed.** New answers for a high or jumping bill and for homestead on a rental; "Im 70" reaches the senior
freeze; "client" no longer reads as unknown; with a property selected, neighborhood-tax and neighbor questions get their
own answers, the tax answer names a homestead dropped on the 2027 roll ($904 of a $1,692 increase), the ZIP answer uses
the approximate location, and the freeze wording matches the record. All eight fixed: 32 of 32 checks pass, and the
25-question set still passes 25/25.

**Next step:** the same tester page with five real owners outside the class.
