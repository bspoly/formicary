# Chronicle review

Generated text is scored by `npm run chronicle` (`tools/lib/varietyscore.js`), and read by hand. The score counts distinct sentence shapes (numbers and compass points are masked), repeated openers, repeated three-word phrases, and identical sentences in a row.

## Findings

| Round | Mean score | Entries per 130 days | What changed |
| --- | --- | --- | --- |
| First version | 56.8 | about 340 | Baseline |
| After reading samples | 77.0 | about 180 | See below |

### Problems found by reading, that no score would catch

- **"The a dead insect."** Food names included an article, so "the {kind}" read badly. Food types now hold a bare noun and an optional article, and templates ask for one or the other.
- **"The seeds is still out there."** Mass nouns and plurals do not agree with a fixed verb. The sentences were reworded to avoid needing agreement.
- **"10 paces to the by the door."** A special case for food close to the entrance broke every template that says "to the {dir}". Now it is always a compass point.
- **"The colony holds at 0."** Before the first worker there is no colony to speak of. The season note now talks about the queen and her reserves.
- **Rain in a frost.** Rain at minus five is snow. There is now a snow family of sentences.
- **Foragers took 14 days to find it again.** True, but across a whole winter it means nothing. Recovery is only told when it took 6 days or fewer.

### Problems found by the score

- Three sentences about exhausted seed piles made up a quarter of the text. Only sources with 18 or more visits now count, with at most one such report every 4.5 days, and two more shapes were added.
- News of new sources was limited to one per food type per 9 days. A colony of a thousand ants finds food constantly, and it stops being news.
- Washed-out trails were limited to one report per storm.

## How the prose stays correct

- Every number comes from the sim, never from the template.
- Selection prefers the sentence shape used longest ago, through a memory of the last 30.
- `describe` uses the Chronicle's own RNG stream. A test confirms the colony is byte-identical with or without a diary.
- Tests fill every template and reject any leftover placeholder, `undefined` or `NaN`, and reject em dashes.

## Cause and effect

These are the chains the detectors follow, rather than single events:

- Rain falls, a busy source stops getting visits, then visits resume: "The trail to the seeds on the east side died in the rain", then "Foragers took 2 days to find the seeds to the east again."
- A predator's kills are collected across its whole visit and told at the end, with how it ended: killed, driven off, or left on its own.
- A population drop over three days reports the leading cause of death over the same days.
- Raids record the colony's size at the start and report the loss at the end.

## Sample

From seed 7000, unedited:

> Year 1, Summer day 7: A worker walked out of the brood pile, small and pale. After weeks of waiting, there are two of them.
>
> Year 1, Autumn day 4: The trail to the seeds on the east side died in the rain. Foragers came back with nothing.
>
> Year 1, Autumn day 10: Winter. 12 ants went below and slowed down to wait it out, with 57 food put by.
>
> Year 2, Spring day 4: A forager tapped a sister on the head and led her out, one slow step at a time. It is a slow way to teach someone a route, but it works.
>
> Year 2, Spring day 7: 13 ants hauled a dead insect home whole. Nobody was in charge.
