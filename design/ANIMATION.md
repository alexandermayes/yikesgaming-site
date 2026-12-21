# How Bing and Beti move

Read this before you animate either of them, on the site or anywhere else. `design/mascots.html` shows every face, pose and move live.
The code is `assets/js/mascots.js` (poses, faces, timing) and `tools/limbs.mjs` (how the arms, hands and legs are drawn).

**The test:** stop the film on any frame. It should look like a drawing somebody meant to make. If it looks like a picture with a part
turned, it's wrong.

## Who they are

| | Bing | Beti |
|---|---|---|
| Wants | Nothing to go wrong | Something to happen |
| Speed | Small, quick, starts and stops | Big, slower to wind up, carries through |
| Lean | Back, away from it | Forward, into it |
| Hands at rest | On his knees, or one at his mouth | On her hips or her knees |
| A face starts in | The brows | The mouth, and one brow |
| When it ends well | Relieved, then happy | Pleased with herself |

## What made them look like paper

| Don't | Do |
|---|---|
| Slant, squash or stretch the whole picture to make them lean, duck or jump | Move the skeleton: shift the hips, bend the knees, curve the spine. The head never changes shape |
| Turn a flat arm about a pin | Bend one arm along a curve. No joint, no seam and no circle at the elbow |
| Move the hand and let the arm follow | Shoulder, then forearm, then wrist, then fingers |
| Start and stop everything together | Offset each part by one to three frames |
| Swap one mouth picture for another | Paint the mouth from numbers, so any shape flows into any other |
| Lay the face on top of the fur, with its own outline, and slide it about. It looks like a mask | Put the fur in front, with a hole to look out of. The skin goes about behind it, and the fur throws a shadow on it |
| Stretch the face to turn the head | Move the eyes, brows, nose and mouth by how far out each one sits. None of them ever bends |
| Squash an eye to shut it | Paint the eye from numbers: the lid comes down over it, at full ink thickness |
| Change the face and nothing else | Brows, lids, mouth, then head, with a small dip or a blink at the turn |
| Slide between poses at one speed | Leave fast, arrive past the mark, ease back |
| Swing a straight arm round from down to up | Fold it: the forearm comes toward us, so it looks short for a moment halfway |
| Fold the arm shut to get a hand to the face | Lift the elbow out to the side (60 degrees or more). Folded tighter than that, the fur at the elbow tears |
| Hide a point or a push behind the other one | Put that arm in front and let it land on them |
| Squeeze somebody flat to turn them round | A small hop, the face comes to the front, then on to the other side |
| Mirror the two arms | Give each its own angle, height and hand |
| Loop a wobble while nothing happens | Breathe, blink, shift weight, and hold still between acts |

## A move, step by step

1. **Pick two poses that are far apart.** Start and end do most of the work. If both look alike, the move has nothing to say.
2. **Check each pose as a black shape.** You should know what they're doing with the face covered. Get the hands clear of the body.
3. **Put the weight somewhere.** Move the hips over the foot that carries them, curve the spine, drop one shoulder, keep the head level. Step or widen the feet for anything big.
4. **Wind up the other way.** About 0.1 to 0.15 seconds and a seventh of the distance. Bigger for a bigger move.
5. **Go.** Most of the distance in two to four frames. Hands travel on arcs.
6. **Arrive in order.** Hips and upper arm, forearm, wrist, fingers. Fur, pack, lamp and flag come last.
7. **Go past it and settle.** A small overshoot, then ease back.
8. **Hold it, but never freeze.** At least 0.6 seconds for a pose people should read. Every face has its own breathing (`MOODS`): fright is quick
   and shallow with shaky hands, a sigh is slow and deep. The arms go on drifting a few degrees the whole time.

`strike(pose, { t, wind, over })` does steps 4 to 7. `t` is the pose-to-pose time: 0.12 for a fright, 0.2 for most things, 0.3 to settle.

## Body, head and legs

The order is feet, hips, chest, head. The feet stay where they are, the hips move over them, and everything above follows.

