# AI notes

A running list of what the AI did and what the student did or decided.

## 2026-12-19

- **Student:** Chose the topic and the first form of the question: "Does
  Jakarta's public transportation have higher passengers during the rainy
  season?"
- **Student:** Supplied the data file
  `jumlah-penumpang-angkutan-umum-yang-terlayani-per-hari-komponen-data.xlsx`.
- **AI (Claude Code):** Set up the git repo and pushed the starter bundle to a
  private GitHub repo.
- **AI (Claude Code):** Read only the structure of the data file: column
  names, the date range, the list of transport modes and the row counts. Did
  not look at passenger numbers by season, so the student's guess stays
  honest.
- **Student:** Decided that "rainy season" means calendar months, not measured
  rainfall.
- **Student:** Decided to study two modes, TransJakarta and MRT, and proposed
  to use joint probability, P(A and E).
- **Student:** Made a guess before looking at the passenger numbers: about
  70% sure that the passenger count is higher in the rainy season.
- **Student:** Said the data came from Satu Data Jakarta.
- **AI (Claude Code):** Suggested how to turn the daily counts into events so
  that P(A and E) and P(A | E) apply. Offered options for the "busy day"
  event and for the locked test set.
- **Student:** Decided that the rainy season is November to April, and the
  dry season is May to October.
- **Student:** Decided the locked test set: the last 12 months, November 2025
  to October 2026.
- **Student:** Proposed a sharper question: "Do Jakarta commuters use MRT and
  TransJakarta more during the rainy season?"
- **AI (Claude Code):** Said the commuter question helps the story, because it
  points to working days only. Warned that the data counts passengers and
  cannot tell who is a commuter, so "working day" stands in for "commuter".
- **Student:** Decided the final question: working days only (Monday to
  Friday), "On working days, are MRT and TransJakarta busier in the rainy
  season?"
- **Student:** Decided to keep public holidays in the data. The page must say
  that Lebaran falls in the rainy season and can pull it down.
- **Student:** Decided the "busy day" event: a working day with more
  passengers than the median working day of the same November-to-October
  period, for that mode.
- **AI (Claude Code):** Offered three options for the probability model.
- **Student:** Decided the model: two Bernoulli chances per mode. Each working
  day is busy with chance θ-rainy in the rainy season and θ-dry in the dry
  season. Four parameters in total (two for TransJakarta, two for MRT). The
  comparison story has one chance per mode ("season does not matter").
- **AI (Claude Code):** Wrote `tools/prep_data.py`. It reads the data file
  with the Python standard library and keeps working days (Monday to Friday)
  for TransJakarta and MRT. It writes only the training rows (January 2024 to
  October 2025, 480 working days) to `app/jakarta-workdays-train.json`. The
  locked test set is opened only with `--open-test`, which the AI did not run.
- **AI (Claude Code):** Deleted the example data `app/flips.json`.
- **AI (Claude Code):** Wrote `app/busyStats.ts`: the busy-day rule, the two
  stories, P(A and E), P(A | E), the score on the test set, and the average
  gap for calibration. No smoothing: if a parameter is 0 or 1, the page shows
  an error.
- **AI (Claude Code):** Replaced the example page in `app/App.tsx` with the
  project page: question, guess, data, model, training chart and table,
  locked test set box (empty until the student opens it), honest limits, and
  an empty box for the student's own meaning.
- **AI (Claude Code):** Had a second AI agent check the page. It confirmed the
  training numbers with its own script. Fixed its small findings in
  `app/App.tsx`: a neutral sentence in place of "The locked test set decides",
  a growth warning in the test box, the legend order, a hidden keyboard stop
  in the chart, and an error message for a wrong test file.
- **AI (Claude Code):** Reported a weakness to the student: in training, the
  dry season has many more busy days (θ-dry about 0.77, θ-rainy about 0.16),
  but passenger growth inside each period can explain a large part of this.
  The locked test set has the same weakness. The student decides what to do.
- **Student:** Judged that the rainy-season project is not a good enough
  final project, and decided to start again with a new question. Proposed two
  new questions: (1) on a given day, the chance that MRT has more passengers
  than TransJakarta; (2) on a future day, the chance that MRT + TransJakarta
  passengers grow.
- **AI (Claude Code):** Gave one comment on each of the student's questions
  and suggested three more. The locked test set (November 2025 to October
  2026) is still closed.
- **Student:** Chose the new question, in their own words: on a future
  Friday, how popular is MRT, because the student uses MRT every Friday to
  hang out with office friends and wants to know how much more popular it
  becomes for that. Based on question 5 (a Normal model with a forecast).
