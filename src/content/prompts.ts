import type { Exercise } from './types.ts'

// Realistic prompts for Claude. Line breaks, headings and bullets are part of the exercise.
// ASCII only, so every character can be typed on any layout.
// To add a prompt: append an entry; topic and difficulty filters pick it up.

export const PROMPT_TOPICS = ['Programming', 'Debugging', 'Architecture', 'UI/UX', 'Research', 'Writing', 'Reasoning']

export const PROMPTS: Exercise[] = [
  // Programming
  {
    id: 'p-prog-1', title: 'Small utility function', topic: 'Programming', difficulty: 'beginner',
    text: `Write a Python function that takes a list of numbers and returns the average.
Return 0 for an empty list instead of raising an error.
Add two short examples in a docstring.`,
  },
  {
    id: 'p-prog-2', title: 'Refactor with constraints', topic: 'Programming', difficulty: 'intermediate',
    text: `Refactor the function below so it is easier to test.

Requirements:
- Keep the public signature \`parse_order(raw: str) -> Order\` unchanged.
- Move the date parsing into its own helper.
- Raise \`ValueError\` with a clear message when a field is missing.
- Do not add new dependencies.

Show the final code first, then a short list of what you changed and why.`,
  },
  {
    id: 'p-prog-3', title: 'Feature with tests and edge cases', topic: 'Programming', difficulty: 'expert',
    text: `# Task
Implement a rate limiter for our TypeScript API using the token bucket algorithm.

# Context
- Runtime: Node.js 22, Express 5.
- Limits are per API key: \`{ capacity: 60, refillPerSecond: 1 }\` by default.
- Some keys have custom limits stored in \`config/limits.json\`.
- We run 4 instances behind a load balancer, so in-memory state is not enough.
  Use Redis (we already depend on \`ioredis\`).

# Requirements
1. Export a middleware: \`rateLimit(options?: Partial<Limit>): RequestHandler\`.
2. On rejection, respond with status 429 and set \`Retry-After\` in seconds.
3. Refill and consume must be atomic; use a Lua script with \`EVALSHA\`.
4. If Redis is unreachable, fail open and log a warning once per minute.

# Tests
Write Vitest tests for: a burst at capacity, refill after time passes,
custom per-key limits, and the fail-open path (mock the Redis client).

# Output
Give me the files in this order: \`rateLimit.ts\`, \`bucket.lua\`, \`rateLimit.test.ts\`.
Keep comments short and explain only the non-obvious parts.`,
  },
  {
    id: 'p-prog-4', title: 'Write a regular expression', topic: 'Programming', difficulty: 'beginner',
    text: `Write a regular expression that matches dates like 2026-03-14.
Explain each part, then list three strings it should reject.`,
  },
  {
    id: 'p-prog-5', title: 'Review a pull request', topic: 'Programming', difficulty: 'advanced',
    text: `Review the diff below as if you were approving it for production.

Look for, in this order:
1. Bugs: wrong results, unhandled errors, race conditions.
2. Security: untrusted input, leaked secrets, missing permission checks.
3. Tests: behavior that changed but is not covered.

For each problem give the file and line, a one-sentence explanation, and a suggested fix.
Skip style comments; the linter handles those.
If you find nothing serious, say so plainly instead of inventing issues.`,
  },
  {
    id: 'p-prog-6', title: 'Explain this code', topic: 'Programming', difficulty: 'beginner',
    text: `Explain what this function does, line by line, to someone who has written code for a month.
Use one short sentence per line, then give an example input and its output.`,
  },
  {
    id: 'p-prog-7', title: 'Translate between languages', topic: 'Programming', difficulty: 'intermediate',
    text: `Translate this Python script to TypeScript.

- Keep the function names and the order of the output.
- Use the standard library of Node 22, no packages.
- Where the two languages behave differently (integer division, sorting, dates), add a short comment.

After the code, list anything you could not translate exactly.`,
  },
  {
    id: 'p-prog-8', title: 'Design a small API', topic: 'Programming', difficulty: 'advanced',
    text: `Design a REST API for a shared shopping list.

People can create a list, invite others by email, add items, and tick them off.
Two people may edit the same list at the same time.

For each endpoint give:
1. Method and path, for example \`POST /lists/{id}/items\`.
2. Request and response bodies as short JSON examples.
3. Which errors it returns, with status codes.

Then explain how the API behaves when two people tick off the same item within a second of each other. Do not write any server code yet.`,
  },
  {
    id: 'p-prog-9', title: 'A safe refactor in steps', topic: 'Programming', difficulty: 'expert',
    text: `The file \`billing.ts\` is 1,400 lines long and has no tests. I need to split it into smaller modules without changing what customers are charged.

Work in this order and stop after each step so I can review:

1. List every public function, who calls it, and what it reads or writes.
2. Write characterization tests that record the current behavior, including behavior that looks wrong.
3. Propose module boundaries, with one sentence of reasoning for each.
4. Move one module at a time. Every commit must pass the tests from step 2.

Rules:
- Never fix a bug in the same commit as a move. Note it in a list called "Found on the way".
- Money is stored in cents as integers; flag any place that uses floats.
- If you are unsure whether something is used, search for it before you delete it, and show me the search.`,
  },

  // Debugging
  {
    id: 'p-debug-1', title: 'Explain an error', topic: 'Debugging', difficulty: 'beginner',
    text: `I get "TypeError: Cannot read properties of undefined (reading 'map')" in my React component.
What usually causes this, and how do I fix it safely?`,
  },
  {
    id: 'p-debug-2', title: 'Flaky test investigation', topic: 'Debugging', difficulty: 'advanced',
    text: `Our test \`test_checkout_total\` fails about 1 run in 20 on CI, never locally.

What I know:
- It started after we enabled parallel test workers (\`pytest -n auto\`).
- The failure is always the same: expected 42.50, got 85.00.
- The test creates a cart, adds two items, and reads the total.

Please:
1. List the three most likely causes, ranked by probability.
2. For each, tell me one quick experiment that confirms or rules it out.
3. Suggest how to make the test isolated, without slowing the suite down.`,
  },
  {
    id: 'p-debug-3', title: 'Production memory leak', topic: 'Debugging', difficulty: 'expert',
    text: `## Problem
Our Go service's memory grows from 300 MB to 2.4 GB over about 6 hours, then the pod is OOM-killed.
CPU and request rate stay flat. Restarting fixes it until the next cycle.

## Evidence
- \`pprof\` heap profile (attached below) shows 70% in \`bufio.NewReaderSize\`.
- Goroutine count climbs from ~200 to ~18,000 in the same window.
- We added a WebSocket endpoint (\`/live\`) in the release where this started.
- Clients reconnect on network changes; mobile clients do this a lot.

## What I need
1. Your best explanation of the leak, tied to the evidence above.
2. The specific code patterns I should look for in the WebSocket handler.
3. A fix, with a short code example using \`context.Context\` and deadlines.
4. How to verify the fix in staging before rolling it out
   (which metrics, and what "good" looks like).

Be direct. If the evidence points to more than one cause, say which you would check first and why.`,
  },
  {
    id: 'p-debug-4', title: 'Slow database query', topic: 'Debugging', difficulty: 'intermediate',
    text: `This query takes 4 seconds on a table with 2 million rows:

SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 20;

There is an index on created_at but none on customer_id.
Explain why it is slow, suggest one index, and tell me how to confirm the fix with EXPLAIN.`,
  },
  {
    id: 'p-debug-5', title: 'It works on my machine', topic: 'Debugging', difficulty: 'beginner',
    text: `My tests pass on my laptop but fail in CI.
List the five most common reasons, with one command or check for each.`,
  },
  {
    id: 'p-debug-6', title: 'Layout bug on one browser', topic: 'Debugging', difficulty: 'intermediate',
    text: `A sticky header works in Chrome and Firefox but scrolls away in Safari.

Here is the CSS:

.header { position: sticky; top: 0; }
.page { overflow-x: hidden; }

What is the likely cause? Explain it in two sentences, give the smallest fix, and tell me how to check that the fix does not bring back horizontal scrolling.`,
  },
  {
    id: 'p-debug-7', title: 'Read this incident timeline', topic: 'Debugging', difficulty: 'expert',
    text: `Here is the timeline of last night's outage:

- 21:02  Deploy 418 goes out: "increase worker pool from 20 to 80".
- 21:09  Database connections reach 100% of the limit.
- 21:11  API error rate climbs from 0.1% to 34%.
- 21:15  On-call restarts the API servers. Errors drop for two minutes, then return.
- 21:31  Deploy 418 is rolled back.
- 21:34  Error rate is back to normal.

Write a blameless review:

1. Explain the root cause and why the restart helped only briefly.
2. Separate what triggered the outage from what made it last 32 minutes.
3. Suggest three actions, ordered by how much risk each removes per hour of work.
4. Name one thing the timeline does not tell us, and where to look for it.

Mark every claim that is a guess rather than something the timeline shows.`,
  },

  // Architecture
  {
    id: 'p-arch-1', title: 'Compare two options', topic: 'Architecture', difficulty: 'intermediate',
    text: `For a small team building a B2B dashboard, compare a monolith and microservices.
Focus on deployment, debugging and team size. Finish with one clear recommendation.`,
  },
  {
    id: 'p-arch-2', title: 'Design review', topic: 'Architecture', difficulty: 'advanced',
    text: `Review this design for our notification system and point out risks.

Current plan:
- The API writes each notification to Postgres, then publishes an event to Kafka.
- A worker consumes events and sends email, SMS or push.
- Users can mute channels; the worker checks preferences before sending.

Questions:
- What happens if the publish to Kafka fails after the Postgres write succeeds?
- How should we handle retries without sending duplicates?
- Is there a simpler design that is good enough for 50,000 notifications per day?

Answer in sections, one per question, and keep each under 150 words.`,
  },
  {
    id: 'p-arch-3', title: 'Migration plan', topic: 'Architecture', difficulty: 'expert',
    text: `# Goal
Plan a zero-downtime migration of our user table from MySQL 5.7 to PostgreSQL 16.

# Facts
- 40 million rows, ~2,000 writes per second at peak.
- Three services write to the table; two of them we can change, one is a vendor product we cannot.
- We need to be able to roll back for at least two weeks after the cutover.
- Some columns use MySQL-specific types: \`TINYINT(1)\`, \`DATETIME\` without time zone, \`ENUM\`.

# Deliverable
A phased plan. For each phase give:
- the goal and the exit criteria,
- what changes in each service,
- how we detect data drift between the two databases,
- the rollback step.

Also list the type mappings you recommend, and call out any place where data could be lost or silently changed.
End with the three biggest risks and how we would notice each one early.`,
  },
  {
    id: 'p-arch-4', title: 'Name the trade-offs', topic: 'Architecture', difficulty: 'beginner',
    text: `We want to add a cache in front of our product API.
What could go wrong, and how would we notice? Keep it to five short bullet points.`,
  },
  {
    id: 'p-arch-5', title: 'Draw the data flow', topic: 'Architecture', difficulty: 'beginner',
    text: `Describe what happens between clicking "Pay now" and seeing the receipt.
Use a numbered list, and name the system responsible for each step.`,
  },
  {
    id: 'p-arch-6', title: 'Build or buy', topic: 'Architecture', difficulty: 'intermediate',
    text: `We need to send transactional email: about 40,000 messages a month, mostly receipts and password resets.

Compare building on our own mail server with using a hosted service. Cover:
- cost in the first year, including our time
- what happens when delivery fails
- how hard it would be to change our mind later

End with a recommendation in one sentence.`,
  },
  {
    id: 'p-arch-7', title: 'Offline-first sync', topic: 'Architecture', difficulty: 'advanced',
    text: `Our field app must work without a connection for up to three days and then sync.

Each technician edits their own visits, but the office can edit any visit too.

1. Describe how changes are stored on the device and in what order they are sent.
2. Give two ways to resolve a conflict on the same field, and say which one you would pick for notes, for status, and for photos.
3. Explain what the technician sees while syncing, when it fails, and when the office has overwritten something.
4. List the three tests you would write first.

Prefer boring, proven techniques. If you suggest a library, say what we would lose without it.`,
  },

  // UI/UX
  {
    id: 'p-ux-1', title: 'Quick critique', topic: 'UI/UX', difficulty: 'beginner',
    text: `Here is a screenshot of my sign-up form. Give me five concrete changes that would make it easier to complete on a phone.`,
  },
  {
    id: 'p-ux-2', title: 'Empty states', topic: 'UI/UX', difficulty: 'intermediate',
    text: `Write empty-state copy for a project management app.

Screens:
- No projects yet (first visit).
- Search returned no results.
- All tasks completed for today.

For each screen, give a heading (max 6 words), one sentence of body text, and a button label.
Tone: calm and helpful, no exclamation marks, no jokes.`,
  },
  {
    id: 'p-ux-3', title: 'Accessible component spec', topic: 'UI/UX', difficulty: 'advanced',
    text: `Write a spec for an accessible combobox (autocomplete) component for our design system.

Cover:
1. Anatomy: input, listbox, option, clear button, loading and empty states.
2. Keyboard behavior: Up/Down, Enter, Escape, Home/End, and typing while the list is open.
3. ARIA: roles, \`aria-expanded\`, \`aria-activedescendant\`, \`aria-controls\`, live region for result counts.
4. Touch: target sizes and what happens on scroll.
5. Edge cases: 1,000+ options, async results arriving out of order, right-to-left languages.

Format it as a checklist a developer can verify one item at a time.`,
  },
  {
    id: 'p-ux-4', title: 'Rewrite error messages', topic: 'UI/UX', difficulty: 'intermediate',
    text: `Rewrite these error messages so a non-technical person knows what to do next:

- "Error 413: payload too large"
- "Invalid input"
- "Session expired (401)"
- "Something went wrong"

Rules: say what happened, then what to do. No blame, no jargon, no exclamation marks.
Keep each one under 90 characters.`,
  },
  {
    id: 'p-ux-5', title: 'Name the buttons', topic: 'UI/UX', difficulty: 'beginner',
    text: `This dialog says "Are you sure?" with the buttons "OK" and "Cancel".
It deletes a photo album. Rewrite the title, the text and both buttons.`,
  },
  {
    id: 'p-ux-6', title: 'Shorten a sign-up form', topic: 'UI/UX', difficulty: 'intermediate',
    text: `Our sign-up form has eleven fields and 60% of people leave before the end.

The fields: first name, last name, email, email again, password, password again, phone, company, job title, country, how did you hear about us.

For each field say: keep, ask later, or remove, and why in under ten words.
Then describe the new form from top to bottom, including what an error looks like.`,
  },
  {
    id: 'p-ux-7', title: 'Audit a checkout flow', topic: 'UI/UX', difficulty: 'expert',
    text: `Audit the checkout flow in the five screenshots below as a senior product designer.

Judge each screen on:
- Clarity: can a first-time buyer say what happens next?
- Trust: are the total, delivery date and return policy visible before payment?
- Effort: how many taps, fields and decisions does it take?
- Access: contrast, focus order, labels, error messages, 200% zoom.

Report the problems in a table with four columns: screen, problem, who it hurts, and fix. Sort by impact, not by screen.

Then:
1. Pick the three fixes you would ship this week and explain the order.
2. Suggest one experiment, with the metric that would prove you wrong.
3. Say what already works well and must not be touched.

Do not suggest a full redesign. We have one designer, two engineers and ten working days.`,
  },

  // Research
  {
    id: 'p-research-1', title: 'Explain a concept', topic: 'Research', difficulty: 'beginner',
    text: `Explain what a vector database is to a web developer who has only used SQL.
Use one analogy and one small example, and keep it under 200 words.`,
  },
  {
    id: 'p-research-2', title: 'Literature summary', topic: 'Research', difficulty: 'advanced',
    text: `Summarize the current evidence on spaced repetition for learning vocabulary.

Structure:
- Key findings (with the strength of evidence for each).
- Where studies disagree, and why they might.
- Practical guidance for a language-learning app: review intervals, session length, and how to handle forgotten items.

Be explicit about what is well established versus what is uncertain.
If you are not sure a specific study exists, say so instead of guessing.`,
  },
  {
    id: 'p-research-3', title: 'Structured comparison', topic: 'Research', difficulty: 'expert',
    text: `# Research question
Should our mobile team move from REST to GraphQL for the next major version of the app?

# Our situation
- iOS and Android apps, about 30 screens, many of them list + detail.
- Backend: 12 REST endpoints, some returning 50+ fields that mobile never uses.
- Slow networks are common for our users (median 3G-like latency).
- The team has no GraphQL experience.

# What I want
1. A comparison table: payload size, number of round trips, caching, tooling, learning curve, and error handling.
2. The hidden costs of GraphQL that teams usually discover late (N+1 queries, query cost limits, caching on CDNs).
3. Lighter alternatives that solve our over-fetching problem without a full migration
   (for example sparse fieldsets or a backend-for-frontend).
4. A recommendation with the conditions under which you would change your mind.

Cite well-known sources where you can, and mark anything that is your own judgment.`,
  },
  {
    id: 'p-research-4', title: 'Check a claim', topic: 'Research', difficulty: 'intermediate',
    text: `Someone told me that we only use 10% of our brains.
Is it true? Say where the claim comes from, what the evidence shows, and how confident you are.
If you are unsure about a source, tell me instead of guessing.`,
  },
  {
    id: 'p-research-5', title: 'Questions before reading', topic: 'Research', difficulty: 'beginner',
    text: `I am about to read a long report on city air quality.
Give me five questions to keep in mind so that I notice what is missing.`,
  },
  {
    id: 'p-research-6', title: 'Plan a user interview', topic: 'Research', difficulty: 'intermediate',
    text: `Help me plan six 30-minute interviews with people who stopped using our budgeting app.

- Write eight open questions, ordered from easy to difficult.
- Avoid leading questions, and never ask what they would do in the future.
- Add a follow-up for when someone answers "it was fine".

Finish with a simple template for notes that lets me compare the six interviews.`,
  },

  // Writing
  {
    id: 'p-write-1', title: 'Rewrite for clarity', topic: 'Writing', difficulty: 'beginner',
    text: `Rewrite this paragraph so a busy manager can read it in 20 seconds.
Keep the facts, remove the filler, and put the decision we need at the top.`,
  },
  {
    id: 'p-write-2', title: 'Release notes', topic: 'Writing', difficulty: 'intermediate',
    text: `Turn the commit list below into release notes for our users (not developers).

Rules:
- Group changes under "New", "Improved" and "Fixed".
- One line per change, starting with a verb.
- Skip internal refactors and dependency bumps.
- If a change needs action from users, put it first in bold.

Version: 2.8.0
Release date: March 4`,
  },
  {
    id: 'p-write-3', title: 'Technical blog post outline', topic: 'Writing', difficulty: 'advanced',
    text: `I want to write a blog post titled "What we learned cutting our build time from 14 minutes to 90 seconds".

Audience: engineers at mid-size companies who use GitHub Actions.

Our changes, roughly in order of impact:
1. Remote caching for the TypeScript build (-6 min).
2. Splitting the test suite into 8 shards (-4 min).
3. Replacing a Docker-in-Docker step with a prebuilt image (-2 min).
4. Removing two unused lint steps (-30 s).

Please give me:
- a hook for the first paragraph,
- an outline with section headings and 2-3 bullet points each,
- one diagram idea that would make the shard strategy easy to understand,
- a closing section with advice readers can apply this week.

Avoid hype words like "blazing" or "game-changer".`,
  },
  {
    id: 'p-write-4', title: 'A difficult email', topic: 'Writing', difficulty: 'intermediate',
    text: `Help me write an email to a client. We will miss Friday's deadline by one week.

Facts:
- The delay is our fault: we underestimated the data import.
- Everything else is finished and can be shown on Friday.
- The new date, March 20, is certain.

Tone: honest and calm, one apology only, no excuses.
Start with the news, not with small talk. Maximum 120 words.`,
  },
  {
    id: 'p-write-5', title: 'Edit without changing the voice', topic: 'Writing', difficulty: 'expert',
    text: `# Task
Edit the essay below for clarity. Keep my voice: short sentences, dry humor, first person.

## You may
- Cut repeated ideas and filler ("really", "in order to", "it is worth noting that").
- Reorder sentences inside a paragraph.
- Fix grammar and punctuation.

## You may not
- Add facts, examples or opinions that are not already there.
- Replace plain words with impressive ones.
- Merge or remove whole paragraphs without asking me first.

## Output
1. The edited essay, ready to paste.
2. A list of the five most important changes, each with a reason of at most 12 words.
3. One question about a passage where you were not sure what I meant.

<essay>
{{ESSAY}}
</essay>`,
  },
  {
    id: 'p-write-6', title: 'Shorten this paragraph', topic: 'Writing', difficulty: 'beginner',
    text: `Cut this paragraph to half its length without losing a fact.
Keep my tone, and show me which words you removed.`,
  },
  {
    id: 'p-write-7', title: 'Give honest feedback', topic: 'Writing', difficulty: 'intermediate',
    text: `A colleague asked for feedback on their first conference talk.

What worked: a clear story and a good live demo.
What did not: they spoke too fast, and the slides had too much text.

Write a message of about 120 words. Be specific, start with what worked, and turn each criticism into something they can try next time. No sandwich, no "just my two cents".`,
  },
  {
    id: 'p-write-8', title: 'Turn notes into a proposal', topic: 'Writing', difficulty: 'advanced',
    text: `Turn the notes below into a one-page proposal for my manager, who reads on a phone between meetings.

Notes:
- support answers the same 12 questions every day, about 90 minutes per person
- a help page would cover 9 of them
- needs one writer for two weeks, plus a day of design
- risk: nobody keeps it up to date
- last year's wiki died after a month

Structure:
1. The request, in one sentence, with the cost.
2. The problem, with a number.
3. The plan, in three steps with dates left blank.
4. Why this will not end like the wiki.

Use plain words and short paragraphs. Do not invent figures; if one is missing, write [to confirm].`,
  },

  // Reasoning
  {
    id: 'p-reason-1', title: 'Check my logic', topic: 'Reasoning', difficulty: 'intermediate',
    text: `Our sign-ups rose 30% the same week we changed the landing page.
My manager says the new page caused it. What else could explain the rise, and how could we test it?`,
  },
  {
    id: 'p-reason-2', title: 'Estimate step by step', topic: 'Reasoning', difficulty: 'advanced',
    text: `Estimate how much storage we need for one year of chat messages.

Assumptions you can use:
- 200,000 daily active users.
- Each user sends about 40 messages per day.
- Average message: 120 characters of UTF-8 text plus 200 bytes of metadata.
- 5% of messages include an image, compressed to about 300 KB.

Show each step of the calculation, state any extra assumptions,
and give the final answer as a range (low, expected, high).`,
  },
  {
    id: 'p-reason-3', title: 'Decision under uncertainty', topic: 'Reasoning', difficulty: 'expert',
    text: `# Decision
We must choose between two projects for next quarter. We can only staff one.

## Project A: Offline mode
- Requested by 18% of surveyed users; top complaint in app reviews.
- Estimated 10 weeks; our estimates usually run 30-50% over.
- Could reduce churn, but we have no data on how much.

## Project B: Team accounts
- Three enterprise prospects say they will sign if we ship it (combined $240k ARR).
- Estimated 6 weeks; depends on a billing vendor API that is still in beta.
- Sales has been wrong about "will sign" before, about half the time.

## What I want from you
1. Lay out the expected value of each option, with your assumptions written down.
2. Identify the single biggest uncertainty in each, and a cheap way to reduce it in the next two weeks.
3. Tell me which option you would pick today, and what new information would flip your answer.

Reason step by step, but keep the final recommendation to three sentences.`,
  },
  {
    id: 'p-reason-4', title: 'Spot the missing question', topic: 'Reasoning', difficulty: 'beginner',
    text: `I am choosing between renting and buying a home.
Before you give advice, ask me the three questions whose answers matter most, and say why.`,
  },
  {
    id: 'p-reason-5', title: 'Argue the other side', topic: 'Reasoning', difficulty: 'beginner',
    text: `I believe our team should stop having a daily meeting.
Give me the strongest case against my view, then tell me what would settle the question.`,
  },
  {
    id: 'p-reason-6', title: 'Find the hidden assumption', topic: 'Reasoning', difficulty: 'advanced',
    text: `Here is an argument from a planning meeting:

"Users who finish the tutorial stay twice as long as users who skip it. So if we make the tutorial mandatory, people will stay longer."

1. State the conclusion and each premise in your own words.
2. Name the hidden assumption that carries the argument.
3. Give another explanation that fits the same numbers.
4. Design the cheapest test that could tell the two explanations apart, and say which result would change your mind.

Then rewrite the argument so that it is honest about what we know.`,
  },
]
