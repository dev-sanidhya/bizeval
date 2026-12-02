# bizeval

Paste agent conversations. BizEval scores each on customer emotion, resolution, loops, repeated answers and escalation requests, the business layer of agent quality.

An agent can call every tool correctly and still fail the customer. BizEval reads conversation transcripts and judges the business layer: how the customer's mood moved from the first message to the last, whether the problem looks resolved, whether the agent looped or repeated itself, and whether the customer asked for a human and did not get one. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Rule-based and transparent: an emotion lexicon, repeat detection and a few outcome rules. Use it to find conversations to review, not to replace review.