- **Student:** Decided the form of the question: the "Friday extra", how many
  percent more passengers MRT carries on a Friday than on the
  Monday-to-Thursday average of the same week. The extra stands in for
  hangout trips.
- **Student:** Decided to keep the locked test set: November 2025 to October
  2026.
- **Student:** Decided to keep all Fridays, public holidays included. The
  page must say that the model is wrong on holiday weeks.
- **Student:** Decided the model: two stories compared. Steady story: the
  Friday extra follows a Normal distribution with a fixed mean and spread.
  Growth story: the mean moves along a straight line over time. The score on
  the locked test set compares them.
- **Student:** Decided that the reader sets the threshold X with a slider on
  the page. The calibration check uses one fixed X: 0%.
- **Student:** Made a guess before looking at any Friday numbers: about 70%
  sure that the Friday extra grows, so that the growth story gets the higher
  score on the locked test set.
- **AI (Claude Code):** Rewrote `tools/prep_data.py` for the Friday question.
  It keeps MRT only, in full Monday-to-Friday weeks. It writes only the
  training weeks (Fridays 5 January 2024 to 31 October 2025, 96 weeks) to
  `app/mrt-fridays-train.json`. The locked test set is opened only with
  `--open-test`, which the AI did not run.
- **AI (Claude Code):** Deleted the files of the rainy-season project:
  `app/jakarta-workdays-train.json` and `app/busyStats.ts`.
- **AI (Claude Code):** Wrote `app/fridayStats.ts`: the Friday extra, the
  steady story and the growth story (fitted on training weeks only), the
  Normal chance above a threshold, the score, D, and the average gap for
  calibration at X = 0%.
- **AI (Claude Code):** Replaced `app/App.tsx` with the Friday page: question,
  why the student cares, guess, data, model, training chart and table, a
  slider for the threshold X, the locked test set box (empty until the
  student opens it), honest limits, and an empty box for the student's own
  meaning. The page gives no verdict.
- **AI (Claude Code):** Updated `SOURCES.md` for the new data file.
- **AI (Claude Code):** Had a second AI agent check the Friday page. It
  confirmed the training numbers with its own script and found no blocking
  code defect. It found that 17 of the 96 training weeks (extras beyond ±25%,
  mostly holiday weeks) hold 88% of the spread and decide the sign of the
  growth slope. Reported this to the student with three options. The student
  decides.
- **Student:** Decided to keep the model as it is, with all weeks, after
  seeing that holiday weeks control the spread and the slope. The page must
  state this weakness with the training numbers.
- **AI (Claude Code):** Applied review fixes without changing the model or the
  training file (same sha256). "Honest limits" now shows, computed from the
  training weeks: 17 of 96 weeks beyond ±25% hold 88% of the squared spread;
  the steady story is underconfident at X = 0 (54% forecast, 74% observed);
  b is −1.88 percentage points per year with all weeks and +0.25 without the
  17 weeks. Also: the score uses log10 of the density directly, the chart
  label fits on a phone, the two mean lines differ in width and pattern, an
  empty training file shows an error, and `tools/prep_data.py` refuses counts
  that are not whole numbers or are below 1,000.
- **AI (Claude Code):** Had the second AI agent verify the fixes. It confirmed
  the numbers and judged the page ready for the locked test set. Fixed its
  last small findings in `app/App.tsx`: the legend no longer covers the date
  labels on a phone, the legend icons show the line styles, and four
  sentences in "Honest limits" are more exact.
- **AI (Claude Code):** Read the text of the student's lecture slides
  "6. Probabilistic Models" and told the student which lessons the project
  uses. Suggested one addition: a histogram of real weeks against simulated
  weeks from the model. The student decides.
- **AI (Claude Code):** Read the text of the student's lecture slides
  "8. MLE" and told the student which lessons the project uses. Suggested
  two additions: name the parameters as maximum likelihood estimates, and
  show the score curve for the slope b. The student decides.
- **Student:** Decided to add only the two lessons from the MLE lecture: the
  "maximum likelihood estimate" sentence, and the score curve for the slope b
  with a slider. Decided against the real-against-simulated histogram.
- **AI (Claude Code):** Added the two MLE lessons the student chose. In "The model": short sentences on
  likelihood, independent weeks that multiply, log₁₀ that turns the product into the score, and μ, σ, a, b
  as maximum likelihood estimates. In "Training results": a new section "The score for each value of b",
  with a chart of the training score over b (a and σ at their best for each b), a slider for b, and the
  gradient ∂score/∂b. Training weeks only; the locked test set stays closed.
