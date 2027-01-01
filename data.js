/* Hold Fast — exercise library and weekly plan. */
const LEVEL_NAMES = ["Starter", "Standard", "Strong", "Beast"];

const EX = {
  warmup: {
    name: "Warm-up", icon: "🔥", type: "flow", muscles: "Wrists · shoulders · hips",
    steps: [
      { name: "Arm circles", secs: 30, cue: "Big circles, 15 forward then 15 back." },
      { name: "Wrist rolls & rocks", secs: 30, cue: "Hands on the floor, gently rock forward and back over your wrists." },
      { name: "Cat–cow", secs: 30, cue: "On hands and knees, round your back up, then let it sag. Slow and smooth." },
      { name: "Bodyweight squats", secs: 30, cue: "Easy squats to wake up the legs. Breathe." }
    ],
    cues: ["Two easy minutes so your wrists and shoulders are ready for push-ups and handstands."],
    mistakes: [], videos: []
  },

  tyson: {
    name: "Mike Tyson Push-Up", icon: "🥊", type: "reps", muscles: "Chest · shoulders · triceps · core · lats",
    rest: 75,
    levels: [
      { v: "Knee push-up into a short pike", sets: 3, lo: 6, hi: 8 },
      { v: "Floor version, feet on the floor", sets: 3, lo: 8, hi: 10 },
      { v: "Feet against a wall, deeper pike", sets: 3, lo: 8, hi: 12 },
      { v: "Wall version, 3-second lowering", sets: 3, lo: 8, hi: 10 }
    ],
    cues: [
      "Start in a push-up with your hands under your shoulders (feet against a wall for the harder versions).",
      "Do one push-up with your body in a straight line.",
      "At the top, push your hips back toward your heels into a pike, like yoga's downward dog.",
      "Drive forward out of the pike straight into the next push-up. Hips back, then drive.",
      "Breathe in as you lower, breathe out hard as you press and drive."
    ],
    mistakes: ["Letting your hips sag in the push-up.", "Hands too far forward. Keep them under your shoulders.", "Shrugging toward your ears. Push the floor away."],
    videos: [["j-oSVFU2eMc", "Explained (1 min)"], ["1JL33sz2z-U", "How-to (Buff Dudes)"], ["e8RJSXyN9MM", "Fix common mistakes"], ["t1bkjCbqlEs", "Beginner vs advanced"]]
  },

  pushHold: {
    name: "Push-Up Hold", icon: "💪", type: "hold", muscles: "Chest · shoulders · triceps · core",
    rest: 60,
    levels: [
      { v: "On your knees, chest a fist off the floor", secs: 20 },
      { v: "Full push-up, chest a fist off the floor", secs: 25 },
      { v: "Full push-up + backpack (or feet on a step)", secs: 30 },
      { v: "Feet up on a chair + backpack", secs: 35 }
    ],
    cues: [
      "Lower until your chest is about a fist above the floor.",
      "Elbows tucked in at your sides, body in one straight line.",
      "Don't just hang there: push the floor away as hard as you can the whole time.",
      "Shaking around 10 seconds is normal. Your brain is recruiting more muscle.",
      "Squeeze your glutes so your hips don't sag."
    ],
    mistakes: ["Hips sagging (dumps the load on your lower back).", "Holding your breath.", "Drifting up out of the bottom."],
    videos: [["liMTDAfz3FI", "Push-up hold explained"], ["bJU2YQm7zMM", "Isometric push-up guide"]]
  },

  split: {
    name: "Split Squat Hold", icon: "🦵", type: "hold2", muscles: "Quads · glutes · hips",
    rest: 60, switchSecs: 10,
    levels: [
      { v: "Hold a wall or chair for balance", secs: 20 },
      { v: "No support, back knee just above the floor", secs: 25 },
      { v: "Holding a loaded backpack", secs: 30 },
      { v: "Heavy backpack, deepest position", secs: 35 }
    ],
    cues: [
      "One foot forward, one foot back. Sink until your back knee is just above the floor.",
      "Chest up. It's okay to hold a wall or chair if you wobble.",
      "Stay LOW. The stretched bottom position carries over to the whole movement.",
      "As you tire, don't let your legs drift back up."
    ],
    mistakes: ["Only holding the easy top half.", "Front knee caving inward.", "Leaning way forward."],
    videos: [["9-E7YW2WAlM", "Split squat hold (PT)"], ["WPSXSBFsLIo", "Isometric split squat"]]
  },

  lsit: {
    name: "L-Sit (chairs)", icon: "🪑", type: "hold", muscles: "Abs · shoulders · triceps · hip flexors",
    rest: 60,
    levels: [
      { v: "Feet on floor, push until weight comes off them", secs: 10 },
      { v: "Tuck L-sit (knees to chest)", secs: 12 },
      { v: "One leg straight, one tucked", secs: 15 },
      { v: "Full L-sit, both legs straight", secs: 20 }
    ],
    cues: [
      "Two sturdy chairs side by side, a little wider than your hips. Make sure they can't slide.",
      "Hands on the seats, lock your arms, push down until your body lifts.",
      "Push the chairs away so your shoulders drop away from your ears.",
      "If your hips won't lift yet, pushing until your feet go light still counts."
    ],
    mistakes: ["Shrugging (loads your joints instead of muscles).", "Chairs that can slide or tip.", "Bent elbows."],
    videos: [["Ye15hKzVxFE", "L-sit using chairs"], ["K-c1xXiUWJE", "Tuck L-sit"], ["HxDP7SqggpI", "Zero to L-sit in 8 steps"]]
  },

  burst: {
    name: "All-Out Bursts", icon: "⚡", type: "burst", muscles: "Whole body: max strength",
    reps: 5, goSecs: 5, restSecs: 20, getReady: 4,
    levels: [
      { v: "Doorway press or towel pull, 5 × 5 sec" },
      { v: "Doorway press or towel pull, 5 × 5 sec" },
      { v: "Alternate: doorway press / towel pull, 5 × 5 sec" },
      { v: "Alternate: doorway press / towel pull, 5 × 5 sec" }
    ],
    cues: [
      "Towel pull: stand on the middle of a towel, grab both ends, elbows at 90°, and pull up like you're ripping it in half.",
      "Doorway press: stand in a doorway and push the frame like you're trying to move the wall.",
      "DON'T ease in. Go from nothing to everything as fast as you can.",
      "Push for 3–5 seconds while you breathe OUT, then relax. Every burst is a 10/10."
    ],
    mistakes: ["Easing into it slowly.", "Holding your breath.", "Bursts longer than 5 seconds."],
    videos: [["he9bM1z4B4o", "Towel overcoming isometrics"], ["ttHcFEaFmUM", "Doorway hold"], ["P2q7R69nMIY", "Door-frame presses"]]
  },

  hollow: {
    name: "Hollow Body Hold", icon: "🍌", type: "hold", muscles: "Abs · core",
    rest: 45,
    levels: [
      { v: "Tucked: knees bent, arms by your chest", secs: 20 },
      { v: "Legs straight, arms by your sides", secs: 25 },
      { v: "Full hollow: arms straight past your head", secs: 30 },
      { v: "Full hollow, longer hold", secs: 40 }
    ],
    cues: [
      "On your back, arms past your head, legs together.",
      "Press your LOWER BACK flat into the floor. That's the whole exercise.",
      "Lift shoulders and feet just off the floor into a shallow banana shape.",
      "If your back lifts, bend your knees and bring your arms in.",
      "Breathe through your nose."
    ],
    mistakes: ["Lower back peeling off the floor.", "Lifting legs too high (too easy).", "Holding your breath."],
    videos: [["Xk-JcNj6lfY", "How to: hollow hold"], ["uZqTUwq96iU", "Progressions (FitnessFAQs)"]]
  },

  handstand: {
    name: "Wall Handstand", icon: "🤸", type: "hold", muscles: "Shoulders · triceps · core",
    rest: 60,
    levels: [
      { v: "Feet on a chair, hips over hands (pike)", secs: 15 },
      { v: "Wall walk: feet partway up the wall", secs: 15 },
      { v: "Wall handstand, chest toward wall", secs: 20 },
      { v: "Wall handstand, longer hold", secs: 30 }
    ],
    cues: [
      "Back to the wall, hands on the floor, walk your feet up only as far as you can CONTROL.",
      "Arms straight. Push the floor away like you're trying to get taller.",
      "Squeeze your glutes so your back doesn't arch.",
      "Clear space around you. Walk down slowly.",
      "Wrist or shoulder pain? Skip this one today."
    ],
    mistakes: ["Banana back (arching).", "Bent arms.", "Going higher than you can control."],
    videos: [["ojAabVC9an8", "Start here"], ["Q9GEO05nDds", "Pike hold on chair"], ["lGIFTWsBXdw", "Handstand hold tutorial"]]
  },

  row: {
    name: "DB Bent-Over Row", icon: "🏋️", type: "weights", muscles: "Lats · mid back",
    rest: 75, sets: 3, lo: 8, hi: 12, step: 5, startWeight: 20,
    cues: [
      "Hinge at the hips, flat back, chest over the dumbbells.",
      "Pull the dumbbells to your hips, elbows close to your body.",
      "Squeeze your shoulder blades at the top, lower with control.",
      "This is where V-taper width and back thickness come from."
    ],
    mistakes: ["Rounding your back.", "Jerking the weight with your legs.", "Shrugging instead of rowing."],
    videos: [["6gvmcqr226U", "Quick form (PureGym)"], ["fFmwY2dA2ds", "Full tutorial"]]
  },

  fly: {
    name: "DB Reverse Fly", icon: "🦅", type: "weights", muscles: "Upper back · rear delts",
    rest: 60, sets: 3, lo: 10, hi: 15, step: 2.5, startWeight: 10,
    cues: [
      "Hinge forward, soft bend in the elbows, palms facing each other.",
      "Lift the dumbbells out to the sides, leading with your elbows.",
      "Squeeze between your shoulder blades. Light weight, strict form.",
      "Builds the rear delts and upper-back detail."
    ],
    mistakes: ["Going too heavy and swinging.", "Shrugging up toward your ears.", "Standing up out of the hinge."],
    videos: [["evXOlgLTPCw", "Bent-over reverse fly"], ["ttvfGg9d76c", "Bent-over raise (Scott Herman)"]]
  },

  shrug: {
    name: "DB Shrug", icon: "🏔️", type: "weights", muscles: "Traps · neck",
    rest: 60, sets: 3, lo: 10, hi: 15, step: 5, startWeight: 30,
    cues: [
      "Stand tall, dumbbells at your sides.",
      "Lift your shoulders straight UP toward your ears. Don't roll them.",
      "Pause 1 second at the top, lower slowly.",
      "Thick traps make the whole upper body look finished."
    ],
    mistakes: ["Rolling the shoulders.", "Bending the elbows.", "Bouncing the weight."],
    videos: [["cJRVVxmytaM", "How to (Scott Herman)"], ["g6qbq4Lf1FI", "Dumbbell shrugs"]]
  },

  /* ---------- resistance bands ---------- */
  facePull: {
    name: "Band Face Pull", icon: "🎯", type: "reps", muscles: "Rear delts · upper back · rotator cuff",
    rest: 45,
    levels: [
      { v: "Light band", sets: 3, lo: 12, hi: 15 },
      { v: "Medium band", sets: 3, lo: 12, hi: 15 },
      { v: "Medium band, 2-second squeeze", sets: 3, lo: 12, hi: 15 },
      { v: "Heavy band, 2-second squeeze", sets: 3, lo: 12, hi: 15 }
    ],
    cues: [
      "Anchor the band at face height (door anchor or around a post).",
      "Pull the band toward your forehead, hands splitting apart past your ears.",
      "Finish like a double-biceps pose: elbows high, thumbs pointing back.",
      "Great for posture and healthy shoulders with all the pushing you do."
    ],
    mistakes: ["Leaning back to cheat the rep.", "Elbows dropping below your shoulders.", "Going too heavy."],
    videos: [["CSP7YpPv3ds", "Band face pull (Men's Health)"], ["hbo-nSIEmXo", "Quick demo"]]
  },

  pullApart: {
    name: "Band Pull-Apart", icon: "↔️", type: "reps", muscles: "Upper back · rear delts",
    rest: 30,
    levels: [
      { v: "Light band", sets: 2, lo: 15, hi: 20 },
      { v: "Light band, 3 sets", sets: 3, lo: 15, hi: 20 },
      { v: "Medium band", sets: 3, lo: 15, hi: 20 },
      { v: "Medium band, 2-second pause", sets: 3, lo: 15, hi: 20 }
    ],
    cues: [
      "Hold the band at shoulder height, arms straight, hands shoulder-width apart.",
      "Pull it apart until it touches your chest, squeezing your shoulder blades together.",
      "Return slowly. Don't let your ribs flare or your shoulders shrug."
    ],
    mistakes: ["Bending the elbows.", "Shrugging toward your ears.", "Snapping back fast."],
    videos: [["bYsgk9SrJ48", "From physical therapists"], ["stwYTTPXubo", "How to"]]
  },

  pallof: {
    name: "Pallof Press", icon: "🧱", type: "reps", muscles: "Core (anti-rotation) · obliques",
    rest: 30, per: "per side",
    levels: [
      { v: "Light band, 2-second hold", sets: 2, lo: 8, hi: 10 },
      { v: "Medium band, 2-second hold", sets: 2, lo: 8, hi: 10 },
      { v: "Medium band, 3 sets", sets: 3, lo: 8, hi: 10 },
      { v: "Heavy band, 3-second hold", sets: 3, lo: 8, hi: 10 }
    ],
    cues: [
      "Anchor the band at chest height and stand side-on to it.",
      "Hold the band at your chest with both hands, step out until there's tension.",
      "Press straight out and hold. Don't let the band twist you.",
      "Do all your reps facing one way, then turn around for the other side."
    ],
    mistakes: ["Letting your hips rotate.", "Holding your breath.", "Standing too close (no tension)."],
    videos: [["y1fOBVtANdM", "Standing banded Pallof press"], ["HXrLaqNIkTs", "Quick demo"]]
  },

  /* ---------- calisthenics from zero ---------- */
  auRow: {
    name: "Australian Row", icon: "🚣", type: "reps", muscles: "Back · biceps (pull-up builder)",
    rest: 60,
    levels: [
      { v: "Body upright: high bar or table edge, feet close", sets: 2, lo: 5, hi: 10 },
      { v: "Walk feet forward: body at about 45°", sets: 2, lo: 8, hi: 10 },
      { v: "Body nearly horizontal under a low bar or table", sets: 3, lo: 8, hi: 12 },
      { v: "Feet up on a chair, body level", sets: 3, lo: 8, hi: 12 }
    ],
    cues: [
      "Grab a low bar, rings or the edge of a very sturdy table, arms straight, and lean back.",
      "Body in one straight line, heels on the floor. Pull your chest to the bar.",
      "Your feet are the weight selector: walk them forward to make it harder, back to make it easier.",
      "Pick an angle where you get 5–10 clean reps with a couple left in the tank."
    ],
    mistakes: ["Hips sagging.", "Shrugging up instead of pulling back.", "A table or bar that can tip. Test it first."],
    videos: [["FKKZRwBJDxE", "Table rows at home"], ["9fItzuh9Iok", "Inverted rows"], ["5W8F6MzZ8Rk", "Row progressions"]]
  },

  benchSquat: {
    name: "Bench Squat → Pistol", icon: "🪜", type: "reps", muscles: "Quads · glutes · balance",
    rest: 60,
    levels: [
      { v: "Stand up from a bench or chair, no hands", sets: 2, lo: 8, hi: 10 },
      { v: "Barely touch the seat, stand right back up", sets: 2, lo: 10, hi: 12 },
      { v: "Lower, slower: 3 seconds down, tap, stand", sets: 3, lo: 8, hi: 12 },
      { v: "One leg: stand from the bench with light hand help (per leg)", sets: 2, lo: 5, hi: 8 }
    ],
    cues: [
      "Sit back to a sturdy bench or chair, arms forward for balance.",
      "Stand up without using your hands. Drive through your whole foot.",
      "Progress by touching the seat lighter and lowering slower, then by going one leg at a time.",
      "That last level is your first step toward a pistol squat."
    ],
    mistakes: ["Plopping down onto the seat.", "Knees caving in.", "Using momentum to rock up."],
    videos: [["9FwV5CKn9-Y", "Chair sit to stand"], ["vq5-vdgJc0I", "First pistol squat progression"], ["PZlLHZ4Venw", "Pistol squat: 4 steps"]]
  },

  /* ---------- full-body gap fillers ---------- */
  lateralRaise: {
    name: "DB Lateral Raise", icon: "🪽", type: "weights", muscles: "Side delts (shoulder width)",
    rest: 60, sets: 3, lo: 12, hi: 15, step: 2.5, startWeight: 10,
    cues: ["Stand tall, slight bend in the elbows.", "Raise the dumbbells out to the sides to shoulder height, leading with your elbows.", "Lower slowly. Light weight, no swinging.", "Side delts are what make your shoulders look wide."],
    mistakes: ["Swinging the weight up.", "Shrugging.", "Going above shoulder height."],
    videos: [["PzsMitRdI_8", "Lateral raise in 2 min"], ["Y29xKcze8Ik", "Form tutorial"]]
  },
  curl: {
    name: "DB Curl + Hammer Curl", icon: "💪", type: "weights", muscles: "Biceps · brachialis · forearms",
    rest: 60, sets: 3, lo: 10, hi: 12, step: 5, startWeight: 20,
    cues: ["Set 1: palms up (regular curl). Set 2: palms facing each other (hammer curl).", "Elbows pinned to your sides. Curl up, squeeze, lower slowly.", "Hammer curls also build the brachialis and forearms for thicker arms."],
    mistakes: ["Swinging your body.", "Elbows drifting forward.", "Dropping the weight on the way down."],
    videos: [["XE_pHwbst04", "Dumbbell curl form"], ["BRVDS6HVR9Q", "Hammer curls"]]
  },
  ohExt: {
    name: "DB Overhead Triceps Ext", icon: "🔱", type: "weights", muscles: "Triceps (long head)",
    rest: 60, sets: 3, lo: 10, hi: 12, step: 5, startWeight: 25,
    cues: ["Hold one dumbbell with both hands over your head.", "Lower it behind your head by bending your elbows, keep elbows pointing up.", "Press back up. Overhead is the only way to fully stretch the triceps' long head.", "Triceps are about two-thirds of your upper arm."],
    mistakes: ["Elbows flaring way out.", "Arching your lower back.", "Going too heavy too soon."],
    videos: [["-Vyt2QdsR7E", "Standing overhead extension"], ["nRiJVZDpdL0", "Triceps extensions"]]
  },
  rdl: {
    name: "DB Romanian Deadlift", icon: "🦵", type: "weights", muscles: "Hamstrings · glutes · lower back",
    rest: 75, sets: 3, lo: 10, hi: 12, step: 5, startWeight: 30,
    cues: ["Dumbbells in front of your thighs, soft knees.", "Push your hips BACK and slide the weights down your legs with a flat back.", "Stop when you feel a big hamstring stretch (around mid-shin), then drive your hips forward to stand.", "Hamstrings get skipped by most people. This fixes that."],
    mistakes: ["Rounding your back.", "Squatting down instead of hinging.", "Weights drifting away from your legs."],
    videos: [["hQgFixeXdZo", "Dumbbell RDL technique"], ["5WxMW-Fu5KU", "Quick demo"]]
  },
  gluteBridge: {
    name: "Glute Bridge", icon: "🍑", type: "reps", muscles: "Glutes · hamstrings",
    rest: 40,
    levels: [
      { v: "Two-leg bridge, 2-second squeeze at the top", sets: 2, lo: 12, hi: 15 },
      { v: "Two-leg bridge, 3-second hold at the top", sets: 2, lo: 12, hi: 15 },
      { v: "Single-leg bridge (per leg)", sets: 2, lo: 8, hi: 12 },
      { v: "Hip thrust: shoulders on the couch, dumbbell on your hips", sets: 3, lo: 10, hi: 15 }
    ],
    cues: ["On your back, knees bent, feet flat and close to your butt.", "Drive through your heels and lift your hips until your body is straight from knees to shoulders.", "Squeeze your glutes hard at the top. Your glutes are the biggest muscle you have."],
    mistakes: ["Arching your lower back instead of squeezing glutes.", "Pushing through your toes.", "Rushing the reps."],
    videos: [["OUgsJ8-Vi0E", "Perfect glute bridge"], ["L9KZfxT654Y", "Quick form"]]
  },
  calfRaise: {
    name: "Calf Raise", icon: "🦶", type: "reps", muscles: "Calves",
    rest: 30,
    levels: [
      { v: "Both feet, on the floor", sets: 2, lo: 15, hi: 20 },
      { v: "Both feet on a step, full stretch at the bottom", sets: 2, lo: 15, hi: 20 },
      { v: "Single-leg on a step (per leg)", sets: 2, lo: 10, hi: 15 },
      { v: "Single-leg on a step holding a dumbbell (per leg)", sets: 2, lo: 10, hi: 15 }
    ],
    cues: ["Hold a wall for balance. Rise up as high as you can, pause, lower slowly.", "First set straight-legged (works the big calf muscle). Second set with knees slightly bent (works the soleus underneath).", "Calves respond well to frequent training, so they show up twice a week."],
    mistakes: ["Bouncing.", "Half reps.", "Rolling onto the outside of your foot."],
    videos: [["pmRJrKfnosU", "Calf raise on a step"], ["ElcvJ0kjt6c", "Single-leg calf raise"]]
  },
  bandPulldown: {
    name: "Band Lat Pulldown", icon: "🪂", type: "reps", muscles: "Lats (back width) · biceps",
    rest: 45,
    levels: [
      { v: "Light band, kneeling", sets: 2, lo: 12, hi: 15 },
      { v: "Medium band, kneeling", sets: 2, lo: 12, hi: 15 },
      { v: "Heavy band", sets: 3, lo: 10, hi: 12 },
      { v: "Heavy band, 3-second lowering", sets: 3, lo: 10, hi: 12 }
    ],
    cues: ["Anchor the band high (top of a door). Kneel facing it, arms straight up.", "Pull your elbows down to your sides like you're putting them in your back pockets.", "Pulling from above builds back WIDTH (the V-taper). If you get a pull-up bar, swap in slow pull-up negatives."],
    mistakes: ["Leaning way back.", "Shrugging.", "Letting the band snap your arms up."],
    videos: [["2K6U6ScTdUI", "Band lat pulldown"], ["BEHY9CwiWPI", "Lat pulldown setup at home"]]
  },
  pikePush: {
    name: "Pike Push-Up", icon: "🔺", type: "reps", muscles: "Shoulders · triceps",
    rest: 45,
    levels: [
      { v: "Hands on a bench, hips high", sets: 2, lo: 6, hi: 10 },
      { v: "Floor pike push-up", sets: 2, lo: 6, hi: 10 },
      { v: "Floor pike, deeper range", sets: 3, lo: 6, hi: 10 },
      { v: "Feet up on a chair (elevated pike)", sets: 3, lo: 6, hi: 10 }
    ],
    cues: ["Hips high like an upside-down V, hands shoulder-width.", "Lower the top of your head toward the floor in front of your hands, elbows angled back.", "Press back up. This is the bridge to handstand push-ups."],
    mistakes: ["Flattening into a regular push-up.", "Elbows flaring straight out.", "Crashing your head down."],
    videos: [["eG20L9cl81w", "Pike push-ups made easy"], ["fXgou2W10ok", "Pike push-up progressions"]]
  },
  benchDip: {
    name: "Bench Dip", icon: "🪑", type: "reps", muscles: "Triceps · chest · front delts",
    rest: 45,
    levels: [
      { v: "Knees bent, feet close", sets: 2, lo: 6, hi: 10 },
      { v: "Knees bent, feet farther out", sets: 2, lo: 8, hi: 12 },
      { v: "Legs straight", sets: 3, lo: 8, hi: 12 },
      { v: "Feet up on a second chair", sets: 3, lo: 8, hi: 12 }
    ],
    cues: ["Hands on the edge of a sturdy bench or chair behind you, fingers forward.", "Lower until your upper arms are about parallel to the floor, no deeper.", "Press back up. Keep your back close to the bench.", "Any shoulder pinch: stop and swap for overhead extensions."],
    mistakes: ["Dropping too deep.", "Shoulders rolling forward.", "A chair that can slide."],
    videos: [["rjdpMVtMehw", "Triceps dip on a chair"], ["E7WwqwD7NWE", "Beginner-friendly dips"]]
  },
  bulgarian: {
    name: "Bulgarian Split Squat", icon: "🏔️", type: "reps", muscles: "Quads · glutes (one leg at a time)",
    rest: 45,
    levels: [
      { v: "Back foot on the floor, hold a support (per leg)", sets: 2, lo: 8, hi: 10 },
      { v: "Back foot on a bench, hold a support (per leg)", sets: 2, lo: 8, hi: 10 },
      { v: "Back foot on a bench, no support (per leg)", sets: 2, lo: 8, hi: 12 },
      { v: "Back foot on a bench, holding dumbbells (per leg)", sets: 3, lo: 8, hi: 12 }
    ],
    cues: ["Back foot up on a bench, front foot a big step forward.", "Drop straight down until your front thigh is about parallel.", "Drive up through your front heel. Do all reps on one leg, then switch."],
    mistakes: ["Front foot too close to the bench.", "Front knee caving in.", "Bouncing off the bottom."],
    videos: [["vgn7bSXkgkA", "Bulgarian split squat setup"], ["beqcqA6I0oM", "Bodyweight version"]]
  },
  declinePush: {
    name: "Decline Push-Up", icon: "📐", type: "reps", muscles: "Upper chest · shoulders · triceps",
    rest: 45,
    levels: [
      { v: "Regular floor push-ups", sets: 2, lo: 8, hi: 12 },
      { v: "Feet on a low step", sets: 2, lo: 8, hi: 12 },
      { v: "Feet on a chair", sets: 3, lo: 8, hi: 12 },
      { v: "Feet on a chair, 3-second lowering", sets: 3, lo: 8, hi: 10 }
    ],
    cues: ["Feet up, hands on the floor a little wider than your shoulders.", "Body in one straight line. Lower your chest to the floor, press up.", "Feet up shifts the work to your upper chest and shoulders."],
    mistakes: ["Hips sagging.", "Head dropping first.", "Half reps."],
    videos: [["5QFjmotLfW4", "Decline push-up form"], ["QBlYp-EwHlo", "Quick demo"]]
  },

  /* ---------- Total Flex Compact (2 Power Pods, handles, ankle cuffs, foot plate; no Power Bar / Leg Extension) + no-equipment alternatives ---------- */
  tfRow: { name: "Total Flex Seated Row", icon: "🚣", type: "reps", muscles: "Back · biceps", rest: 60, levels: tfLevels(10, 15),
    cues: ["Sit facing the foot end, grab the cord handles, sit tall.", "Pull the handles to your lower ribs, elbows close to your body, squeeze your shoulder blades.", "Let the cords pull your arms forward slowly."],
    mistakes: ["Leaning way back.", "Shrugging.", "Letting the cords snap back."], videos: [["ovn27-bSHj4", "Seated cord/band row"], ["zRXzr6iwtzw", "Total Flex full workout"]] },
  tfLatPull: { name: "Total Flex Lat Pull", icon: "🪂", type: "reps", muscles: "Lats (back width) · biceps", rest: 60, levels: tfLevels(10, 15),
    cues: ["Set the cords so you're pulling down from above (or reaching forward and up).", "Drive your elbows down toward your back pockets, chest up.", "This is your vertical pull for back width."],
    mistakes: ["Pulling with your hands only.", "Shrugging.", "Rushing the return."], videos: [["94A3JVWqpdg", "Seated lat pull with a band"], ["zRXzr6iwtzw", "Total Flex full workout"]] },
  tfCurl: { name: "Total Flex Curl + Hammer Curl", icon: "💪", type: "reps", muscles: "Biceps · forearms", rest: 60, levels: tfLevels(10, 15),
    cues: ["Stand on the foot plate (or sit facing the Power Pods), handles in hand.", "Alternate sets: palms up, then palms facing each other (hammer).", "Elbows pinned, curl up, squeeze, lower slowly."],
    mistakes: ["Swinging.", "Elbows drifting forward."], videos: [["pXS-fSPWpk8", "Band/cord biceps curls"]] },
  tfTriExt: { name: "Total Flex Overhead Triceps Ext", icon: "🔱", type: "reps", muscles: "Triceps (long head)", rest: 60, levels: tfLevels(10, 15),
    cues: ["Face away from the cord anchor, handles behind your head, elbows pointing up.", "Straighten your arms overhead, then let the cords bend your elbows back slowly.", "Overhead stretches the triceps' long head."],
    mistakes: ["Elbows flaring wide.", "Arching your back."], videos: [["8-q04odgg4M", "Overhead triceps extension with cords"], ["QBqgNeHxQPE", "Total Flex triceps"]] },
  tfKickback: { name: "Total Flex Triceps Kickback", icon: "⬇️", type: "reps", muscles: "Triceps", rest: 45, levels: tfLevels(12, 15),
    cues: ["Lean forward slightly, elbows tucked at your sides.", "Straighten your arms back against the cords, squeeze the back of your arms.", "Only your forearms move."],
    mistakes: ["Swinging the shoulder.", "Elbows dropping."], videos: [["YGkG8ApcqTE", "Cord/band triceps kickback"], ["QBqgNeHxQPE", "Total Flex triceps"]] },
  tfLateral: { name: "Total Flex Lateral Raise", icon: "🪽", type: "reps", muscles: "Side delts", rest: 60, levels: tfLevels(12, 15),
    cues: ["Handles at your sides, slight bend in the elbows.", "Raise out to the sides to shoulder height, leading with the elbows.", "Lower slowly."],
    mistakes: ["Shrugging.", "Swinging."], videos: [["yfNg5sFndbw", "Band lateral raise"]] },
  tfRearFly: { name: "Total Flex Low Reverse Fly", icon: "🦅", type: "reps", muscles: "Rear delts · upper back", rest: 60, levels: tfLevels(12, 15),
    cues: ["Sit or lean forward, arms in front with a soft bend.", "Open your arms out wide against the cords, squeezing between your shoulder blades.", "Return slowly."],
    mistakes: ["Shrugging.", "Bending the elbows into a row."], videos: [["cyihFNmsq-A", "Reverse fly with cords/bands"]] },
  tfShrug: { name: "Total Flex Shrug", icon: "🏔️", type: "reps", muscles: "Traps", rest: 60, levels: tfLevels(12, 15),
    cues: ["Stand on the foot plate holding the handles at your sides, arms straight.", "Lift your shoulders straight up to your ears, pause, lower slowly."],
    mistakes: ["Rolling the shoulders.", "Bending the elbows."], videos: [["J1FN3qkIauE", "Shrugs with a band"]] },
  tfHighRow: { name: "Total Flex High Row", icon: "🎯", type: "reps", muscles: "Rear delts · upper back", rest: 45, levels: tfLevels(12, 15),
    cues: ["Pull the handles toward your face with elbows high and wide, like a face pull.", "Squeeze your shoulder blades, return slowly. Great for posture."],
    mistakes: ["Elbows dropping low.", "Leaning back."], videos: [["cyihFNmsq-A", "Rear delts with cords/bands"]] },
  tfShoulderPress: { name: "Total Flex Shoulder Press", icon: "⬆️", type: "reps", muscles: "Shoulders · triceps", rest: 60, levels: tfLevels(10, 12),
    cues: ["Seated, handles at shoulder height, palms forward.", "Press straight up overhead, lower with control.", "Total Flex calls one version the Rear Shoulder Press."],
    mistakes: ["Arching your lower back.", "Flaring elbows straight out."], videos: [["mpiduE3C-Hc", "Seated cord/band shoulder press"]] },
  deadBug: { name: "Dead Bug", icon: "🐞", type: "reps", muscles: "Deep core", rest: 30, per: "per side",
    levels: [{ v: "Arms only, feet on the floor", sets: 2, lo: 8, hi: 10 }, { v: "Opposite arm + leg", sets: 2, lo: 8, hi: 10 }, { v: "Opposite arm + leg, 3-second reach", sets: 3, lo: 8, hi: 10 }, { v: "Both legs out, hold 2 seconds", sets: 3, lo: 8, hi: 10 }],
    cues: ["On your back, arms straight up, knees bent 90° over your hips.", "Lower the opposite arm and leg slowly while your lower back stays glued to the floor.", "Return and switch sides."],
    mistakes: ["Lower back arching.", "Moving fast."], videos: [["GbSC02oU3To", "Dead bug (physical therapists)"], ["o4GKiEoYClI", "Quick demo"]] },
  hingeRDL: { name: "Hip Hinge RDL (no dumbbells)", icon: "🦵", type: "reps", muscles: "Hamstrings · glutes · lower back", rest: 60,
    levels: [{ v: "Bodyweight, hands on hips", sets: 3, lo: 12, hi: 15 }, { v: "Holding a loaded backpack", sets: 3, lo: 10, hi: 15 }, { v: "Heavy backpack, 3-second lowering", sets: 3, lo: 10, hi: 12 }, { v: "Single-leg, bodyweight (hold a wall)", sets: 3, lo: 8, hi: 12 }],
    cues: ["Soft knees, push your hips BACK with a flat back until you feel a big hamstring stretch.", "Drive your hips forward to stand tall and squeeze your glutes.", "Hold a loaded backpack against your chest to make it harder."],
    mistakes: ["Rounding your back.", "Squatting down instead of hinging."], videos: [["TYzHvpqEs6s", "RDL tutorial (no weight)"], ["b6KFRpuMpOs", "Bodyweight hip hinge"]] },
  ytRaise: { name: "Prone Y-T Raise", icon: "✈️", type: "reps", muscles: "Rear + side delts · upper back", rest: 45,
    levels: [{ v: "Y and T, thumbs up", sets: 2, lo: 8, hi: 10 }, { v: "Y and T, 2-second hold", sets: 2, lo: 10, hi: 12 }, { v: "Y, T and W", sets: 3, lo: 10, hi: 12 }, { v: "Y, T and W holding water bottles", sets: 3, lo: 10, hi: 12 }],
    cues: ["Lie face down, forehead on a towel.", "Lift your arms into a Y, lower; then out to a T, lower. Thumbs up, squeeze your shoulder blades."],
    mistakes: ["Lifting your head.", "Shrugging."], videos: [["QdGTI4Lshg4", "Prone Y-T-W"]] },
  doorLatPull: { name: "Isometric Lat Pull", icon: "🚪", type: "hold", muscles: "Lats · biceps", rest: 30,
    levels: [{ v: "Pull down on a doorframe or towel over a door, 7/10 effort", secs: 10 }, { v: "8/10 effort", secs: 12 }, { v: "Hard pull", secs: 15 }, { v: "All-out pull, breathe out", secs: 15 }],
    cues: ["Reach up and grip the top of a doorframe (or a towel looped over a closed door).", "Pull your elbows down hard as if doing a pull-up, without moving. Breathe out."],
    mistakes: ["Holding your breath.", "Shrugging."], videos: [["DdLIzg8MNKc", "Isometric lat pulldown"]] },

  /* ---------- arm builder (Sunday) ---------- */
  diamondPush: {
    name: "Diamond Push-Up", icon: "💎", type: "reps", muscles: "Triceps · inner chest",
    rest: 40,
    levels: [
      { v: "On your knees, hands close together", sets: 3, lo: 10, hi: 15 },
      { v: "On your knees, 4 sets", sets: 4, lo: 12, hi: 15 },
      { v: "Full diamond push-up", sets: 3, lo: 8, hi: 12 },
      { v: "Full diamond push-up, 4 sets", sets: 4, lo: 10, hi: 15 }
    ],
    cues: ["Hands close together under your chest, thumbs and fingers making a diamond (or just close if your wrists complain).", "Elbows stay tucked back along your ribs.", "Lower your chest to your hands, press up. Start on your knees and build to full reps."],
    mistakes: ["Elbows flaring out.", "Hips sagging.", "Half reps."],
    videos: [["dmoHFWt-Mms", "Diamond push-ups on knees"], ["J0DnG1_S92I", "How to: diamond push-up"]]
  },
  sphinxPush: {
    name: "Sphinx Push-Up", icon: "🦁", type: "reps", muscles: "Triceps · core",
    rest: 40,
    levels: [
      { v: "On your knees", sets: 3, lo: 8, hi: 12 },
      { v: "On your knees, 4 sets", sets: 4, lo: 12, hi: 15 },
      { v: "Full (from your toes)", sets: 3, lo: 8, hi: 12 },
      { v: "Full, 4 sets", sets: 4, lo: 10, hi: 15 }
    ],
    cues: ["Start in a forearm plank, hands a little in front of your face.", "Press through your palms to straighten your arms and lift your forearms off the floor.", "Lower back down to your forearms with control. Pure triceps."],
    mistakes: ["Hips piking up.", "Dropping down fast.", "Hands too far forward (hard on elbows)."],
    videos: [["ct8t0CrHrmA", "Sphinx push-up tutorial"], ["xeftAvj2PNU", "Sphinx push-ups for triceps"]]
  },
  bandPushdown: {
    name: "Band Triceps Pushdown", icon: "⬇️", type: "reps", muscles: "Triceps",
    rest: 30,
    levels: [
      { v: "Light band", sets: 2, lo: 12, hi: 15 },
      { v: "Medium band", sets: 2, lo: 12, hi: 15 },
      { v: "Medium band, 3 sets", sets: 3, lo: 12, hi: 15 },
      { v: "Heavy band, 2-second squeeze", sets: 3, lo: 10, hi: 15 }
    ],
    cues: ["Anchor the band high (top of a door). Elbows pinned to your sides.", "Push your hands down until your arms are straight, squeeze the back of your arms.", "Let it come back up slowly. Only your forearms move."],
    mistakes: ["Elbows drifting forward.", "Leaning your body into it.", "Letting the band snap back."],
    videos: [["Y3CDzx-oj3k", "Band triceps pushdowns"], ["qyZmxVS5_Z0", "Pushdown with a door anchor"]]
  },

  /* ---------- Morning Abs (optional daily) ---------- */
  crucifix: {
    name: "Crucifix Crunch", icon: "✝️", type: "reps", muscles: "Upper + lower abs",
    rest: 30,
    levels: [
      { v: "Knees bent, reach toward your heels", sets: 3, lo: 8, hi: 10 },
      { v: "Knees bent, touch your heels", sets: 3, lo: 10, hi: 12 },
      { v: "Legs straighter, touch your heels", sets: 3, lo: 12, hi: 15 },
      { v: "Full crucifix, 1-second squeeze each rep", sets: 3, lo: 12, hi: 15 }
    ],
    cues: ["On your back, arms straight out to the sides, legs straight: a cross shape.", "Crunch in: shoulders up, knees in, reach both hands to your heels.", "Squeeze your abs for a second, then open back out slowly. Head stays off the floor; your abs lift, not your neck."],
    mistakes: ["Yanking with your neck.", "Letting your head rest between reps.", "Rushing the way down."],
    videos: [["PFYACey7wU8", "Crucifix crunch"], ["McgwK-u1gv0", "Quick demo"]]
  },
  legHold: { name: "Leg Hold", icon: "🦵", type: "move", muscles: "Lower abs",
    cues: ["Hands under your hips, lift straight legs until your heels just clear the floor.", "Point your toes, keep breathing, hold."], mistakes: ["Lower back lifting."], videos: [["ANVdMDaYRts", "Flutter kicks & leg holds"]] },
  hollowMove: { name: "Hollow Hold", icon: "🍌", type: "move", muscles: "Abs",
    cues: ["Shoulders up, arms back past your head, lower back glued to the floor.", "If your back lifts, raise your legs a little higher."], mistakes: ["Lower back lifting."], videos: [["Xk-JcNj6lfY", "How to: hollow hold"]] },
  flutter: { name: "Flutter Kicks", icon: "🌊", type: "move", muscles: "Lower abs · hip flexors",
    cues: ["Stay in the hollow position and kick your legs in small, fast kicks a few inches up and down.", "Everything else stays tight. Shaking is your limit break. Don't stop."], mistakes: ["Big sloppy kicks.", "Lower back lifting."], videos: [["ANVdMDaYRts", "How to: flutter kicks"], ["ZEjloSZwXqI", "Quick demo"]] },
  sideRaiseL: { name: "Side Plank Raise (left)", icon: "📏", type: "move", muscles: "Obliques",
    cues: ["On your left elbow, feet stacked, body in a straight line.", "Lower your hips a few inches and lift back up. Slow, no bouncing. Bottom knee down if needed."], mistakes: ["Rolling forward.", "Bouncing."], videos: [["BWQRVB4LyFI", "Side plank hip dips"], ["LgaYt4Hi6-g", "Side plank with hip lifts"]] },
  sideRaiseR: { name: "Side Plank Raise (right)", icon: "📏", type: "move", muscles: "Obliques",
    cues: ["Switch to your right elbow.", "Hips down a few inches, back up to a straight line. Slow and steady."], mistakes: ["Rolling forward.", "Bouncing."], videos: [["BWQRVB4LyFI", "Side plank hip dips"]] },
  holdSeries: {
    name: "Ab Hold Series", icon: "🔥", type: "circuit", muscles: "Lower abs · full core",
    moves: ["legHold", "hollowMove", "flutter"], roundRest: 45,
    levels: [
      { v: "20 seconds each, no rest", work: 20, rest: 0, rounds: 1 },
      { v: "30 seconds each, no rest", work: 30, rest: 0, rounds: 1 },
      { v: "30 seconds each, 2 rounds", work: 30, rest: 0, rounds: 2 },
      { v: "40 seconds each, 2 rounds", work: 40, rest: 0, rounds: 2 }
    ],
    cues: ["Three holds back to back with no rest: leg hold, hollow hold, flutter kicks.", "Lower back stays pressed into the floor the whole time.", "Try to beat last week's time."],
    mistakes: ["Lower back lifting.", "Holding your breath."],
    videos: [["ANVdMDaYRts", "Flutter kicks & leg holds"], ["Xk-JcNj6lfY", "Hollow hold"]]
  },
  sideRaises: {
    name: "Side Plank Raises", icon: "📏", type: "circuit", muscles: "Obliques",
    moves: ["sideRaiseL", "sideRaiseR"], roundRest: 30,
    levels: [
      { v: "20 seconds each side (bottom knee down)", work: 20, rest: 10, rounds: 1 },
      { v: "30 seconds each side", work: 30, rest: 10, rounds: 1 },
      { v: "45 seconds each side", work: 45, rest: 10, rounds: 1 },
      { v: "45 seconds each side, 2 rounds", work: 45, rest: 10, rounds: 2 }
    ],
    cues: ["Elbow under your shoulder, feet stacked, lift into a straight line.", "Lower your hips a few inches and lift back up, slow and controlled.", "Then switch sides."],
    mistakes: ["Rolling forward.", "Bouncing."],
    videos: [["BWQRVB4LyFI", "Side plank hip dips"], ["LgaYt4Hi6-g", "Side plank with hip lifts"]]
  },

  /* ---------- Army PRT moves (used in circuits) ---------- */
  bentLeg: { name: "Bent-Leg Raise", icon: "🦿", type: "move", muscles: "Lower abs · hip flexors",
    cues: ["On your back, hands under your hips, knees bent 90°.", "Lift and lower your legs slowly. Keep your lower back pressed down."],
    mistakes: ["Lower back arching off the floor."], videos: [["AlLxeah6aeE", "Army: bent-leg raise"], ["-Td3JecGhIg", "Army: 4 for the Core"]] },
  sideL: { name: "Side Bridge (left)", icon: "📐", type: "move", muscles: "Obliques · hips",
    cues: ["On your left forearm, elbow under your shoulder, knees bent or legs straight.", "Lift your hips into a straight line and hold. Raise the top leg to make it harder."],
    mistakes: ["Hips sagging."], videos: [["-Td3JecGhIg", "Army: 4 for the Core"]] },
  sideR: { name: "Side Bridge (right)", icon: "📐", type: "move", muscles: "Obliques · hips",
    cues: ["Switch to your right forearm.", "Hips up, straight line from shoulders to knees or feet."],
    mistakes: ["Hips sagging."], videos: [["-Td3JecGhIg", "Army: 4 for the Core"]] },
  backBridge: { name: "Back Bridge", icon: "🌉", type: "move", muscles: "Glutes · lower back",
    cues: ["On your back, knees bent, feet flat.", "Drive your hips up into a straight line and squeeze your glutes. Lift one foot to make it harder."],
    mistakes: ["Arching your lower back instead of using glutes."], videos: [["-Td3JecGhIg", "Army: 4 for the Core"]] },
  quadraplex: { name: "Quadraplex", icon: "🐕", type: "move", muscles: "Back · glutes · shoulders",
    cues: ["On hands and knees.", "Reach one arm forward and the opposite leg back, hold, switch sides. Keep your back flat."],
    mistakes: ["Twisting your hips.", "Rushing."], videos: [["-Td3JecGhIg", "Army: 4 for the Core"]] },
  hrpu: { name: "Hand-Release Push-Up", icon: "🎖️", type: "move", muscles: "Chest · triceps · shoulders",
    cues: ["Lower all the way to the floor, lift your hands off for a moment, then press back up.", "Body stays straight. Drop to your knees to keep good form."],
    mistakes: ["Worming up hips first."], videos: [["9mO6ygDS7y4", "Army: hand-release push-up"], ["_FduDctRGlM", "National Guard demo"]] },
  airSquat: { name: "Air Squat", icon: "🪑", type: "move", muscles: "Quads · glutes",
    cues: ["Feet shoulder-width, sit back and down, chest up.", "Tap a chair behind you if you need a depth target."],
    mistakes: ["Knees caving in.", "Heels lifting."], videos: [["P-yaD24bUE8", "Bodyweight squat form"], ["8uoaYwS6iFM", "Squat (IU Health)"]] },
  squatThrust: { name: "Step-Back Squat Thrust", icon: "⬇️", type: "move", muscles: "Full body · conditioning",
    cues: ["Squat, hands to the floor, STEP back one foot at a time to a plank.", "Step forward and stand up. No jumping. Easy on the knees."],
    mistakes: ["Hips sagging in the plank.", "Rushing and losing form."], videos: [["I4dqZX8gJ6M", "No-jump beginner burpee"], ["4bkOIruGAho", "Step-back burpee"]] },
  climber: { name: "Slow Mountain Climber", icon: "⛰️", type: "move", muscles: "Core · shoulders · conditioning",
    cues: ["Plank on your hands, shoulders over wrists.", "Drive one knee toward your chest, then the other. Steady, controlled rhythm."],
    mistakes: ["Hips piking up high.", "Bouncing."], videos: [["7LmA4zSitc4", "Slow mountain climbers"], ["ruQ4ZwncXBg", "Marines demo"]] },
  plank: { name: "Plank", icon: "🪵", type: "move", muscles: "Core · shoulders",
    cues: ["Forearms under shoulders, body in one straight line.", "Squeeze glutes and brace like someone's about to poke your stomach. Knees down if needed."],
    mistakes: ["Hips sagging or piking.", "Holding your breath."], videos: [["6LqqeBtFn9M", "Perfect plank"], ["u6ZelKyUM6g", "Plank the right way"]] },

  armyCore: {
    name: "Army 4 for the Core", icon: "🎖️", type: "circuit", muscles: "Core endurance (US Army PRT)",
    moves: ["bentLeg", "sideL", "sideR", "backBridge", "quadraplex"],
    levels: [
      { v: "30 seconds each move", work: 30, rest: 15, rounds: 1 },
      { v: "40 seconds each move", work: 40, rest: 15, rounds: 1 },
      { v: "50 seconds each move", work: 50, rest: 10, rounds: 1 },
      { v: "60 seconds each move (Army standard)", work: 60, rest: 10, rounds: 1 }
    ],
    cues: ["The Army's daily core routine: bent-leg raise, side bridges, back bridge and quadraplex.", "Slow and controlled. Breathe the whole time."],
    mistakes: ["Rushing.", "Lower back arching."],
    videos: [["-Td3JecGhIg", "US Army: 4 for the Core"], ["AlLxeah6aeE", "Bent-leg raise detail"]]
  },

  milCircuit: {
    name: "Military Circuit", icon: "🪖", type: "circuit", muscles: "Full body · conditioning",
    moves: ["hrpu", "airSquat", "squatThrust", "climber", "plank"],
    roundRest: 45,
    levels: [
      { v: "2 rounds · 20 s on / 40 s off", work: 20, rest: 40, rounds: 2 },
      { v: "3 rounds · 30 s on / 30 s off", work: 30, rest: 30, rounds: 3 },
      { v: "3 rounds · 40 s on / 20 s off", work: 40, rest: 20, rounds: 3 },
      { v: "4 rounds · 45 s on / 15 s off", work: 45, rest: 15, rounds: 4 }
    ],
    cues: ["Hand-release push-ups, air squats, step-back squat thrusts, mountain climbers, plank.", "Steady pace. Count your reps each round and try to match them.", "Low impact: step, don't jump."],
    mistakes: ["Sprinting the first round and dying after.", "Sloppy form when tired."],
    videos: [["9mO6ygDS7y4", "Hand-release push-up"], ["I4dqZX8gJ6M", "Step-back squat thrust"], ["7LmA4zSitc4", "Slow mountain climbers"]]
  },

  /* ---------- treadmill ---------- */
  inclineWalk: {
    name: "Incline Walk", icon: "🚶", type: "cardio", muscles: "Fat burning · legs · heart",
    levels: [
      { v: "20 min · 5% incline", seg: [["Warm up", 3, "2.8", 1], ["Steady", 15, "3.0", 5], ["Cool down", 2, "2.5", 0]] },
      { v: "25 min · 7% incline", seg: [["Warm up", 3, "2.8", 2], ["Steady", 20, "3.0", 7], ["Cool down", 2, "2.5", 0]] },
      { v: "30 min · 9% incline", seg: [["Warm up", 3, "2.8", 2], ["Steady", 25, "3.0", 9], ["Cool down", 2, "2.5", 0]] },
      { v: "35 min · 12% incline", seg: [["Warm up", 3, "2.8", 3], ["Steady", 30, "3.1", 12], ["Cool down", 2, "2.5", 0]] }
    ],
    cues: ["Hands OFF the rails. Stand tall, normal stride.", "You should be able to talk in short sentences.", "Too hard? Drop the incline before the speed.", "Shins or calves complaining? Back off a level for a week."],
    mistakes: ["Hanging on the handrails.", "Leaning forward.", "Jumping levels too fast."],
    videos: [["9ccVxEvWtpA", "How to walk on an incline"], ["NAsObfFJXvE", "Incline walk (12-3-30)"]]
  },

  walkIntervals: {
    name: "Treadmill Intervals", icon: "🏃", type: "cardio", muscles: "Conditioning · fat loss",
    levels: [
      { v: "5 rounds: 1 min brisk / 2 min easy", seg: intervals(5, "3.4", 4) },
      { v: "6 rounds: brisk uphill", seg: intervals(6, "3.5", 6) },
      { v: "7 rounds: power walk uphill", seg: intervals(7, "3.6", 8) },
      { v: "8 rounds: easy jog / walk", seg: intervals(8, "4.8", 1, "Easy jog") }
    ],
    cues: ["The brisk minute should feel like a 7 out of 10: breathing hard, still in control.", "Easy minutes are real recovery. Slow down.", "Only move to jogging when walking intervals feel easy and your knees are happy."],
    mistakes: ["Starting the brisk minute too fast.", "Skipping the warm-up."],
    videos: [["9ccVxEvWtpA", "Incline walking form"]]
  },

  longWalk: {
    name: "Long Zone-2 Walk", icon: "🌄", type: "cardio", muscles: "Fat burning · recovery",
    levels: [
      { v: "30 min · 3% incline", seg: [["Steady", 30, "3.0", 3]] },
      { v: "35 min · 4% incline", seg: [["Steady", 35, "3.1", 4]] },
      { v: "40 min · 5% incline", seg: [["Steady", 40, "3.2", 5]] },
      { v: "45 min · 6% incline", seg: [["Steady", 45, "3.3", 6]] }
    ],
    cues: ["Zone 2: you can hold a conversation but you're working.", "Put on a podcast. This is your easy fat-burning day.", "Outside walk counts too."],
    mistakes: ["Turning it into a race."],
    videos: [["9ccVxEvWtpA", "Treadmill walking form"]]
  }
};

