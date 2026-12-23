---
name: big-yikes-voice
description: Write or edit any words for Big Yikes (yikesgaming.com, Big Yikes HQ, the raid tool, the bot, Discord posts, addon and installer messages). Use with big-yikes-design whenever copy changes.
---

# Big Yikes voice

Write like an officer answering someone in Discord. They're an adult with a job who raids two nights a week, and so
are you. You know the answer, you give it in a normal sentence, and you say what to do next.

Zev's welcome post is the reference. When you aren't sure how something should sound, compare it with this:

> If you're looking to join one of our WoW guilds, here for a PUG, or just looking to hang, read below and we'll get
> you sorted. Thanks for being here!

What to copy from it: whole sentences, joined the way people talk. Contractions. Game words the reader already
knows. It tells you where to go next. Nothing in it is trying to be a tagline.

## Voice

| We are | So we write | And not |
| --- | --- | --- |
| Straight with people | "We're 4 of 13 in Hyjal Summit." "An officer has to approve you, so it can take a bit." | Hype, hints, or a claim we can't back with a log |
| Easy to talk to | "Not sure which to pick? Ask in the Discord." | "Contact an officer before submitting a request." |
| Good at the game | spec, main, alt, PUG, pull, signup, perms, raid spot | Explaining a raid to raiders, or WoW words used as decoration |
| Dry, once in a while | An aside about the game or about us, when there's something to say | A joke because the page doesn't have one yet |

Serious is the default. A page doesn't need a light line. If it has one, it's true, it's short, and it isn't in a
button, a step, an error or anything about someone's access.

**Keep it adult.** Bing and Beti are in the art. The words never speak for them, describe their world or build on the
picture. No storybook lines, no baby talk, no cheering for small things, no "adventure". If a line would fit in a
children's book, cut it.

## The website and the tools

The same person is talking in both places, at a different moment.

| | yikesgaming.com | HQ, the raid tool, the bot, the addons |
| --- | --- | --- |
| Who's reading | Someone deciding whether to join | A guildie or an officer who's already in, doing something |
| What they need | When we raid, how far we are, what happens after they press the button | What this screen is, what state it's in, what the button does |
| How much to say | Enough to answer the question they came with | The fewest words that still make a normal sentence |
| The guild itself | Described, with numbers from the logs | Never described. They're in it. |
| A light line | Once on a page, if it's true | Almost never: an empty state at most, and not in the addon mid-raid |

In the tools:

- A button and the message after it use the same verb. "Mark bumped" gives "Marked bumped", and "Add to the schedule" gives
  "Added to the schedule".
- The same thing has the same name on every screen of a tool, and in the other tools too. A wait is "in 1 minute" on
  the control, in the confirm and in the message.
- A message that follows a setting says when it takes effect: "Saved. It applies on the next restart."
- A screen doesn't say "I". HQ, the raid tool and the addon call themselves by name or leave themselves out: "HQ can't
  log that", never "That isn't something I can log". The bot is the one exception. In a Discord reply it's talking to
  one person, so "I'll try to DM it to them" is fine there.
- In game, a raider is reading mid-pull. Their job comes first, then where, then when.
- Officers know the game and Discord. Don't explain a role, a channel or a raid to them.

## Say it, then check it

1. **Who's reading, and what do they need here?** A recruit deciding whether to join, a guildie finding their job
   before a pull, an officer fixing a roster. Write that down in one sentence, the way you'd type it to them. That
   sentence is usually the copy.
2. **Cut it down** (UX writing). Does it help them do something? Is the important part first? Can a word go? Would
   you say it out loud? Is there one way to read it?
3. **Take the AI out** (humanizer). Check the list below. Read the whole page, because one clipped line is fine and
   five in a row is a pattern.
4. **Compare with what it said before.** Same facts, numbers, limits, names and consequences.

## What makes copy sound like AI, with our own examples

Every "before" here was on one of our pages.

| Habit | Before | After |
| --- | --- | --- |
| Short sentence, then a shorter payoff | Four steps. The last one waits on an officer. | You do the first three steps, then an officer approves you. |
| Poetry where a fact should be | There's a spot by the fire. | Come raid with us |
| The picture leaking into the words | There's room in the next photo. | Photo goes here once we clear it. |
| A cute reason | If your spec wasn't there, that's a good reason to say hello. | Ask an officer what's open for your class. |
| Two-part slogan headings | Two versions, one Discord | Ranks for Forever and Classic MoP |
| A full stop on a heading to make it sound deep | Horde, on WoW Forever. | Raiding with Big Yikes |
| A moral at the end | That's the point: everyone starts on equal footing. | (cut it) |
| Stock phrases | Straight from our logs. An officer takes it from there. | From our logs on December 15. An officer approves you. |
| A question as a heading | What do you play? | Look up your class |
| Saying the heading again | Raid resources. Start from what you need to do. | (cut the second line) |
| Not X, but Y | It's not just a roster, it's your plan. | Your plan for tonight |
| Three of everything | Rosters, groups and assignments, all in one place. | Say the ones that matter, however many that is |
| Office words | provides scoped request views | shows the requests you're allowed to review |