- **Student:** Judged the page too complicated and the explanation hard to
  understand. Asked for a simpler project that keeps the main idea of the
  maximum likelihood estimate.
- **AI (Claude Code):** Offered three options: (A) one yes-or-no question with
  one parameter, (B) the Normal model without the growth story, (C) the same
  page with simpler text. Recommended A.
- **Student:** Chose option B: one Normal story with μ and σ, no growth story.
- **Student:** Decided what the locked test set checks: calibration. The
  model's chance that Friday beats Monday to Thursday against how often it
  happened in the locked year, with the average gap.
- **Student:** Made a new guess for the locked year, after seeing the training
  weeks: Friday beats Monday to Thursday in about 55% of the weeks. The
  earlier guess (70% sure of growth) belonged to the growth story, which is
  no longer in the project.
- **AI (Claude Code):** Made the page simpler for option B. Removed the growth story (a, b, the slope
  curve and slider), the threshold slider and the forecast table. Kept one Normal story (μ, σ), five plain
  steps on how the maximum likelihood estimate is found, a score curve over μ with one slider, and short
  plain sentences. Deleted the dead code in `fridayStats.ts`.
- **AI (Claude Code):** Rebuilt the locked test box for calibration only: the model's chance from the
  training parameters, the share of test weeks where Friday beat Monday to Thursday, the average gap, and
  the student's 55% guess. The test set stays closed; no test numbers were looked at.
- **Student:** Said the Normal and MLE page is still too hard to understand.
  Decided to start again, with MRT data and conditional probability (lecture
  2). Proposed a question: given the number of passengers in a week, what is
  the chance that Friday has more passengers than the weekday average?
- **AI (Claude Code):** Read the text of the lecture slides "2. Conditional
  Probability". Sharpened the student's question into events E and F, and
  suggested two more questions.
- **Student:** Chose the payday question: is Friday busier in payday week?
  Decided that payday week is the week of the 25th of each month.
- **Student:** Decided the payday rule for weekends: payday week is the
  Monday-to-Sunday week that contains the 25th, so if the 25th is a Saturday
  or Sunday, the Friday just before it counts.
- **Student:** Made a guess before any payday count: about 70% sure that
  Friday beats the Monday-to-Thursday average more often in payday week than
  in other weeks.
- **AI (Claude Code):** Rebuilt the page for the payday question, with counting and conditional probability
  only. New `app/paydayStats.ts`: event E (Friday has more passengers than the Monday-to-Thursday average),
  event F (the Monday-to-Sunday week that holds the 25th), the counts, P(E), P(E | F), P(E | not F), and a
  rough 95% range (chance ± 1 ÷ √count, a rule of thumb to confirm against the course slide). Deleted
  `app/fridayStats.ts` and the Normal, score and slider parts. The page has one table, one bar chart, and a
  locked test box that repeats the same counts when the student opens it. No verdict on the page.
- **AI (Claude Code):** Checked on training weeks only: 96 weeks, 22 payday weeks (one in each month from
  January 2024 to October 2025), 74 other weeks. The locked test set is still closed.
- **Student:** Asked for one interactive element: a grid of dots, one for each
  training week, with a "Show payday weeks only" switch that changes the
  counts and the formula.
- **AI (Claude Code):** Had a second AI agent check the payday page. It
  confirmed the counts (71 of 96; 11 of 22 payday weeks; 60 of 74 other
  weeks) and found a type error, some unclear text, and that the sentence
  "So the difference can be luck" said too much. Sent the fixes and the dot
  grid to be built together.
- **AI (Claude Code):** Built the dot grid the student chose: one dot for each
  training week (filled when Friday wins) and a "Show payday weeks only"
  switch that changes 71 ÷ 96 into 11 ÷ 22. Applied the review fixes: the
  type error, plainer range text without the "luck" sentence, the signs
  explained before the first formula, a new example week (26 January 2024),
  the exact count of 12 payday weeks in the locked year (from the calendar
  only), and a stricter date check. The test set stays closed.
- **AI (Claude Code):** Had the second AI agent verify the dot grid and the
  fixes. It matched every dot against its own count and judged the page ready
  for the locked test set. Fixed its last findings in `app/App.tsx`: a wrong
  sentence about the last week of the month, the meaning of P(E) before the
  first formula, a note on how to read the dots, a table that was too wide
  on a phone, and a few unclear words.
- **Student:** Said the page feels like an interactive PDF, not a product.
  Asked for a product look with continuous scrolling and more visual widgets,
  and gave four screenshots of an example app as the style reference (cards,
  section labels, inputs, big result numbers, step-by-step formula cards).
