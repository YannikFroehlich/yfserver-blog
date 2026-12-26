---
title: 21 Projects in One Year – How I Build with AI
description: How so many projects could come about in one year, how much of it Claude wrote, what a job looks like for me and what still depends on me.
date: 2026-12-26T12:00:00Z
cover: ../../../assets/blog/bauen-mit-ki/cover.webp
tags: [AI, GitHub]
---

This site lists 21 projects, and I created all of their repositories in 2026. Only [Labryothek](/en/blog/labryothek/) has a history going back to the year before. Next to an apprenticeship, that sounds like too much for one person. The honest answer: I did not type all of it myself. A large part was made with **Claude**, an AI by Anthropic that I use in Claude Code.

## What Git says

When Claude works on a commit, the commit message normally says so. That means I can count, without merges and on the main branch, as of 26 December 2026:

| Project | Started | Commits | with Claude |
| --- | --- | --- | --- |
| [MyTools](/en/projects/mytools/) | April | 319 | 33 |
| [Lunora](/en/projects/lunora/) | June | 564 | 447 |
| [YFRemote](/en/projects/yfremote/) | August | 546 | 363 |
| [RoundRush](/en/projects/roundrush/) | September | 295 | 260 |
| YFStackyUp | October | 32 | 32 |

The rest was not necessarily written by hand. Before Claude I worked with ChatGPT, Codex and GitHub Copilot, and the commits do not mention that. In MyTools, Claude first appears at the end of August, just under four months after the start. In YFStackyUp it was there from the first commit.

Since September the number of commits per month has gone up sharply as well:

![Commits per month from the year in review: from 25 in January to more than 1,400 in December (German labels)](../../../assets/blog/bauen-mit-ki/commits.webp)

More commits do not automatically mean better software, though. They only show how many small steps there were.

## What a job looks like

1. **Describe.** I say what bothers me or what I want. Often I simply dictate it, sometimes several points at once.
2. **Split up.** Larger things become tickets in [Lunora](/en/blog/lunora-tickets-retro/), so nothing gets lost even in long lists.
3. **Build and check.** Claude reads the existing code, changes it on its own branch, runs the tests and looks at the result in the browser or in screenshots.
4. **Try out.** The web apps first go to a test instance on my [home server](/en/blog/homeserver/).
5. **Approve.** A change only reaches the real site once I agree.

This post was made the same way: I asked for it, Claude pulled the numbers from Git, drafted the text and asked me where something was missing.

## What still depends on me

**Deciding what gets built.** An AI will build the tenth unnecessary feature without complaint. What a project needs and what it does not is for me to know.

**Trying it myself.** In [Labryothek](/en/blog/labryothek/), unlocking a door first sounded like almost nothing and then like noise, but never like a key. Claude can measure sounds, but it cannot hear them. I noticed while playing, and in the end only a recording of a real key helped.

**Saying exactly what is wrong.** "Make it nicer" works too, but "the torch stutters while walking" gets there much faster.

**Responsibility.** The server holds real data. That is why there are encrypted backups, and once a month an automatic test checks that they can really be restored.

## What I learned

- **Never go live directly.** Tests, a test instance and a pull request catch mistakes no matter who wrote the code.
- **Writing things down pays off twice.** Many of my repositories contain a file with the rules and structure of the project. It helps Claude get started, and it helps me when I come back after weeks.
- **Building faster also means maintaining more.** 21 projects want updates. Not everything has to keep running forever: the [YFTimeTracker website](/en/blog/yftimetracker/) has been on a break since December.

All numbers for the year are in the [year in review 2026](/en/2026/).