function tfLevels(lo, hi) {
  return [{ v: "1 band per Power Pod (light)", sets: 2, lo, hi }, { v: "2 bands per Power Pod (medium)", sets: 3, lo, hi }, { v: "3 bands per Power Pod (heavy)", sets: 3, lo, hi }, { v: "3 bands, 2-second squeeze", sets: 3, lo, hi }];
}

/* Equipment swaps: if you don't have dumbbells (db) or loose bands (band), use the Total Flex version (tf) or a bodyweight one (none). */
const EQUIP_ALTS = {
  row: { need: "db", tf: "tfRow", none: "auRow" }, curl: { need: "db", tf: "tfCurl", none: "auRow" },
  ohExt: { need: "db", tf: "tfTriExt", none: "benchDip" }, lateralRaise: { need: "db", tf: "tfLateral", none: "ytRaise" },
  fly: { need: "db", tf: "tfRearFly", none: "ytRaise" }, shrug: { need: "db", tf: "tfShrug", none: "ytRaise" },
  rdl: { need: "db", tf: "hingeRDL", none: "hingeRDL" },
  bandPulldown: { need: "band", tf: "tfLatPull", none: "doorLatPull" }, facePull: { need: "band", tf: "tfHighRow", none: "ytRaise" },
  pullApart: { need: "band", tf: "tfShoulderPress", none: "pikePush" }, pallof: { need: "band", tf: "deadBug", none: "deadBug" },
  bandPushdown: { need: "band", tf: "tfKickback", none: "benchDip" }
};

