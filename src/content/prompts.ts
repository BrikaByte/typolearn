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
]
