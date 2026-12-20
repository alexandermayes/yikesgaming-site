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
| Slide or stretch the face inside a fixed outline to turn the head | Cut the head into solid pieces and move each one by how far out it sits. No piece ever bends |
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
- **The head is a stack of solid pieces:** skull, face, eyes, mouth, nose, brows, then the hair or the horns. It turns about the neck and
  takes less than half of the chest's lean, so it stays nearly level. Only the tips of the hair, mane and beard are loose.
- **To turn a head, move the pieces and never bend them.** Each sits on a ball, the nose furthest out, the ears behind (`out` in `BODY`).
  When the head turns, each slides round as one piece and gets a little narrower at the side. The ink stays as thick as it was drawn.
- **Bing has two heads.** The master shows him turned to our left. Past the middle he swaps to the same drawing mirrored, with the light put
  back on our left, so he really faces Beti. His eyes are shut for the frames where it swaps. Beti faces front, so she needs only one.
- **`look(1, 0)` from Bing is a full turn to Beti.** The eyes get there first, then the head swings round with a dip and a blink. Below about
  0.45 he only looks across. Once he's turned, his face is nearer to her: check her hands stay off it.
- **Going down is the knees.** `squash` lowers the hips and the legs fold. Only the belly gets a little wider. Below 0 the legs
  straighten, which is the push before a jump. On a log, the spine shortens a little instead.
- **A leg is a thigh over a shin over a foot.** The fur at the end of the thigh covers the knee. The foot is stiff and stays put until it
  steps, and a foot that moves is always lifted. `sL` and `sR` step each foot out, `hip` shifts the weight.
- **Walking:** one foot is always down and slides back exactly as fast as the ground passes. The other lifts, knee first. The hips
  dip at each step and roll over the foot that's down, and the chest turns against them.
- **Nobody stands still.** Every few seconds the weight goes to the other foot.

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

Rest, open, flat, point, thumb, grip, and claws for Beti. A hand changes shape in the middle of a move, when it's fastest, and grows a
touch as it opens. A grip is drawn in two halves with the thing between them, so it's always held and never stuck on top. Keep the
wrist straight and the elbow low when they hold something. Poles and staffs stay close to upright and have their foot on the ground.

## Faces

- A face is one thing. If the mouth changes and the eyes don't, it looks like a mask.
- The order is brows, lids, mouth, head, about a frame or two apart.
- Their calm faces, Bing's grimace and Beti's roar, use the master's own mouths, cut out whole. The other mouths are painted to match: thick
  ink, a fang each side, plain teeth between, never a neat row.
- A mouth that opens wide pushes the chin down. The face gets no longer anywhere else.
- Keep it uneven: one brow up, one lid lower, the mouth pulled to one side.
- A smile shows in the lower lids. Without that it's a grimace, which is right for Bing when he's being polite.
- Don't change the expression in the middle of a fast head turn. Nobody sees it. Change it just before or just after.
- A blink has a reason: a thought, a turn of the head, or the moment a face changes.
- Big faces last under a second.

## Acting together

- They can touch. A scene puts Beti's `over()` canvas on top of Bing's, and an arm with z 3 goes there. `pointLaugh(at)`, `pat(at)` and
  `nudge(far)` take where he is in her units, so the hand lands on him and never covers his face.
- Whoever is touched moves on the same frame, away from the hand.
- One of them acts, the other reacts 0.2 to 0.6 seconds later.
- The eyes go first. Looking at something tells people where to look too.
- One is quiet while the other is busy.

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