Also cut: dashes joining every thought, bold on every noun, "simply", "just" as filler, "easily", "seamless",
"journey", "ultimate", "elevate", "unleash", "dive in", "whether you're", "at its core", "here's the thing", "we've
got you covered", "and so much more", "no fuss", "no guesswork", "and that's it".

Don't overcorrect. Chopping every sentence short is its own AI habit. So is adding slang, typos or swearing to sound
human. Two facts that belong together can share a sentence with "and", "so" or "because".

## Rules that don't bend

1. **Facts come from a source.** Numbers come from `content/guild.json`, the logs or HQ's feed. Never invent a kill, an
   opening, a member count, a time or something a guildie said. If we don't know, say where to find out.
2. **"Join the guild"** is the main action on the public site. "Guild" and "guildies", never "clan". Never name a realm.
3. **Say what's certain.** Signing up isn't a raid spot. Sending a request isn't an approval. Don't promise how long an
   officer will take.
4. **Retired:** "We wipe. We laugh. We pull again." and any line that makes wiping the guild's identity.
5. Sentence case. No all caps. No full stop on headings, buttons or labels. No exclamation marks on the website or in
   the tools. A Discord welcome can have one. No emoji as icons. No em dashes.
6. Never put the server password in this repo. Point to the pinned post in #valheim.
7. **Never say how many people we're recruiting.** Name the specs, with no counts and no "a few spots left". Zev's rule,
   December 22, 2026. It covers the website, Discord posts and the ads in game.

## Words we use

| Use | Not |
| --- | --- |
| signup (noun), sign up (verb) | sign-up, registration |
| main, alt, spec, role | primary character, specialization |
| raid spot | slot, place, seat |
| assignment for the formal list, job for what one person does | task, duty, responsibility |
| perms, or "access" for someone new | permissions, authorization |
| officer, raid lead | admin, manager, staff |
| choose or pick for options, press for buttons, sign in, sign out | select, click on, log in, log out |
| delete when it's gone for good, remove when it isn't | the two swapped |
| down for a killed boss | defeated, fallen, slain |

## Patterns

Lengths are targets. A clear long sentence beats a clipped one.

| Piece | How to write it | Example |
| --- | --- | --- |
| Heading | What this is. 2 to 6 words, no full stop. | Raid nights |
| Line under a heading | Something the heading didn't say, or nothing | Tuesday, Thursday and Sunday, 7 to 11pm PST, in two teams of 20. |
| Button | Verb and object, 2 to 4 words. It says what will happen. | Publish this boss |
| Link | Where it goes, readable on its own | See our logs |
| Step | The exact clicks, under 20 words | In Steam, right-click Valheim, choose Manage, then Browse local files. |
| Error | What failed, why if we know, what to do. Never blame the reader. Say it if their work is safe. | Couldn't save the roster. Your changes are still here. Check your connection and try again. |
| Success | What changed, past tense. The same verb as the button. | Boss published |
| Empty | What will be here, and how it gets here | No signups yet. They show up here once the Raid-Helper post is up. |
| Confirm | The question with the object in it, then what it changes and whether it can be undone | Delete this plan? Everyone's jobs for the night go with it. You can't undo this. |
| Field | A label that's always visible. Help text only if people get it wrong. | Main's name |
| Waiting | What's happening now | Getting the roster from Raid-Helper |

Text has to work read aloud by a screen reader: no "click here", no meaning carried by colour alone, and alt text that
says what's in the picture.

## Tone by situation

| They are | So |
| --- | --- |
| Deciding whether to join | Friendly and specific. Say when we raid, how far we are and what happens after they press the button. |
| Mid-raid, on a phone | Fewest words that still make sense. Their job first. |
| Waiting on an approval | Plain. Say who has it and what they can do meanwhile. |
| Stuck or blocked | The fix first. No jokes, no apology tour. |
| Deleting or publishing something | What changes and for whom. |
| Told no | The reason, and who to ask. |

## Before shipping

- Read the page out loud from top to bottom, headings and buttons included. Anything you wouldn't say to a person in
  the Discord gets rewritten.
- Cover the pictures. The words still have to make sense.
- Run `python tools/voice-check.py --rules <pages>`. It works offline and catches the habits above. Give it a
  folder from one of the tools (`../hq/longhouse`, `../raid/src/web`, `../addon/BigYikesCore`, `../bot/src`) and it
  reads the words inside the code's strings the same way.

This guide takes its editing steps from the [humanizer](https://github.com/blader/humanizer) skill (MIT) and from UX
writing practice: purposeful, concise, conversational, clear. Where they disagree with how Zev writes, Zev wins.