- **The hips carry everything.** When they lean one way, the hips go the other way so they don't look about to fall.
- **The spine is a curve** from the hips to the chest, and the body is laid along it. Both edges of the body keep their angle to the spine,
  so it bends and never slants. Keep a lean under about 12 degrees.
- **The head, back to front:** skin, eyes, mouth, nose, brows, then the fur round the face, then the ear, the hair or the horns. It turns about the neck and
  takes less than half of the chest's lean, so it stays nearly level.
- **The fur is in front of the face.** The fur goes with the skull, so it stays put while the face turns behind it, and an eye or a corner of the
  mouth can go a little way under it. Only the fur's inner edge gives, about a third of the way (`brink`).
- **Every lock is on its own spring** (`LOCKS`): the hair, mane, beard, flanks and elbows. Each is late when they move, swings past when they
  stop, and takes the wind. Stiffness differs from lock to lock, or a head of hair swings like a board.
- **To turn Beti's head, move the pieces and never bend them.** Each sits on a ball, the nose furthest out, the ears behind (`out` in `BODY`).
  When the head turns, each slides round as one piece and gets a little narrower at the side. The ink stays as thick as it was drawn.
- **Bing's head turns through drawings.** There are seven: the master (turned to our left), two in between, one from the front, and the same
  back out to our right. `tools/turn.mjs` makes them. Only one is ever on screen and nothing fades, because two heads faded over each other
  look like clipping. Between drawings, the points of the nearest one are carried the rest of the way (`flow`), so the next one starts where
  it left off. Fur, ears and hair are one picture, so nothing can come apart. Beti faces front, so she needs only one drawing.
- **The drawing changes while he turns, never while he is still.** It comes in slightly ahead of the motion. Nearly still, he keeps the one he
  has, or breathing would flick him between two.
- **A head turn is a decision.** It takes about half a second and then he stays for at least another half. If a scene asks for the other side
  sooner, his eyes go at once and his head waits (`neck`). Quick looks are for the eyes.
- **Swap a figure for its mirror image only when he faces front.** `square: 1` brings his head to the front wherever he was looking. The
  bends in the climb use it.
- **A head turn is a smooth curve.** The aim is smoothed first, then sprung with hardly any bounce, so a fast change never snaps. Check a turn
  frame by frame in both directions, then held at a dozen angles.
- **`look(1, 0)` from Bing is a full turn to Beti.** The eyes get there first, then the head swings round with a dip and a blink. Below about
  0.45 he only looks across. Once he's turned, his face is nearer to her: check her hands stay off it.
- **Going down is the knees.** `squash` lowers the hips and the legs fold. Only the belly gets a little wider. Below 0 the legs
  straighten, which is the push before a jump. On a log, the spine shortens a little instead.
- **A leg is a thigh over a shin over a foot.** The fur at the end of the thigh covers the knee. The foot is stiff and stays put until it
  steps, and a foot that moves is always lifted. `sL` and `sR` step each foot out, `hip` shifts the weight.
- **Knees point at us.** Beti's knees bowing out (`knee` in `BODY`) made an M between her legs. Keep them low.
- **Walking:** one foot is always down and slides back exactly as fast as the ground passes. The other lifts, knee first. The hips
  dip at each step and roll over the foot that's down, and the chest turns against them.
- **Nobody stands still.** Every few seconds the weight goes to the other foot, and between acts they fidget: a glance, an ear, a
  smile that comes and goes, a sigh, toes (`fidget()`). Never while a scene is acting or someone is poking them.

## Arms

- Two angles place an arm, in degrees from hanging straight down. Above 0 is out from the body, below 0 is across it. `u` is the upper
  arm, `g` the forearm. `w` turns the hand on from the forearm.
- Because the angles change and the hand isn't dragged, hands move on arcs without anyone drawing them.
- The elbow is a round bend. Its inner side folds to a crease and the outer side keeps its tufts of fur. The ink
  stays as thick in the fold as anywhere else.
