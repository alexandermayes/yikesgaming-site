---
name: big-yikes-voice
description: Write or edit any words for Big Yikes (yikesgaming.com, Big Yikes HQ, the raid tool, Discord posts, installer messages) in the guild's voice. Use with big-yikes-design whenever copy changes.
---

# Big Yikes voice

Big Yikes is a World of Warcraft guild that has raided together since 2019. It also runs Yikesheim, a Valheim
server. The public site exists to recruit: someone reads it, decides this is a guild worth joining, and joins.

The voice is mostly serious with a little playfulness. Think of an officer answering a good applicant: clear about
what the guild does and when, honest about what is asked of you, and relaxed enough that you can tell people enjoy
being here. It is not a hype reel and it is not a joke page.

## Lines that set the level (match these)

- "Raiding together since 2019."
- "Four steps. The last one waits on an officer."
- "After the last boss, we take a photo."
- "There's a spot by the fire."
- "Existing characters get turned away at the door."
- "Close Valheim first, then pick one."

Retired, never use: "We wipe. We laugh. We pull again." and any other line that makes wiping the guild's identity.
Old pages leaned on them. A recruit reads them as "this guild does not kill bosses".

## Rules

1. Lead with the fact a recruit needs: what the guild raids, when, what is open, how long it has been together,
   what happens after they click. Then stop. One idea per sentence, most sentences under 16 words.
2. The main action is always "Join the guild". Other buttons say what happens: "See open raid spots", "Copy the
   command". Never "Submit", "Get started", "Learn more".
3. At most one light line per page, and it earns its place by being true about the guild. Never inside an error, a
   step or a button. When in doubt, leave it out.
4. Numbers are real and come from `content/guild.json` or HQ's public feed. Never invent a kill, a roster, an
   opening or a member count. If the page cannot know something, it says where to find it ("Logs from raid nights
   are posted in the guild Discord.").
5. Name things the way the game or Discord names them: Join IP, Start modded, #get-perms, Raid-Helper. Never invent
   a feature name when one already exists.
6. Instructions are steps with the exact clicks: "Steam › right-click Valheim › Manage › Browse local files".
7. Errors say what happened and what to do next. No apologies, no "Oops".
8. Sentence case. No all-caps labels. No exclamation marks except inside quoted game text. No em dashes.
9. Big Yikes is a guild. Say "guild" and "guildies", never "clan".
10. Never name a realm. The guild plays across game versions and the old realm names are gone.

## Banned words and moves

unleash, elevate, seamless, journey, epic adventure, level up (as a metaphor), dive in, embark, ultimate, vibrant,
next-level, game-changer, "Welcome to the…", "Whether you're X or Y…", "It's not just X, it's Y", rhetorical
questions as headings, emoji as icons, hardcore or elite claims the guild cannot back with a log.

## Before shipping copy

- Read it as a stranger on a phone who just clicked a Discord link: do they know what this guild does and what to
  tap next, in one glance?
- Cut every sentence that doesn't help someone decide to join, or get something working once they have.
- Run `python tools/voice-check.py --rules <pages>`. It runs offline and fails on retired lines and banned words.
- Never put the server password in the public site repo. Point to the pinned post in #valheim.