- **Student:** Asked to use all available data (January 2024 to October
  2026). Decided to keep the course method: the 96 training weeks stay, and
  the 52 locked weeks open once, as the test, after the redesign is done. The
  page then shows three results: training, locked year, and all 148 weeks
  together.
- **AI (Claude Code):** Rebuilt the page as one product, the "Payday Friday
  Checker", in the style of the student's example app: a hero card, small
  section labels, cards, a date picker for any Friday, a guess box for the
  reader, a three-way switch (all / payday / other weeks) that changes the
  dots, the big result number, the formula and the chart together, and a
  range bar for each group. Same events, same counts (71 ÷ 96, 11 ÷ 22,
  60 ÷ 74). New files `app/PaydayWidgets.tsx` and `app/payday.css`. The test
  set stays closed.
- **AI (Claude Code):** Following the student's new decision, the answer card
  is ready to show three sets once the test set is opened: training, the
  locked year, and all weeks together. It was tested only with the training
  weeks as a stand-in, never with test data.
- **AI (Claude Code):** Applied review fixes: clearer marks and spacing (active
  range row, dot grid width, range labels, table header and caption on phones,
  scroll padding), an out-of-range date no longer changes the group, a clearer
  guess message, two plain sentences (on P(E | F) and on the 95% range), and
  stricter checks on the test file. After the test set is opened, the date
  picker will show a locked-year week's numbers. Tested only with simulated
  stand-in weeks; the test set stays closed.
- **Student:** Said they are satisfied with the page and confirmed the next
  step: open the locked test set, then write their own thoughts.
- **AI (Claude Code):** Opened the locked test set once, on 2026-12-19, with
  `python3 tools/prep_data.py --open-test`. The events E and F, the payday
  rule and the range rule were fixed in the code before this. Nothing was
  changed after the test numbers were seen.
- **AI (Claude Code):** Changed only labels and text after the test set was
  opened: every training-only number now says "training", the "How sure" rows
  always name their set, the answer label shows the opening date, a picked
  locked-year week says the dots show training weeks only, and a "scroll
  sideways" note shows under the table below 360 px. No numbers or logic changed.
- **Student:** Wrote the "What this means" text in their own words, after the
  locked test set was opened.
- **AI (Claude Code):** Put the student's text on the page without changes to
  its words, and gave a rating with optional suggestions.
- **Student:** Gave the exact Satu Data Jakarta page link for the dataset.
- **AI (Claude Code):** Put the link in `SOURCES.md` and in the "Data:" line
  of the page. Tried to read the license from the dataset page, but the page
  did not load its content without a browser. The license is still open.
- **Student:** Asked for the three optional changes to the "What this means"
  text, and gave the possible reason: a different number of public holidays.
- **AI (Claude Code):** Edited the student's text: used the page's words
  ("locked year", "other weeks"), split the long sentences, and added the
  student's holiday idea as a possible reason that is not checked yet.
- **Student:** Took a screenshot of the page for the thumbnail.
- **AI (Claude Code):** Cropped a copy of the screenshot to 16:9
  (2400 × 1350) and saved it as `thumbnail/thumbnail.png`.
- **Student:** Asked a second AI tool (Codex) for an independent review of
  the project, and asked Claude Code how valid the feedback is.
- **AI (Claude Code):** Rated each point of the review. Confirmed the license
  point by reading the Jakarta government page: it says the datasets on
  satudata.jakarta.go.id can be categorized as public domain. Put this in
  `SOURCES.md` and in the "Data:" line of the page.
- **Student:** Decided to apply review points A, B, C and D: state the
  Bernoulli model with two parameters, say exactly when the guess was made,
  use a more exact question, and state the assumptions of the 95% range.
- **AI (Claude Code):** Put these four texts on the page, with the wording
  from the review that the student approved. Kept the course's words
  "95% range".
- **Student:** Decided to remove the sentence "I have not checked this yet."
  from the "What this means" text. Asked for a commit and a pull request to
  `main`.
- **AI (Claude Code):** Removed the sentence, committed the work, and opened
  the pull request.
- **Student:** Took a new screenshot with the new question and the payday
  weeks state.
- **AI (Claude Code):** Cropped it to 16:9 (2128 × 1197) and replaced
  `thumbnail/thumbnail.png`.
- **Student:** Asked for a README for the project, with the thumbnail in it.
- **AI (Claude Code):** Replaced the starter bundle's README with a project
  README: the question, the model, the results table, how to run it, the
  data source and the use of AI.