- The arm gets a little longer while it's quick, at most 16%. Standing still it's always the same length.
- The lit side of the fur changes as the arm turns, so the light stays on the left.
- An arm goes behind the body, in front of it, or over the face (0, 1 or 2). Change that while it's moving, never in a held pose.
- Don't bend an elbow more than about 160 degrees. Past that the fur pinches: lift the upper arm instead.

## Hands

Rest, open, flat, point, thumb, grip, and claws for Beti. Every hand picture shows one side of the hand, and comes in two:
the plain one shows the palm, the `-k` one the back (knuckle creases, the thumb tucked behind). Rest only comes from the back.
`mascots.js` mirrors a picture by which side it shows, never by the arm's angle, so a hand is always the right hand for its arm.
Mirror by angle and half the hands turn into the other hand.

Which side we see follows the wrist: a hand that hangs or points across the body shows its back, and one that points out or up
shows its palm. Set the side in the arm (`'palm'` or `'back'`, the sixth item) when the pose says otherwise:

- Shows the back: "Me?" (the finger turns in to his chest), hands over the eyes, fists on the hips, a slap on the knee.
- Shows the palm: stop, wave and shrug (palms out), anything held. Every grip is the palm side, thumb up.

Hands on hips are fists at the waist, backs to us, knuckles on the hip, elbows out (find them with `grab()`, never by guessing
angles). A mug is held round its middle: the fingers close over it and the handle stands out past them, and it must be bigger
than the fist or the fist hides it. Bing carries his lantern in the fist that doesn't hold the staff. It hangs from the top of its
bail, the bail shows below his fingers, and it swings a little behind his walk. A hand changes shape in the middle of a move, when it's fastest, and grows a
touch as it opens. A grip is drawn in two halves with the thing between them, so it's always held and never stuck on top. Keep the
wrist straight and the elbow low when they hold something. Poles and staffs stay close to upright and have their foot on the ground.

To check hands, zoom in on every wrist in every pose and every hold: look for the thumb on the right side and creases only on a palm.

## Faces

- A face is one thing. If the mouth changes and the eyes don't, it looks like a mask.
- The order is brows, lids, mouth, head, about a frame or two apart.
- **At rest the face is plain** (`neutral`): mouth shut, brows easy, Beti's one fang over her lip. The grimace and the roar are
  reactions, not how they sit. A scene can start on the face its still picture shows and let it go after a second.
- Bing's grimace and Beti's roar use the master's own mouths, cut out whole. The other mouths are painted to match: thick
  ink, a fang each side, plain teeth between, never a neat row.
- A mouth that opens wide pushes the chin down. The face gets no longer anywhere else.
- Keep it uneven: one brow up, one lid lower, the mouth pulled to one side.
- A smile shows in the lower lids. Without that it's a grimace, which is right for Bing when he's being polite.
- Don't change the expression in the middle of a fast head turn. Nobody sees it. Change it just before or just after.
- A blink has a reason: a thought, a turn of the head, or the moment a face changes.
- Big faces last under a second.
- Skin folds with the face: lines between the brows when they pinch, across the forehead when they lift, and beside the nose when a cheek goes up.
- Near a fire, its light shows in the eyes and moves with the flames.

## Acting together

- They can touch. A scene puts Beti's `over()` canvas on top of Bing's, and an arm with z 3 goes there. `pointLaugh(at)`, `pat(at)` and
  `nudge(far)` take where he is in her units, so the hand lands on him and never covers his face.
- Whoever is touched moves on the same frame, away from the hand.
- One of them acts, the other reacts 0.2 to 0.6 seconds later.
- The eyes go first. Looking at something tells people where to look too.
- One is quiet while the other is busy.

## Being poked

- A poke lands where you poked: the head flinches away from it, or the body gives and comes back on springs (`jab`), and the fur there
  is pushed (`ruffle`). Moving the mouse over them ruffles the fur too.
- It stops whatever they were doing. The one next to them turns to watch.
- Poke again within a few seconds and they get more annoyed (`ANNOY`, five steps each). Bing goes from "Hey." to calling for Beti, who steps
  in. Beti goes from "Yeah?" to a roar that makes Bing jump. Eight quiet seconds and they've forgiven you.
