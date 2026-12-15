# How this handbook is designed, and why

Before rebuilding the site we studied well-regarded learning sites to see what
helps people actually learn, especially on a phone. These notes record what we
took from each and how it shaped the handbook.

## What we looked at

| Site | What works | What doesn't (for us) |
|---|---|---|
| Google Machine Learning Crash Course | Each module opens with learning objectives, prerequisites and a time estimate per page. Short pages, a "check your understanding" question at the end of each page, interactive exercises, key terms. | Many separate pages and a sidebar; heavy on a phone. No saved progress. |
| Brilliant | Problem first: you try before you're told. One idea per step, starting with the simplest case. Feedback arrives while your reasoning is fresh. Skill checks at the end, and later checks mix in earlier material. | Paid, app-like and gamified; the short-step format hides the bigger picture. |
| Khan Academy | Mastery levels make progress visible. Practice, quizzes and unit tests each move you forward. | Built for classrooms and teachers; the levels and points are more machinery than a handbook needs. |
| fast.ai | "Whole game" first: see the working thing early, then go deeper. Code before theory; math when you have a reason for it. | Long video lessons; hard to skim or revisit. |
| Distill (and its study of interactive articles) | Interaction only where it carries the main idea. Ask readers to predict before revealing. Low-stakes quizzes with instant feedback. Overview first, details on demand. Warns that interaction can distract, break and be hard on phones. | Research-journal depth; long. |
| Seeing Theory | Each concept is one explorable picture, and each builds on the one before. | Too little text to stand alone; meant to sit beside a textbook. |
| Kaggle Learn | Short tutorial paired with a hands-on exercise; quick checks, hints and solutions. Practical over academic. | Needs an account and notebooks; little intuition building. |
| MDN Learn | Clear learning outcomes at the top; "try it out" prompts; gentle tone; leaves out detail rather than overwhelm. | Text-heavy for maths topics. |
| Dive into Deep Learning | Text, maths and runnable code live together. | Book-length chapters; code needs a local setup. |

Research on learning backs several of these patterns: retrieval practice
(answering questions, not rereading), spacing it out over time, and mixing in
earlier material all improve how much people keep.

## What we changed because of it

1. **Say what you'll get before you start.** Every chapter opens with what you'll
   be able to do, the earlier chapters it builds on (linked), and an honest time
   estimate split into reading, practice and quiz. (Crash Course, MDN)
2. **Check understanding while reading, not only at the end.** A one-question
   "Quick check" follows each main section, with an explanation either way.
   (Crash Course, Distill, retrieval practice)
3. **Predict before you see.** Worked examples reveal one step at a time, so you
   can work out the next step first. A "Show all steps" button is always there.
   (Brilliant, Distill)
4. **Interactive pictures only where they carry the idea.** Six chapters have one
   explorable figure each: fit a line, bend the sigmoid, watch a model overfit,
   compare distances, ask the neighbours, run K-means. They work by touch and
   never trap scrolling. (Seeing Theory, Distill)
5. **Practise in real code without installing anything.** Python runs in the
   browser with Run, Check (named tests), a solution and reset. (Kaggle Learn,
   Dive into Deep Learning, fast.ai)
6. **End with a review that mixes in earlier chapters.** The closing quiz uses
   the chapter's remaining questions plus two from earlier chapters, so older
   ideas come back. (Brilliant's unit checks, spacing research)
7. **Make progress visible, without points or streaks.** Each chapter tracks
   Read, Code and Quiz; the contents page shows them and takes you back to the
   section where you stopped. (Khan Academy, simplified)
8. **One calm reading column built for phones.** No sidebar or tabs, large type,
   44px touch targets, dark mode, reduced-motion support, and pages that load
   only what they need. (Lessons from all of the above on mobile reading)

## How the site is built

- `src/chapters.json` holds all twelve chapters: text with maths already
  rendered, quiz questions, and the Python exercises with tests.
- `src/build.js` turns it into static pages: `node src/build.js .` writes
  `index.html`, one page per chapter and `version.json` at the repo root.
- `src/style.css`, `src/chapter.js` and `src/fig-*.js` are inlined into each page.
- Only KaTeX's stylesheet and, when you first run code, Skulpt (Python in the
  browser) load from a CDN.