function intervals(n, mph, inc, label = "Brisk") {
  const s = [["Warm up", 4, "2.8", 2]];
  for (let i = 0; i < n; i++) { s.push([label, 1, mph, inc]); s.push(["Easy", 2, "2.8", 2]); }
  s.push(["Cool down", 3, "2.5", 0]);
  return s;
}

/* Day plans. item: [exerciseId, rounds override?]. Every week hits all 11 muscle groups. */
const PLANS = {
  A: { name: "Push & Legs", icon: "🥊", blurb: "Chest, shoulders, quads, hamstrings, calves.", items: [["warmup"], ["tyson"], ["pushHold", 4], ["split", 4], ["rdl"], ["calfRaise"]] },
  B: { name: "Back & Arms", icon: "🏋️", blurb: "Back thickness + width, biceps, rear delts, core.", items: [["warmup"], ["row"], ["bandPulldown"], ["curl"], ["facePull"], ["pallof"]] },
  C: { name: "Power & Core", icon: "⚡", blurb: "All-out bursts, hollow body, handstand, L-sit.", items: [["warmup"], ["burst"], ["hollow", 4], ["handstand", 4], ["lsit", 4]] },
  D: { name: "Push & Legs II", icon: "🔱", blurb: "Chest, triceps, glutes, quads, calves.", items: [["warmup"], ["pushHold", 4], ["ohExt"], ["benchSquat"], ["gluteBridge"], ["calfRaise"]] },
  S: { name: "Back & Shoulders", icon: "🦅", blurb: "Rows, side + rear delts, traps.", items: [["warmup"], ["auRow"], ["lateralRaise"], ["fly"], ["shrug"], ["pullApart"]] },
  M: { name: "Military Day", icon: "🪖", blurb: "Army-style circuit plus the Army's 4 for the Core.", items: [["warmup"], ["milCircuit"], ["armyCore"]] },
  L: { name: "Core & Arms", icon: "🎖️", blurb: "Army 4 for the Core + arm builder: diamond & sphinx push-ups, band pushdowns.", items: [["armyCore"], ["diamondPush"], ["sphinxPush"], ["bandPushdown"]] },
  X: { name: "Express", icon: "⏱️", blurb: "Five-minute busy-day version. Medium effort.", items: [["pushHold", 1], ["split", 1], ["burst"]], easy: true },
  AB: { name: "Morning Abs", icon: "🔥", blurb: "Crucifix crunches, the hold series, side plank raises.", items: [["crucifix"], ["holdSeries"], ["sideRaises"]], extra: true }
};
/* Sunday..Saturday */
const WEEK = ["L", "A", "B", "C", "D", "S", "M"];
/* Separate treadmill session suggested for each day (Sunday..Saturday) */
const CARDIO = ["longWalk", "inclineWalk", "inclineWalk", "walkIntervals", "inclineWalk", "inclineWalk", "inclineWalk"];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* The year in four ~13-week phases (counted from your program start). Later phases swap in harder moves. */
const PHASES = [
  { name: "Foundation", blurb: "Learn every move, build strength across your whole body.", swaps: {} },
  { name: "Build", blurb: "Bulgarian split squats, pike push-ups and dips add muscle.", swaps: { split: "bulgarian", pushHold: "pikePush", ohExt: "benchDip" } },
  { name: "Strength", blurb: "Decline push-ups for upper chest; pistol and L-sit work.", swaps: { split: "bulgarian", tyson: "declinePush", pushHold: "pikePush", ohExt: "benchDip" } },
  { name: "Skills", blurb: "Tyson push-ups return; handstand, L-sit and pistol push toward Final levels.", swaps: { split: "bulgarian", pushHold: "pikePush", ohExt: "benchDip" } }
];