- What they say shows in a bubble over the head that speaks, its tail at the head, inside the screen. A shout (capitals) gets the loud
  bubble. Screen readers hear the line once from a status region; the bubble itself is hidden from them. Every `talk()` shows a bubble, so
  write the words as a sentence.
- When they're on the move they say "Busy." and keep going.
- They watch the pointer only when it's over their scene, and only when they aren't acting. The eyes follow every move; the head only
  turns for a real one.

## Where they are

The setting acts as well (`assets/js/world.js`), and it follows the same rules.

- **One wind and one fire for everything** (`BYPuppet.wind(x)`, `BYPuppet.burn()`). A gust crosses the scene from left to right, so the trees, the
  grass, the smoke and their fur take it one after another. When the fire jumps, the ground, the trees and their faces brighten on the same frame.
- **A flame is drawn new on every frame** from tongues that rise, lean and break off (`Fire`). Never turn or stretch a flame picture.
- **Near things move more than far things**, and nothing far away moves fast.
- **Small surprises are rare.** A shooting star or a pair of eyes in the trees every half a minute or so, never during a joke.
- If you notice the background before the pair, turn it down.

## New drawings

The style is flat: three tones for each part, black ink about 13 units thick in the 1,080 unit drawing, yellow rim light on the left,
jagged fur in tufts of two or three. Four fingers and a thumb. New parts are drawn beside the approved master, never on top of it. New
poses and scenes need Zev's OK before they go live.

## Before you show it

1. Film it with `node tools/film-scene.mjs` and look at every frame, about every 80 milliseconds. It steps the page's own clock, so it catches
   what a screen recording drops. Look for hands cut off at the edge of a canvas, hands over faces, and anything hidden behind somebody.
2. Check both elbows, both shoulders, the grip and the chin in every frame.
3. Check the poses as black shapes.
4. Put a ruler on the head. It should be the same height in every frame, and the feet shouldn't slide. Put a big frame next to the master:
   the ink should be as thick, and the eyes, nose and mouth the same size.
5. Scroll it off screen and back. It should stop, then carry on from the same spot.
6. Update the sheet (`node tools/mascot-sheets.mjs <outdir>`), and the stills if a first pose changed (`node tools/cameo-stills.mjs`).

## Where this came from

- Alex Grigg, [Animation Basics in 14 Minutes](https://www.youtube.com/watch?v=pF--YKCCUMw): spacing, easing, arcs and overshoot
- MoMA, [How to Make Hand-Drawn Animation](https://www.youtube.com/watch?v=9ytf-Ujpr9g): key poses first, then passes, with loose parts a frame or two late
- BaM Animation, [Good vs Bad Character Design](https://www.youtube.com/watch?v=8wm9ti-gzLM): clear shapes and exaggeration
- Toniko Pantoja, [Figure Drawing Exercises for Action Animators](https://www.youtube.com/watch?v=pUsTaB8iZg8): clarity first, then weight and balance
- Bluebiscuits, [How to do Basic Animation](https://www.youtube.com/watch?v=Al_k9hmd4ws): in-betweens close to each end, small pull-backs, moving holds
- Toon Boom, [When to use inverse kinematics](https://docs.toonboom.com/help/animate/Content/HAR/Stage/017_Cut-out_Animation/035_H2_When_to_use_the_Inverse_Kinematics_Tool.html), and Godot, [Cutout animation](https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html): build from the hip, and pin the feet so the legs follow
- Live2D, [Adding body movement](https://docs.live2d.com/en/cubism-editor-tutorials/deformer/): the body in its own parts, each with its own movement
- Cursa, [Body mechanics mini-shots](https://cursa.app/en/page/character-animation-starter-kit-body-mechanics-mini-shots-lift-push-sit-and-stop): the hips lead, and shift before the action
- Shawn Kelly, [Animation Tips & Tricks](https://www.animationmentor.com/resources/ebooks/): the face as one unit, the order of an arm, avoiding twins