/* The 11 major muscle groups, and which exercises train them (for the weekly coverage chart) */
const MUSCLES = ["Shoulders", "Chest", "Back", "Biceps", "Triceps", "Forearms", "Abs", "Glutes", "Quads", "Hamstrings", "Calves"];
const MG = {
  tyson: ["Chest", "Shoulders", "Triceps", "Abs"], pushHold: ["Chest", "Shoulders", "Triceps", "Abs"], declinePush: ["Chest", "Shoulders", "Triceps"],
  pikePush: ["Shoulders", "Triceps"], benchDip: ["Triceps", "Chest"], ohExt: ["Triceps"], handstand: ["Shoulders", "Triceps", "Abs"],
  lateralRaise: ["Shoulders"], fly: ["Shoulders", "Back"], facePull: ["Shoulders", "Back"], pullApart: ["Shoulders", "Back"],
  row: ["Back", "Biceps", "Forearms"], auRow: ["Back", "Biceps", "Forearms"], bandPulldown: ["Back", "Biceps"], shrug: ["Back", "Forearms"],
  curl: ["Biceps", "Forearms"], burst: ["Back", "Chest", "Shoulders", "Forearms"],
  hollow: ["Abs"], lsit: ["Abs", "Triceps", "Shoulders"], pallof: ["Abs"], crucifix: ["Abs"], legHold: ["Abs"], hollowMove: ["Abs"], flutter: ["Abs"],
  sideRaiseL: ["Abs"], sideRaiseR: ["Abs"], bentLeg: ["Abs"], sideL: ["Abs"], sideR: ["Abs"], plank: ["Abs", "Shoulders"], climber: ["Abs", "Shoulders"],
  backBridge: ["Glutes", "Hamstrings", "Back"], quadraplex: ["Back", "Glutes", "Abs"], gluteBridge: ["Glutes", "Hamstrings"], rdl: ["Hamstrings", "Glutes", "Back"],
  split: ["Quads", "Glutes"], bulgarian: ["Quads", "Glutes"], benchSquat: ["Quads", "Glutes"], airSquat: ["Quads", "Glutes"],
  squatThrust: ["Quads", "Chest", "Abs"], hrpu: ["Chest", "Triceps", "Shoulders"], calfRaise: ["Calves"],
  diamondPush: ["Triceps", "Chest", "Shoulders"], sphinxPush: ["Triceps", "Abs"], bandPushdown: ["Triceps"],
  tfRow: ["Back", "Biceps", "Forearms"], tfLatPull: ["Back", "Biceps"], tfCurl: ["Biceps", "Forearms"], tfTriExt: ["Triceps"], tfKickback: ["Triceps"],
  tfLateral: ["Shoulders"], tfRearFly: ["Shoulders", "Back"], tfShrug: ["Back", "Forearms"], tfHighRow: ["Shoulders", "Back"], tfShoulderPress: ["Shoulders", "Triceps"],
  deadBug: ["Abs"], hingeRDL: ["Hamstrings", "Glutes", "Back"], ytRaise: ["Shoulders", "Back"], doorLatPull: ["Back", "Biceps"]
};

const RANKS = ["Deckhand", "Able Seaman", "Bosun's Mate", "Bosun", "Quartermaster", "First Mate", "Captain", "Commodore", "Admiral", "Legend of the Seven Seas"];
