// Gear-aware, plain-English exercise library for all 7 focus modules + quick 3–4 min boosts
window.App = window.App || {};

App.FOCUS_EXERCISES = {
  // 1. UPPER BODY & ARMS (Push + Pull + Shoulders + Arm Endurance)
  upper: [
    {
      id: 'upper-1',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Wall Push-Ups',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'wallPush',
          cue: 'Stand an arm’s length from a wall with hands at chest height; bend elbows to lean slowly toward the wall, then push back out.',
          steps: [
            'Start: Stand facing a wall about an arm’s length away and place both palms flat on the wall at chest height, slightly wider than your shoulders.',
            'Move: Bend your elbows to lean your chest slowly toward the wall, pause briefly, then push back to straight arms. Step your feet a little further back as you get stronger.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB + Mat',
          name: '6 kg KB Lying Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'kbPress',
          cue: 'Lie on your back gripping the two sides of the kettlebell handle over your chest; lower it slowly to mid-chest and press straight up.',
          steps: [
            'Start: Lie flat on your back on your yoga mat with knees bent and feet flat. Grip the two vertical sides of the 6 kg kettlebell handle firmly with both hands (round ball resting toward your wrists) straight over your chest.',
            'Move: Keep elbows angled slightly down toward your waist (like an arrow, not straight out like a T) as you lower the weight to mid-chest, then press straight up toward the ceiling.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: '1 Unclipped Band',
          name: 'Standing Band Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'bandPull',
          cue: 'Unclip 1 band from your step box, wrap it behind your upper back, and push both handles straight forward from your chest.',
          steps: [
            'Start: Unclip one loose band from your step box, wrap it behind your upper back under your armpits, and hold one handle in each hand at chest height (wrap once around your hands if it feels too loose).',
            'Move: Stand tall with one foot slightly forward for balance, push both hands straight out in front of you, then bring them back slowly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Pillow Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [30, 40, 50],
          tool: 'timer', cadenceSec: 4, diagram: 'pillowPress',
          cue: 'Sit up in bed squeezing a folded pillow firmly between both palms as you push it straight forward and bring it back.',
          steps: [
            'Start: Sit upright in bed holding a folded pillow between your flat palms at chest height.',
            'Move: Press your hands firmly inward into the pillow while pushing your arms straight forward, then bring it slowly back to your chest.'
          ]
        }
      ]
    },
    {
      id: 'upper-2',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step Box Band Rows',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'bandRow',
          cue: 'Clip both bands to the side rings of your step box, stand on the box, lean slightly forward with arms straight down at your sides, then pull both fists straight up to your hips.',
          steps: [
            'Start: Clip one band to each side ring of your step box and stand in the middle of the box holding a handle in each hand with arms hanging straight down at your sides (wrap the band once around your hands if it feels loose).',
            'Move: Lean forward slightly with a flat back and soft knees, keep your arms tucked close alongside your body, pull both fists straight up to your hips squeezing your shoulder blades for 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB', unilateral: true,
          name: '6 kg KB One-Arm Rows',
          sets: [4, 4, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [30, 35, 40],
          tool: 'timer', diagram: 'kbRow',
          cue: 'Rest one hand on a chair, let your other arm hang straight down gripping the kettlebell handle, and pull your fist straight up to your hip — one arm per set.',
          steps: [
            'Start: Stand beside a sturdy chair resting your free hand on it, lean forward slightly with a flat back, and let your other arm hang straight down gripping the top bar of the 6 kg kettlebell handle.',
            'Move: Keeping your arm tucked close alongside your body, pull your fist straight up to your hip and lower slowly. Do Left arm on Sets 1 & 3, Right arm on Sets 2 & 4.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat / Bodyweight',
          name: 'Face-Down Y-T-W Arm Raises',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'faceDown',
          cue: 'Lie face-down on your mat and gently lift your arms a few inches off the floor, forming a Y overhead, a T out to the sides, then a W with bent elbows.',
          steps: [
            'Start: Lie face-down on your yoga mat with your forehead resting lightly down and thumbs pointing up toward the ceiling.',
            'Move: Lift your arms slightly off the mat in a Y shape overhead, lower down, then lift out to the sides in a T, then bend elbows back into a W.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Shoulder Blade Squeezes',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'seatedUpper',
          cue: 'Sit tall in bed with elbows bent at your sides; pull your elbows straight back and squeeze your shoulder blades together for 2 seconds.',
          steps: [
            'Start: Sit upright in bed with shoulders relaxed down away from your ears and elbows bent at your sides.',
            'Move: Pull both elbows gently backward as if pinching a pencil between your shoulder blades, hold 2 seconds, then relax.'
          ]
        }
      ]
    },
    {
      id: 'upper-3',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Curl & Overhead Press',
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'kbOverhead',
          cue: 'Grip the two sides of the kettlebell handle with both hands; curl it up to your chest, press straight overhead, then lower back down slowly.',
          steps: [
            'Start: Stand tall with feet shoulder-width apart, gripping the two vertical sides of the 6 kg kettlebell handle with both hands (round ball hanging down in front of your thighs).',
            'Move: Bend your elbows to curl the kettlebell up to chest height, press it straight overhead without leaning back, then lower it back to your chest and down.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step Box Band Curl & Overhead Press',
          sets: [3, 3, 4], reps: ['10–12 reps', '12–15 reps', '15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip bands to the side rings of your step box, stand on the box, curl handles to shoulders (palms facing forward), then press straight overhead.',
          steps: [
            'Start: Clip one band to each side ring of your step box, stand in the center holding a handle in each hand with palms facing forward (stand slightly wider if the bands feel too loose).',
            'Move: Keep elbows close to your ribs as you curl handles up to your shoulders, then press straight up overhead and lower smoothly back down.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Arm Circles',
          sets: [3, 3, 4], reps: ['20 circles', '25 circles', '30 circles'], sec: [35, 45, 55],
          tool: 'timer', diagram: 'armCircles',
          cue: 'Hold both arms straight out to your sides at shoulder height and draw smooth, tight circles (reverse direction at halfway).',
          steps: [
            'Start: Stand tall with both arms raised straight out to your sides like a T and shoulders relaxed down.',
            'Move: Make steady, controlled small circles forward until the halfway ping, then reverse and circle backward.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Overhead Arm Raises',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55],
          tool: 'timer', diagram: 'seatedUpper',
          cue: 'Sit up on the bed, press palms together at your chest, reach both arms straight overhead, then sweep them out and down.',
          steps: [
            'Start: Sit upright in bed (or on the edge of the bed) with your palms pressed lightly together in front of your chest.',
            'Move: Raise both arms slowly straight up overhead, open them out to your sides as you lower back down, and repeat.'
          ]
        }
      ]
    },
    {
      id: 'upper-4',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
          name: 'Music Boxing Arm Rounds',
          sets: [3, 3, 4], sec: [60, 75, 90], estRepSec: 60,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Keep your hands up near your chin and throw light, crisp punches at the lit wall pads at a comfortable speed.',
          steps: [
            'Start: Put on your boxing gloves, switch on your wall music boxing machine at a beginner speed, and stand with knees slightly soft.',
            'Move: Hit the lit pads cleanly with straight wrists, bringing your hands back up to guard between punches.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Arms)',
          name: 'Tabletop Mini-Cycle Arm Crank',
          sets: [3, 3, 4], sec: [60, 70, 80],
          tool: 'cardio', cardioType: 'cycle-arms', diagram: 'cycle',
          subPhases: [
            { ratio: 0.5, label: '⏩ Crank Forward', tone: 'work' },
            { ratio: 0.5, label: '⏪ Crank Backward', tone: 'alt' }
          ],
          cue: 'Put your mini pedal bike on a sturdy table, grip the pedals with your hands, and turn them forward until halfway, then backward.',
          steps: [
            'Start: Set your mini pedal bike on a sturdy table with light-to-moderate tension and sit or stand comfortably in front of it holding the pedals.',
            'Move: Turn the pedals smoothly forward until the halfway chime, then reverse and pedal backward to work both the front and back of your shoulders.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Shadow Boxing',
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'boxing',
          cue: 'Throw light, quick straight punches into the air in front of you while keeping your shoulders relaxed and breathing steadily.',
          steps: [
            'Start: Stand with one foot slightly in front of the other and hands held up lightly by your chin.',
            'Move: Alternate crisp left and right straight punches forward into the air at a steady, fun pace.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Sitting Arm Circles',
          sets: [3, 3, 4], sec: [35, 45, 55],
          tool: 'timer', diagram: 'armCircles',
          cue: 'Sit up in bed with arms held straight out to your sides and draw steady small circles (switch direction at halfway).',
          steps: [
            'Start: Sit tall in bed with both arms lifted straight out to your sides at shoulder height.',
            'Move: Make smooth small circles forward until the halfway ping, then reverse direction to circle backward.'
          ]
        }
      ]
    }
  ],

  // 2. LEGS & GLUTES
  legs: [
    {
      id: 'legs-1',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands', 'kettlebell'], gearTag: 'Step Box + 6 kg KB',
          name: '6 kg KB Step Box Step-Ups',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '15 / leg'], sec: [45, 55, 65], estRepSec: 45,
          tool: 'timer', cadenceSec: 3, diagram: 'step',
          cue: 'Hold your 6 kg kettlebell tight at your chest; place one whole foot on the step box, drive up to stand tall without bouncing off the floor, then step down slowly and switch legs.',
          steps: [
            'Start: Stand facing your step box holding the two sides of the 6 kg kettlebell handle tight against your chest (keep a wall nearby if you want extra balance).',
            'Move: Put your whole right foot flat on the box, push smoothly through that top leg to stand all the way up, lower down with control, then repeat leading with your left foot.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Step Box Step-Ups',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '15 / leg'], sec: [45, 55, 65], estRepSec: 45,
          tool: 'timer', cadenceSec: 3, diagram: 'step',
          cue: 'Step up onto your aerobic step box with one foot, stand all the way up, then step back down gently and switch legs.',
          steps: [
            'Start: Stand facing your step box with both feet flat on the floor (stay near a wall if you want extra balance).',
            'Move: Place your whole right foot on the box, push through that leg to stand tall on top, step down gently, then repeat starting with your left foot.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Step-Back Lunges',
          sets: [3, 3, 4], reps: ['8 / leg', '10 / leg', '12 / leg'], sec: [40, 50, 60],
          tool: 'timer', diagram: 'lunge',
          cue: 'Hold a wall or chair lightly for balance, step one foot backward, bend both knees partway down, then stand back up and switch legs.',
          steps: [
            'Start: Stand tall next to a wall or chair back with one hand resting lightly on it for balance.',
            'Move: Take a comfortable step backward with one foot, bend both knees partway down slowly, then push through your front foot to stand back up. Switch legs each rep.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Hip Bridge Marches',
          sets: [3, 4, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 2, diagram: 'bridge',
          cue: 'Lie on your back with knees bent, lift your hips into a straight line, and slowly lift one foot a couple inches off the bed at a time.',
          steps: [
            'Start: Lie on your back on the bed with your knees bent, feet flat on the mattress, and arms resting at your sides.',
            'Move: Squeeze your bum to lift your hips just into a straight ramp from knees to shoulders (don’t arch your lower back higher), then slowly march one knee slightly up and down at a time.'
          ]
        }
      ]
    },
    {
      id: 'legs-2',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Chest-Hold Squats',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'kbSquat',
          cue: 'Grip the two sides of the kettlebell handle (or cup the round ball) tight to your chest; sit hips back halfway like tapping a chair, then stand up.',
          steps: [
            'Start: Stand with feet slightly wider than shoulder-width and toes turned slightly out. Grip the two vertical sides of the 6 kg kettlebell handle (or cup the round ball like a big mug) tight against your chest.',
            'Move: Bend your knees and sit your hips back and down — halfway down (like tapping a chair behind you with knees over toes) is plenty at Level 1 — then push through your heels to stand tall.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Slow Bodyweight Squats',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'squat',
          cue: 'Reach arms forward for balance, lower slowly halfway down like tapping a chair behind you, pause briefly, and stand back up.',
          steps: [
            'Start: Stand with feet slightly wider than shoulder-width apart and weight evenly across both feet.',
            'Move: Sit your hips back and down slowly for 3 seconds (halfway down is great at Level 1!) while reaching arms forward, then push through your feet to stand tall.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed', unilateral: true,
          name: 'In-Bed Side Knee Opens',
          sets: [4, 4, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [30, 35, 40],
          tool: 'timer', diagram: 'sideKnee',
          cue: 'Lie on one side with knees bent and feet stacked together; lift your top knee up like opening a book — one side per set.',
          steps: [
            'Start: Lie comfortably on one side in bed with your knees bent slightly in front of you and your feet resting on top of each other.',
            'Move: Keep your feet touching and lift your top knee up toward the ceiling without rolling your hips backward, then lower slowly. Switch sides between sets.'
          ]
        }
      ]
    },
    {
      id: 'legs-3',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Hip Hinges',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'kbHinge',
          cue: 'Hold the kettlebell with straight arms in front of your thighs; keep a tiny soft bend in your knees and bow forward at the hips (pushing your bum straight back like closing a car door behind you) until the weight reaches your knees, then stand tall.',
          steps: [
            'Start: Stand tall with feet hip-width apart and a tiny soft bend in your knees, holding the top handle of the 6 kg kettlebell with both hands straight down in front of your thighs.',
            'Move: Keep your knees at that same slight bend (don’t squat down) and bow your chest forward with a flat back as you push your bum straight back — letting the weight slide close down the front of your thighs. Stop around knee height as soon as you feel a stretch down the back of your thighs, then squeeze your bum to stand back up.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Mat',
          name: 'Step-Elevated Hip Bridges',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'bridge',
          cue: 'Lie on your back on your mat with heels resting up on the step box; lift your hips into a straight ramp, pause 1 second, and lower slowly.',
          steps: [
            'Start: Lie on your back on your yoga mat with knees bent and both heels resting firmly on top of your step box.',
            'Move: Push down through your heels to lift your hips just into a straight ramp from knees to shoulders (don’t arch your lower back higher), squeeze your bum 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat',
          name: 'Floor Hip Bridges',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'bridge',
          cue: 'Lie on your back with knees bent and feet flat; lift your hips just into a straight ramp from knees to shoulders, pause 1 second, and lower slowly.',
          steps: [
            'Start: Lie on your back on your yoga mat with knees bent, feet flat about hip-width apart, and arms relaxed by your sides.',
            'Move: Push through your heels and squeeze your bum to lift your hips into a straight line from knees to shoulders (don’t push your belly up higher), hold 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed', unilateral: true,
          name: 'In-Bed Straight-Leg Raises',
          sets: [4, 4, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [30, 35, 40],
          tool: 'timer', diagram: 'straightLeg',
          cue: 'Lie on your back with one knee bent and the other leg straight; slowly lift your straight leg up to knee height and lower it down — one leg per set.',
          steps: [
            'Start: Lie on your back in bed with one knee bent (foot flat on the bed) and your other leg stretched straight out.',
            'Move: Tighten the front of your straight thigh, lift that leg smoothly up to knee height, and lower it slowly back down. Switch legs between sets.'
          ]
        }
      ]
    },
    {
      id: 'legs-4',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Step Edge Calf Raises',
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 2, diagram: 'calfRaise',
          cue: 'Stand with the front half of your feet on the edge of the step box (touch a wall for balance); rise up onto your tiptoes, then lower your heels slowly.',
          steps: [
            'Start: Stand near a wall with the balls of your feet on the edge of your step box and your heels hanging slightly off the back.',
            'Move: Push up smoothly onto your tiptoes, pause 1 second at the top, then lower your heels down gently for 2 seconds.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Calf Raises',
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 2, diagram: 'calfRaise',
          cue: 'Stand flat on the floor touching a wall lightly for balance; rise up high onto your tiptoes, pause briefly, and lower smoothly.',
          steps: [
            'Start: Stand tall on flat ground with fingertips resting lightly on a wall or chair for balance.',
            'Move: Lift your heels high up onto the balls of your feet, pause 1 second, then lower gently back down.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Ankle Pumps',
          sets: [3, 3, 3], reps: ['20 pumps', '25 pumps', '30 pumps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 2, diagram: 'anklePump',
          cue: 'Lie on your back with legs stretched out; point your toes all the way away from you, then pull your toes back toward your shins.',
          steps: [
            'Start: Lie comfortably on your back in bed with both legs stretched out straight.',
            'Move: Slowly point your toes away like pressing a gas pedal, then flex your feet all the way back toward your shins. Great for lower-leg blood flow and ankle strength.'
          ]
        }
      ]
    }
  ],

  // 3. CARDIO & STAMINA
  cardio: [
    {
      id: 'cardio-1',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Incline Walk',
          sets: [1, 1, 1], sec: [600, 840, 1080], estRepSec: 600,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          cue: 'Walk briskly at {inclineWalkSpeed} {unit} on incline {inclineLevel} — a steady pace where you can still talk in short sentences.',
          steps: [
            'Start: Step onto your treadmill and walk easy for 2 minutes at {walkSpeed} {unit} to warm up.',
            'Move: Raise incline to {inclineLevel} and speed to {inclineWalkSpeed} {unit}. Swing your arms naturally without holding the handrails if you feel steady.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
          name: 'Seated Mini-Cycle Steady Ride',
          sets: [1, 1, 1], sec: [600, 840, 1080], estRepSec: 600,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Put your mini pedal bike on the floor in front of a sturdy chair and pedal at a steady, comfortable pace.',
          steps: [
            'Start: Sit upright in a sturdy chair with your mini pedal bike on the floor in front of you set to moderate tension.',
            'Move: Pedal smoothly at a steady rhythm for the whole block, keeping your knees lined up straight over the pedals.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Steady Step-Box Marching',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'cardio', cardioType: 'step', diagram: 'step',
          cue: 'March smoothly up-up, down-down onto your step box at a lively, comfortable rhythm.',
          steps: [
            'Start: Stand facing your step box with arms relaxed at your sides.',
            'Move: Step up right-left, then back down right-left at a steady beat, swinging your arms naturally. Switch which foot leads halfway through.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Brisk Indoor March in Place',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'timer', diagram: 'treadmill',
          cue: 'March briskly on the spot pumping your arms, and lift your knees a bit higher for the last 30 seconds.',
          steps: [
            'Start: Stand tall with plenty of clear space around you.',
            'Move: March briskly on the spot landing softly on your feet, pumping your arms to bring your heart rate up.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Air Bicycle',
          sets: [3, 4, 4], sec: [45, 60, 75],
          tool: 'timer', diagram: 'airBike',
          cue: 'Lie on your back, lift your feet off the bed, and pedal your legs in smooth circles like riding a bicycle.',
          steps: [
            'Start: Lie flat on your back in bed with your hands resting at your sides and lift both feet comfortably off the mattress.',
            'Move: Pedal your legs smoothly in big circles through the air at a steady rhythm. Keep your legs a bit higher if your lower back feels tight.'
          ]
        }
      ]
    },
    {
      id: 'cardio-2',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
          name: 'Wall Music Boxing Rounds',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Put on your gloves and punch the lit LED pads to the beat! Stay light on your feet and keep breathing.',
          steps: [
            'Start: Put on your boxing gloves, turn on your wall music boxing machine on a comfortable speed mode, and stand slightly angled with knees soft.',
            'Move: Hit the lit pads cleanly with straight wrists, breathe out on fast punch combos, and save your hit score when finished.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Walk / Jog Intervals',
          sets: [2, 3, 4], sec: [180, 180, 180], estRepSec: 180,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          subPhases: [
            { sec: 60, label: '🏃 Easy Jog @ {jogSpeed} {unit}', tone: 'work' },
            { sec: 120, label: '🚶 Recovery Walk @ {walkSpeed} {unit}', tone: 'rest' }
          ],
          cue: '1 minute of light, easy jogging at {jogSpeed} {unit}, followed by 2 minutes of easy walking at {walkSpeed} {unit}.',
          steps: [
            'Start: Begin walking on the treadmill, then turn speed up to {jogSpeed} {unit} for your 1-minute light jog.',
            'Move: Keep your jog steps short and relaxed (not a sprint), then slow back down to {walkSpeed} {unit} for 2 minutes to catch your breath.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
          name: 'Seated Mini-Cycle Brisk Spin',
          sets: [3, 4, 5], sec: [60, 60, 60], estRepSec: 60,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Put your mini pedal bike on the floor in front of a sturdy chair on moderate tension and pedal at a steady, brisk pace.',
          steps: [
            'Start: Sit tall in a sturdy chair with your mini pedal bike set to moderate tension.',
            'Move: Pedal smoothly at a strong, steady rhythm for the full minute, keeping your knees lined up over the pedals.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Side-Step & Air Punch Rounds',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'timer', diagram: 'boxing',
          cue: 'Step side-to-side smoothly while throwing light straight punches forward into the air.',
          steps: [
            'Start: Stand with knees slightly bent and hands raised lightly by your chin.',
            'Move: Step left and right at a fun rhythm while throwing quick, relaxed straight punches forward.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Leg Kicks & Ceiling Punches',
          sets: [3, 4, 4], sec: [40, 50, 60],
          tool: 'timer', diagram: 'kicksPunch',
          cue: 'Lie on your back with legs lifted comfortably off the bed; do small leg kicks while punching straight up toward the ceiling at the same time.',
          steps: [
            'Start: Lie on your back in bed with your lower back flat, legs lifted about halfway up (slight bend in knees is fine), and fists ready at your chest.',
            'Move: Kick your legs gently up and down while throwing steady punches straight up toward the ceiling at the same time.'
          ]
        }
      ]
    },
    {
      id: 'cardio-3',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
          name: 'Mini-Cycle Fast / Easy Intervals',
          sets: [3, 4, 5], sec: [60, 60, 60], estRepSec: 60,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          subPhases: [
            { ratio: 0.5, label: '⚡ Fast Pedal', tone: 'work' },
            { ratio: 0.5, label: '🚴 Steady Cruise', tone: 'rest' }
          ],
          cue: 'Pedal fast and strong for the first 30 seconds, then drop to a steady cruise for the second 30 seconds.',
          steps: [
            'Start: Place your mini pedal bike on the floor in front of a sturdy chair at light-to-moderate tension.',
            'Move: Push hard at a fast cadence until the halfway chime, then ease into a steady cruise to catch your breath before the next round.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Easy Cool-Down Walk',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'treadmill',
          cue: 'Walk flat at an easy stroll ({walkSpeed} {unit}) with relaxed shoulders and slow 4-second inhales / 6-second exhales.',
          steps: [
            'Start: Lower treadmill incline to flat (0–1) and speed down to {walkSpeed} {unit}.',
            'Move: Stroll casually, shake out your arms, and let your breathing slow all the way down.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Slow Cool-Down Walk & Calf Stretch',
          sets: [1, 1, 1], sec: [180, 240, 300],
          tool: 'timer', breathCue: true, diagram: 'treadmill',
          cue: 'Walk casually around the room taking slow breaths, then finish with a gentle wall calf stretch on each leg.',
          steps: [
            'Start: Walk slowly around your room shaking out your shoulders and arms.',
            'Move: Breathe in for 4 seconds and out for 6 seconds; finish by leaning hands on a wall with one leg back to stretch each calf gently.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Fast Air Punches',
          sets: [3, 4, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'boxing',
          cue: 'Sit upright in bed and throw quick, steady straight punches forward into the air to keep your heart rate up.',
          steps: [
            'Start: Sit tall in bed with shoulders relaxed down and fists held lightly up by your chest.',
            'Move: Alternate fast, light straight punches forward in front of you, breathing out smoothly as you punch.'
          ]
        }
      ]
    }
  ],

  // 4. CORE & STABILITY
  core: [
    {
      id: 'core-1',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Lying Opposite Arm & Leg Reach',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'deadbug',
          cue: 'Lie on your back with knees bent over your hips and arms pointing up; slowly reach one arm back and straighten the opposite leg partway out, then switch.',
          steps: [
            'Start: Lie flat on your back on your yoga mat with knees bent at 90 degrees over your hips (like a tabletop) and both arms pointing straight up.',
            'Move: Keep your lower back gently flat on the mat — only lower your leg partway (stop before your lower back lifts!) as your opposite arm reaches overhead, then return and switch sides.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Cross-Body Knee Press',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '15 / side'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'standingCore',
          cue: 'Stand tall, lift one knee up, and press your opposite hand firmly against that knee for 2 seconds to wake up your tummy muscles, then switch.',
          steps: [
            'Start: Stand tall with feet hip-width apart and gently tighten your tummy.',
            'Move: Lift your right knee up to hip height and press your left hand gently into it for 2 seconds while breathing out, then lower and switch sides.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Opposite Arm & Leg Reach',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'deadbug',
          cue: 'Lie on your back with knees bent up and arms pointing to the ceiling; slowly reach one arm back and straighten the opposite leg partway out, then switch.',
          steps: [
            'Start: Lie on your back in bed with knees lifted and bent over your hips, and arms reaching straight up toward the ceiling.',
            'Move: Only lower your leg partway — stop before your lower back arches off the mattress — while reaching your opposite arm overhead, then return and switch sides.'
          ]
        }
      ]
    },
    {
      id: 'core-2',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Forearm Plank Hold',
          sets: [3, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Rest on your forearms on your mat with knees down (beginner) or toes down, keep your body in a straight line, and breathe steadily.',
          steps: [
            'Start: Place both forearms flat on your yoga mat with elbows directly under your shoulders. Rest on your knees (great for Level 1!) or lift onto your toes.',
            'Move: Gently tighten your tummy and bum so your hips don’t sag, keep breathing smoothly, and rest early whenever your lower back feels tired.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Incline Forearm Plank on Step',
          sets: [3, 3, 4], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Rest your forearms on your step box and step feet back into a straight line — easier on shoulders and lower back than floor planks.',
          steps: [
            'Start: Place both forearms on your step box (or knees down on the floor) with shoulders directly over your elbows.',
            'Move: Keep your body straight from head to heels (or knees), tighten your tummy gently, and take steady breaths.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Couch / Counter',
          name: 'Couch / Counter Forearm Plank',
          sets: [3, 3, 4], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Lean your forearms on a sturdy couch or kitchen counter, step feet back into a straight diagonal line, and hold.',
          steps: [
            'Start: Place both forearms on the edge of a sturdy couch or counter and walk your feet back until your body forms a straight angled line.',
            'Move: Gently tighten your tummy, keep shoulders relaxed down, and breathe evenly until the chime.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Knee Forearm Plank',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'plank',
          cue: 'Rest on your forearms and knees on the mattress, keep a straight line from shoulders to knees, and breathe calmly.',
          steps: [
            'Start: Get onto your forearms and knees on the bed, walking your knees back slightly so your hips are in line with your shoulders.',
            'Move: Gently tighten your tummy and hold steady while breathing smoothly — never hold your breath.'
          ]
        }
      ]
    },
    {
      id: 'core-3',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Hands & Knees Arm-Leg Reach',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'birdDog',
          cue: 'On hands and knees on your mat, slowly reach one arm straight forward and the opposite leg straight back, pause 2 seconds, then switch.',
          steps: [
            'Start: Get onto all fours on your yoga mat with hands directly under your shoulders and knees under your hips.',
            'Move: Slowly extend your right arm straight forward and your left leg straight back without twisting your hips, pause 2 seconds, then switch sides.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB', unilateral: true,
          name: '6 kg KB Suitcase March',
          sets: [4, 4, 4], sec: [30, 35, 40],
          tool: 'timer', diagram: 'kbSuitcase',
          cue: 'Grip the top bar of the kettlebell handle in ONE hand down at your side like a suitcase and march slowly without leaning sideways — one hand per set.',
          steps: [
            'Start: Stand tall gripping the top bar of the 6 kg kettlebell handle in one hand down at your side like carrying a heavy suitcase (Left hand on Sets 1 & 3, Right hand on Sets 2 & 4).',
            'Move: March slowly on the spot keeping both shoulders completely level so your side core muscles stop you leaning.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat',
          name: 'Lying Leg-Lift Core Hold',
          sets: [3, 3, 3], sec: [20, 30, 40],
          tool: 'hold', diagram: 'legLift',
          cue: 'Lie on your back, press your lower back flat, lift your feet slightly off the floor (bend knees if needed), and hold steady.',
          steps: [
            'Start: Lie flat on your back on your mat with hands resting at your sides and lower back pressed gently down.',
            'Move: Lift your feet off the floor with knees slightly bent (straighten legs more as you get stronger) and hold while breathing calmly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Raised-Leg Core Hold',
          sets: [3, 3, 3], sec: [20, 30, 40],
          tool: 'hold', diagram: 'legLift',
          cue: 'Lie on your back, press your lower back gently into the bed, lift your feet slightly off the mattress, and hold while breathing.',
          steps: [
            'Start: Lie flat on your back in bed with arms resting at your sides.',
            'Move: Lift your heels a few inches off the bed (bend knees slightly if your lower back arches) and hold steady while breathing smoothly.'
          ]
        }
      ]
    },
    {
      id: 'core-4',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Seated Core Twists',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 3, diagram: 'seatedTwist',
          cue: 'Sit on your mat with knees bent and heels on the floor, lean back slightly, and slowly turn your whole chest & shoulders side to side.',
          steps: [
            'Start: Sit on your yoga mat with knees bent, feet resting on the floor, hands held close to your chest, and lean back slightly until your tummy feels gently active.',
            'Move: Keep your hands near your chest and turn your whole shoulders and ribcage slowly left and right (let your eyes follow your hands) rather than just swinging your arms.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB', unilateral: true,
          name: '6 kg KB Standing Side Bends',
          sets: [4, 4, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [30, 35, 40],
          tool: 'timer', diagram: 'kbSideBend',
          cue: 'Grip the top bar of the kettlebell handle in one hand at your side, lean smoothly down toward that side, then pull back upright — one side per set.',
          steps: [
            'Start: Stand tall with feet hip-width apart gripping the top bar of the 6 kg kettlebell handle in one hand down at your side (Left hand on Sets 1 & 3, Right hand on Sets 2 & 4).',
            'Move: Lean gently straight sideways toward the weight without leaning forward, then use your opposite waist muscles to pull back upright.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Side-to-Side Knee Crunches',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '15 / side'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 3, diagram: 'standingCore',
          cue: 'Stand tall with hands lightly behind your head; lift your knee out to the side while bringing the same-side elbow down toward it, then switch.',
          steps: [
            'Start: Stand tall with feet shoulder-width apart and fingertips resting lightly behind your ears.',
            'Move: Lift your right knee out to the side while tilting your right elbow gently toward it to squeeze your waist, then lower and switch sides.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Seated Core Twists',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 3, diagram: 'seatedTwist',
          cue: 'Sit up in bed with knees bent and hands close to your chest; lean back slightly and turn your whole shoulders & chest slowly left and right.',
          steps: [
            'Start: Sit upright in bed with knees bent, feet planted on the mattress, and hands held together close to your chest.',
            'Move: Lean back slightly until your tummy feels lightly engaged, then turn your whole shoulders and chest smoothly left and right (eyes following your hands).'
          ]
        }
      ]
    }
  ],

  // 5. FULL-BODY CONDITIONING
  fullbody: [
    {
      id: 'full-1',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
          name: 'Music Boxing Speed Rounds',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Throw fast, light punches to the lit LED pads — stay bouncy on your feet and keep breathing smoothly.',
          steps: [
            'Start: Put on your boxing gloves and switch on your wall music boxing machine at an easy-to-moderate speed.',
            'Move: Keep your hands up, punch the lit pads cleanly with straight wrists, and save your hit score when finished.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle',
          name: 'Mini-Cycle Brisk Leg Spin',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Pedal briskly on your mini pedal bike at moderate tension, speeding up slightly for the last 20 seconds.',
          steps: [
            'Start: Put your mini pedal bike on the floor in front of a sturdy chair set to moderate tension.',
            'Move: Sit tall and pedal smoothly at a lively pace, then pick up your speed gently for the final 20 seconds.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Walk / Jog Opener',
          sets: [1, 1, 1], sec: [360, 480, 600], estRepSec: 360,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          subPhases: [
            { sec: 120, label: '🚶 Brisk Walk @ {inclineWalkSpeed} {unit}', tone: 'rest' },
            { sec: 60, label: '🏃 Easy Jog @ {jogSpeed} {unit}', tone: 'work' }
          ],
          cue: 'Alternate 2 minutes of brisk walking ({inclineWalkSpeed} {unit}) and 1 minute of easy jogging ({jogSpeed} {unit}).',
          steps: [
            'Start: Start walking briskly on your treadmill at {inclineWalkSpeed} {unit}.',
            'Move: Every 2 minutes, bump up to a light 1-minute jog at {jogSpeed} {unit}, then come back down to your brisk walk.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Brisk March & Air Punches',
          sets: [3, 3, 4], sec: [60, 75, 90], estRepSec: 60,
          tool: 'timer', diagram: 'boxing',
          cue: 'March briskly in place while throwing light, steady straight punches forward into the air.',
          steps: [
            'Start: Stand tall with hands up lightly near your chin.',
            'Move: March on the spot while punching straight forward left and right — simple full-body cardio with zero gear.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Hip Bridge + Ceiling Punches',
          sets: [3, 3, 4], sec: [45, 60, 75],
          tool: 'timer', diagram: 'bridge',
          cue: 'Lie on your back with knees bent, lift your hips into a straight ramp, and hold them steady while throwing quick punches up toward the ceiling.',
          steps: [
            'Start: Lie on your back in bed with knees bent, feet flat on the mattress, and fists ready at your chest.',
            'Move: Lift your hips into a steady straight ramp from knees to shoulders and throw light, quick punches straight up toward the ceiling.'
          ]
        }
      ]
    },
    {
      id: 'full-2',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Squat & Overhead Press',
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'kbOverhead',
          cue: 'Grip the two sides of the kettlebell handle tight at your chest, sit back into a squat, then stand tall and press it straight overhead.',
          steps: [
            'Start: Stand with feet slightly wider than shoulders, gripping the two vertical sides of the 6 kg kettlebell handle tight against your chest (round ball hanging down).',
            'Move: Sit your hips back halfway into a comfortable squat, then stand up smoothly and press the weight straight overhead before bringing it back to your chest.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step-Up + Band Bicep Curl',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [40, 50, 60],
          tool: 'timer', diagram: 'step',
          cue: 'Clip both bands to the side rings of your step box; step up onto the box holding the handles (palms forward), curl at the top, then step down.',
          steps: [
            'Start: Clip one band to each side ring of your step box and stand in front of the box holding a handle in each hand with palms facing forward.',
            'Move: Step up onto the box, curl both handles toward your shoulders at the top, lower your hands, and step down — alternating which leg steps up first.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Squat to Overhead Reach',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'squat',
          cue: 'Sit your hips back into a smooth squat, then stand tall and reach both arms straight up overhead.',
          steps: [
            'Start: Stand with feet shoulder-width apart and arms relaxed by your sides.',
            'Move: Bend your knees to squat halfway down comfortably, then push through your feet to stand up while reaching both arms straight up toward the ceiling.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Sitting Marches',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60],
          tool: 'timer', diagram: 'sitMarch',
          cue: 'Sit upright on the edge of your bed and march your knees up briskly one by one while swinging your arms.',
          steps: [
            'Start: Sit tall near the edge of your bed with both feet flat on the floor and elbows bent at your sides.',
            'Move: Lift your right knee up while swinging your left arm forward, set it down, and switch sides at a lively, steady rhythm.'
          ]
        }
      ]
    },
    {
      id: 'full-3',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step Box Band Rows',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 3, diagram: 'bandRow',
          cue: 'Clip both bands to the side rings of your step box, stand on the box, lean slightly forward with arms straight down at your sides, then pull both fists straight up to your hips.',
          steps: [
            'Start: Clip one band to each side ring of your step box and stand in the middle of the box holding a handle in each hand with arms hanging straight down at your sides (wrap the band once around your hands if it feels loose).',
            'Move: Lean forward slightly with a flat back and soft knees, keep your arms tucked close alongside your body, pull both fists straight up to your hips squeezing your shoulder blades for 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Hip Hinges',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60],
          tool: 'timer', cadenceSec: 4, diagram: 'kbHinge',
          cue: 'Hold the kettlebell with straight arms in front of your thighs; keep a tiny soft bend in your knees and bow forward at the hips (pushing your bum straight back like closing a car door behind you) until the weight reaches your knees, then stand tall.',
          steps: [
            'Start: Stand tall with feet hip-width apart and a tiny soft bend in your knees, holding the top handle of the 6 kg kettlebell with both hands straight down in front of your thighs.',
            'Move: Keep your knees at that same slight bend (don’t squat down) and bow your chest forward with a flat back as you push your bum straight back — letting the weight slide close down the front of your thighs. Stop around knee height as soon as you feel a stretch down the back of your thighs, then squeeze your bum to stand back up.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Wall Push-Ups',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55],
          tool: 'timer', cadenceSec: 4, diagram: 'wallPush',
          cue: 'Stand an arm’s length from a wall with palms flat at chest height; bend elbows to lean slowly toward the wall, then push back out.',
          steps: [
            'Start: Stand facing a wall about an arm’s length away and place palms flat on the wall at chest height.',
            'Move: Lower your chest slowly toward the wall keeping shoulders relaxed, then push cleanly back to straight arms.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Towel Twist',
          sets: [3, 3, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Sit up holding a rolled towel in front of your chest and wring it firmly like squeezing out water, reversing direction every 5 seconds.',
          steps: [
            'Start: Sit tall in bed holding a rolled hand towel (or folded pillow edge) with both hands at chest height and shoulders pulled gently back.',
            'Move: Twist firmly in opposite directions, switching twist direction on every 5-second chime while breathing steadily.'
          ]
        }
      ]
    },
    {
      id: 'full-4',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Forearm Plank Hold',
          sets: [2, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Rest on your forearms on your mat (knees down is great for Level 1!) keeping a straight line and breathing calmly.',
          steps: [
            'Start: Place both forearms flat on your yoga mat with elbows under your shoulders, resting on your knees or toes.',
            'Move: Gently tighten your tummy and hold a steady straight line while breathing normally — stop early if your lower back dips.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Couch / Step Box',
          name: 'Incline Forearm Plank Hold',
          sets: [2, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Rest forearms on a sturdy couch or your step box, walk your feet back into a straight line, and hold while breathing smoothly.',
          steps: [
            'Start: Place forearms on a sturdy couch or step box with shoulders directly over elbows.',
            'Move: Gently tighten your tummy and bum, relax your neck, and hold steady until the finish chime.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Raised-Leg Core Hold',
          sets: [2, 3, 3], sec: [20, 30, 40],
          tool: 'hold', diagram: 'legLift',
          cue: 'Lie on your back, keep your lower back gently flat on the bed, and hold your feet slightly lifted off the mattress (knees slightly bent if needed).',
          steps: [
            'Start: Lie flat on your back in bed with arms relaxed at your sides.',
            'Move: Lift your feet slightly off the bed with a soft bend in your knees and hold steady while breathing smoothly.'
          ]
        }
      ]
    }
  ],

  // 7. RECOVERY, POSTURE & MOBILITY
  recovery: [
    {
      id: 'rec-1',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Calm Breathing & Gentle Floor Stretches',
          sets: [1, 1, 1], sec: [240, 300, 360],
          tool: 'timer', breathCue: true, diagram: 'kneeHug',
          cue: 'Breathe in for 4 seconds, out for 6 seconds on your mat while gently hugging your knees, rolling legs side to side, or resting a yoga block flat under your hips.',
          steps: [
            'Start: Lie comfortably on your back on your yoga mat with shoulders relaxed down.',
            'Move: Follow the calm 4s-in / 6s-out breathing while gently hugging both knees to your chest and letting bent knees drop softly side to side.',
            'Tip: Optional — slide a yoga block flat under your lower hips with knees bent (supported bridge) for 1–2 minutes to gently release tight hips and lower back.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Calm Breathing & Standing Stretches',
          sets: [1, 1, 1], sec: [240, 300, 360],
          tool: 'timer', breathCue: true, diagram: 'doorway',
          cue: 'Breathe in for 4 seconds, out for 6 seconds while rolling your shoulders backward and doing a gentle doorway chest stretch.',
          steps: [
            'Start: Stand relaxed near an open doorway with shoulders loose.',
            'Move: Take slow 4-second inhales and 6-second exhales while slowly rolling your shoulders backward, stretching your calves, and resting forearms on the doorway to open your chest.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Calm Breathing & Knee Hugs',
          sets: [1, 1, 1], sec: [180, 240, 300],
          tool: 'timer', breathCue: true, diagram: 'kneeHug',
          cue: 'Lie on your back breathing in for 4 seconds and out for 6 seconds while gently hugging one knee (or both knees) toward your chest.',
          steps: [
            'Start: Lie comfortably on your back in bed and let your shoulders sink into the mattress.',
            'Move: Hug your knees softly toward your chest to ease your lower back while taking slow 4-second inhales and 6-second exhales.'
          ]
        }
      ]
    },
    {
      id: 'rec-2',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: '1 Unclipped Band',
          name: 'Gentle Band Chest Opener',
          sets: [2, 2, 3], sec: [60, 60, 75],
          tool: 'timer', breathCue: true, diagram: 'bandPull',
          cue: 'Unclip 1 loose band from your step box, hold it out in front of your chest with straight arms, and slowly pull your hands apart sideways, then back together.',
          steps: [
            'Start: Unclip one loose band from your step box and hold it straight out in front of your chest with both hands about shoulder-width apart.',
            'Move: Keeping your arms straight and shoulders down, slowly pull your hands apart sideways until the band lightly touches your chest, then return slowly.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Shoulder Rolls & Doorway Chest Stretch',
          sets: [2, 2, 3], sec: [60, 60, 75],
          tool: 'timer', breathCue: true, diagram: 'doorway',
          cue: 'Stand near a doorway; roll your shoulders gently backward to loosen your upper back, then rest forearms on the frame to gently open your chest.',
          steps: [
            'Start: Stand tall inside an open doorway with relaxed arms.',
            'Move: Make 10 big, slow backward shoulder rolls, then place forearms on both sides of the doorway and lean slightly forward while breathing slowly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Shoulder Rolls & Chest Opener',
          sets: [2, 2, 3], sec: [50, 60, 75],
          tool: 'timer', breathCue: true, diagram: 'seatedUpper',
          cue: 'Sit up or lie back with arms resting wide like a T; roll your shoulders gently back and let your chest open on each calm breath.',
          steps: [
            'Start: Sit comfortably in bed (or lie flat on your back with arms resting wide out to your sides).',
            'Move: Roll your shoulders slowly backward, drop them away from your ears, and take slow 4-second inhales and 6-second exhales.'
          ]
        }
      ]
    },
    {
      id: 'rec-3',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Easy Flat Treadmill Stroll',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          cue: 'Flat incline at a relaxed stroll ({walkSpeed} {unit}) with loose arms and easy, unhurried breathing.',
          steps: [
            'Start: Set your treadmill to flat incline (0–1) and an easy speed ({walkSpeed} {unit}).',
            'Move: Walk gently to loosen stiff legs without breaking a sweat.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle',
          name: 'Easy Low-Tension Mini-Cycle Spin',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Put your mini pedal bike on the floor in front of a chair, turn tension all the way down, and pedal effortlessly to loosen your legs.',
          steps: [
            'Start: Sit comfortably in front of your mini pedal bike with the resistance knob turned to its lightest setting.',
            'Move: Spin easily without straining — great light circulation while watching a video or listening to music.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Easy Indoor Walk & Shake-Out',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'treadmill',
          cue: 'Walk casually around the room shaking out your arms and hands with slow 4-second inhales and 6-second exhales.',
          steps: [
            'Start: Stand up and stroll comfortably around your room.',
            'Move: Shake out your hands, drop your shoulders, and breathe slowly to finish recovery day feeling refreshed.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Ankle Circles & Full-Body Relax',
          sets: [1, 1, 1], sec: [120, 180, 240],
          tool: 'timer', breathCue: true, diagram: 'anklePump',
          cue: 'Slowly roll both ankles in gentle circles, then let your whole body sink heavy and relaxed into the mattress on each 6-second exhale.',
          steps: [
            'Start: Lie flat on your back in bed with legs stretched out comfortably.',
            'Move: Draw slow circles with both feet to loosen your ankles, then relax your legs, shoulders, jaw, and hands completely.'
          ]
        }
      ]
    }
  ]
};

// Optional Bed-Friendly Bonus Activities (passcode-unlocked via "✨ Optional Bonus" at bottom of each day)
App.BONUS_EXERCISES = [
  {
    id: 'bonus-taps',
    isBonus: true,
    isPrivate: true,
    isStrength: false,
    bothHands: true,
    unilateral: true,
    handUnit: true,
    variants: [
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed · Tap Pad',
        name: 'Reflex Tap Intervals',
        sets: [4, 4, 6], sec: [20, 30, 40],
        tool: 'tapLab', diagram: 'taps',
        cue: 'Rest your forearm comfortably on a pillow and tap steadily on the highlighted hand pad — alternating Left Hand and Right Hand each set.',
        steps: [
          'Start: Prop your forearm comfortably on a pillow so your shoulder stays relaxed, with fingers resting lightly over the highlighted Left or Right touch pad.',
          'Move: Tap smoothly and evenly with that hand until the chime, then switch to the other hand on the next set.'
        ]
      }
    ]
  },
  {
    id: 'bonus-glides',
    isBonus: true,
    isPrivate: true,
    isStrength: false,
    bothHands: true,
    unilateral: true,
    handUnit: true,
    variants: [
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed · Tempo Pacer',
        name: 'Tempo Glides (1–2 in)',
        sets: [4, 4, 6], sec: [25, 35, 45],
        tool: 'pacer', pacerBpm: 220, pacerRamp: true, diagram: 'glide',
        cue: 'Rest flat, relaxed fingers on the glide pad or pillow and glide smoothly 1–2 inches side-to-side to the beat.',
        steps: [
          'Start: Rest your elbow comfortably on the mattress or pillow with flat fingers touching the on-screen glide pad (or sheet).',
          'Move: Keep your strokes compact (1–2 inches) and relaxed as you ride the 220+ BPM build-up pacer.'
        ]
      }
    ]
  },
  {
    id: 'bonus-hands',
    isBonus: true,
    isPrivate: true,
    isStrength: false,
    bothHands: true,
    variants: [
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed · Hand Care',
        name: 'Finger Spreads & Wrist Circles',
        sets: [2, 2, 3], sec: [40, 50, 60],
        tool: 'timer', breathCue: true, diagram: 'taps',
        cue: 'Spread all fingers wide like a star, curl softly into a fist, then roll both wrists in slow calm circles.',
        steps: [
          'Start: Prop your elbows comfortably on a pillow with hands relaxed and lifted slightly.',
          'Move: Spread fingers wide like a star then slowly curl straight → hooked → soft fist → open, finishing with gentle wrist circles.'
        ]
      }
    ]
  }
];

App.getBonusExerciseForDay = function (day) {
  const list = App.BONUS_EXERCISES || [];
  if (!list.length) return null;
  const dayIdx = Math.max(0, App.DAYS.indexOf(day));
  const swapOffset = (App.state && App.state.bonusSwaps && Number.isInteger(App.state.bonusSwaps[day])) ? App.state.bonusSwaps[day] : 0;
  return list[(dayIdx + swapOffset) % list.length];
};

// Optional Quick 3–4 Min Boosts (Short on time? Pick one quick move!)
App.FINISHER_EXERCISES = {
  boxing: {
    id: 'fin-boxing',
    isFinisher: true,
    isStrength: false,
    variants: [
      {
        mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing',
        name: '3-Min Music Boxing Burst',
        sets: [2, 2, 3], sec: [90, 105, 120],
        tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
        cue: 'Two quick, upbeat rounds on your wall music boxing machine to get your heart rate up fast.',
        steps: [
          'Start: Put on your boxing gloves and switch on your wall music boxing machine at a fun speed.',
          'Move: Keep your wrists straight, stay light on your feet, and punch the lit pads steadily.'
        ]
      },
      {
        mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
        name: '3-Min Mini-Cycle Brisk Spin',
        sets: [2, 2, 3], sec: [60, 75, 90],
        tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
        cue: 'Place your mini pedal bike in front of a chair and spin briskly for 30 seconds, then steady for the rest of the minute.',
        steps: [
          'Start: Sit in a sturdy chair with your mini pedal bike on light-to-moderate tension.',
          'Move: Pedal briskly for the first half, then cruise smoothly until the chime.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Bodyweight',
        name: '3-Min Shadow Boxing Burst',
        sets: [2, 2, 3], sec: [60, 75, 90],
        tool: 'timer', diagram: 'boxing',
        cue: 'Throw fast, light straight punches into the air — zero gear, quick cardio boost!',
        steps: [
          'Start: Stand with knees soft and hands held up lightly by your chin.',
          'Move: Throw crisp left-right air punches at a lively pace and shake arms loose during rest.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Fast Air Punches',
        sets: [2, 2, 3], sec: [45, 60, 75],
        tool: 'timer', diagram: 'boxing',
        cue: 'Sit tall in bed and throw quick, relaxed straight punches forward with steady breathing.',
        steps: [
          'Start: Sit upright in bed with shoulders relaxed down and fists ready by your chest.',
          'Move: Alternate brisk straight punches forward into the air, shaking out your arms during rest.'
        ]
      }
    ]
  },
  core: {
    id: 'fin-core',
    isFinisher: true,
    isStrength: false,
    variants: [
      {
        mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
        name: '3-Min Forearm Plank Hold',
        sets: [2, 2, 3], sec: [30, 40, 50], estRepSec: 30,
        tool: 'hold', diagram: 'plank',
        cue: 'Hold a steady forearm plank on your yoga mat (knees down is great for Level 1!) with calm, even breathing.',
        steps: [
          'Start: Place both forearms flat on your yoga mat with elbows under your shoulders, resting on your knees or toes.',
          'Move: Gently tighten your tummy so your body stays in a straight line and breathe smoothly.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Couch / Step Box',
        name: '3-Min Incline Forearm Plank',
        sets: [2, 2, 3], sec: [30, 40, 50], estRepSec: 30,
        tool: 'hold', diagram: 'plank',
        cue: 'Lean forearms on a sturdy couch or your step box and hold a straight, steady line while breathing calmly.',
        steps: [
          'Start: Place both forearms on your couch or step box and walk feet back into a straight angled line.',
          'Move: Keep your tummy gently tight and shoulders relaxed down until the timer ends.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Opposite Arm & Leg Reach',
        sets: [2, 2, 3], sec: [35, 45, 55],
        tool: 'timer', diagram: 'deadbug',
        cue: 'Lie on your back with knees bent up and arms pointing to the ceiling; slowly reach one arm back and straighten the opposite leg, then switch.',
        steps: [
          'Start: Lie flat on your back in bed with knees lifted and bent over your hips and arms pointing straight up.',
          'Move: Slowly lower your right arm overhead while extending your left leg partway out, return to center, and switch sides.'
        ]
      }
    ]
  },
  cycle: {
    id: 'fin-cycle',
    isFinisher: true,
    isStrength: false,
    variants: [
      {
        mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
        name: '4-Min Easy Mini-Cycle Spin',
        sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
        tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
        cue: 'Set your mini pedal bike to light tension in front of a chair for a smooth, relaxing 4-minute spin.',
        steps: [
          'Start: Sit comfortably in front of your mini pedal bike set to light tension.',
          'Move: Pedal smoothly while breathing easily — great quick boost while watching a video!'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Bodyweight',
        name: '4-Min Easy Indoor Walk',
        sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
        tool: 'timer', breathCue: true, diagram: 'treadmill',
        cue: 'Walk casually around the room paired with slow 4-second inhales and 6-second exhales.',
        steps: [
          'Start: Stand up and walk comfortably around your room.',
          'Move: Shake out your arms and shoulders as you walk to wake up circulation.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Gentle Air Bicycle',
        sets: [1, 1, 1], sec: [150, 180, 240],
        tool: 'timer', breathCue: true, diagram: 'airBike',
        cue: 'Lie on your back and pedal your legs slowly through the air with calm breathing.',
        steps: [
          'Start: Lie comfortably on your back in bed and lift both feet slightly off the mattress.',
          'Move: Pedal gently in slow circles for light blood flow, and rest your legs down whenever you need.'
        ]
      }
    ]
  },
  posture: {
    id: 'fin-posture',
    isFinisher: true,
    isStrength: false,
    variants: [
      {
        mode: 'full', requires: ['stepBands'], gearTag: '1 Unclipped Band',
        name: '3-Min Gentle Band Chest Opener',
        sets: [2, 2, 2], sec: [60, 75, 90],
        tool: 'timer', breathCue: true, diagram: 'bandPull',
        cue: 'Unclip 1 loose band from your step box, hold it out in front of your chest, and slowly pull your hands apart sideways to open tight shoulders.',
        steps: [
          'Start: Unclip one loose band from your step box and hold it straight out at chest height with both hands.',
          'Move: Slowly pull your hands apart sideways until the band lightly touches your chest, pause 1 second, then return slowly.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Doorway',
        name: '3-Min Doorway Chest Stretch',
        sets: [2, 2, 2], sec: [60, 75, 90],
        tool: 'timer', breathCue: true, diagram: 'doorway',
        cue: 'Stand in an open doorway with forearms on both sides of the frame and lean gently forward to open your chest and shoulders.',
        steps: [
          'Start: Stand inside an open doorway and place your forearms flat against both sides of the doorframe at shoulder height.',
          'Move: Take one small step forward until you feel a light, comfortable stretch across your chest, and hold while taking slow 4-second inhales and 6-second exhales.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Shoulder Rolls & Chest Opener',
        sets: [2, 2, 2], sec: [60, 75, 90],
        tool: 'timer', breathCue: true, diagram: 'seatedUpper',
        cue: 'Sit up or lie back with arms resting wide like a T; roll your shoulders gently back and open your chest on each calm breath.',
        steps: [
          'Start: Sit comfortably in bed (or lie flat on your back with arms resting wide out to your sides).',
          'Move: Roll your shoulders slowly backward and let them melt away from your ears on every 6-second exhale.'
        ]
      }
    ]
  }
};

// Format dynamic placeholders (treadmill calibration & kettlebell weight) in titles, tags, cues & steps
App.formatCue = function (text) {
  if (!text) return '';
  const tm = (App.state && App.state.treadmill) || App.DEFAULT_TREADMILL;
  const kb = (App.state && App.state.kettlebellKg) || App.DEFAULT_KB_KG || 6;
  return text
    .replace(/\{walkSpeed\}/g, String(tm.walkSpeed))
    .replace(/\{inclineWalkSpeed\}/g, String(tm.inclineWalkSpeed))
    .replace(/\{inclineLevel\}/g, String(tm.inclineLevel))
    .replace(/\{jogSpeed\}/g, String(tm.jogSpeed))
    .replace(/\{unit\}/g, tm.unit || 'km/h')
    .replace(/\b6 kg\b/g, `${kb} kg`);
};

// Return all compatible variants: Out of Bed (enabled gear) first, then In Bed alternatives
App.getCompatibleVariants = function (ex) {
  const s = App.state;
  const variants = ex.variants || [];
  const fullVariants = variants.filter(v => v.mode === 'full');
  const bedVariants = variants.filter(v => v.mode === 'bed');
  const hasGear = (v) => (v.requires || []).every(req => s.equipment && s.equipment[req] !== false);
  const compatFull = fullVariants.filter(v => hasGear(v));
  const outOfBed = compatFull.length ? compatFull : (fullVariants.length ? [fullVariants[fullVariants.length - 1]] : []);
  const combined = [...outOfBed, ...bedVariants];
  return combined.length ? combined : [variants[0]].filter(Boolean);
};

// Resolve concrete sub-phase intervals for an exercise given its total duration
App.resolveSubPhases = function (v, totalSec) {
  if (!v || !Array.isArray(v.subPhases) || !v.subPhases.length || totalSec < 10) return [];
  const out = [];
  const usesRatio = v.subPhases.some(p => typeof p.ratio === 'number');
  if (usesRatio) {
    let cursor = 0;
    v.subPhases.forEach((p, idx) => {
      const dur = idx === v.subPhases.length - 1 ? Math.max(1, totalSec - cursor) : Math.max(1, Math.round(totalSec * (p.ratio || 0.5)));
      out.push({ start: cursor, end: cursor + dur, label: App.formatCue(p.label), tone: p.tone || 'work' });
      cursor += dur;
    });
  } else {
    let cursor = 0;
    let i = 0;
    while (cursor < totalSec) {
      const p = v.subPhases[i % v.subPhases.length];
      const dur = Math.min(totalSec - cursor, p.sec || 60);
      out.push({ start: cursor, end: cursor + dur, label: App.formatCue(p.label), tone: p.tone || 'work' });
      cursor += dur;
      i++;
    }
  }
  return out;
};

// Pick the active variant (respecting enabled Equipment, per-exercise Out-of-Bed / In-Bed swap, cross-slot In-Bed swap, and overrides)
App.resolveVariant = function (ex, day = null) {
  const s = App.state;
  const targetDay = day || s.activeDay;
  const variants = ex.variants || [];
  const compatible = App.getCompatibleVariants(ex);
  const swapKey = App.getSetKey(targetDay, ex.id);
  const rawSwap = s.dayVariantSwaps ? s.dayVariantSwaps[swapKey] : undefined;

  let chosen = null;
  let manualSwapped = false;
  if (rawSwap === 'bed:self') {
    const ownBed = variants.find(v => v.mode === 'bed');
    if (ownBed) {
      chosen = ownBed;
      manualSwapped = true;
    }
  } else if (typeof rawSwap === 'string' && rawSwap.startsWith('bed:')) {
    const srcId = rawSwap.slice(4);
    const srcEx = App.findExerciseForDay ? App.findExerciseForDay(targetDay, srcId) : null;
    const srcBed = srcEx && (srcEx.variants || []).find(v => v.mode === 'bed');
    if (srcBed) {
      chosen = srcBed;
      manualSwapped = true;
    }
  }
  if (!chosen) {
    const swapIdx = Number.isInteger(rawSwap) ? rawSwap : 0;
    chosen = compatible[swapIdx % compatible.length] || compatible[0];
    manualSwapped = (swapIdx % compatible.length) !== 0;
  }

  const fullVariants = variants.filter(v => v.mode === 'full');
  const firstFull = fullVariants[0];
  const hasGear = (v) => (v.requires || []).every(req => s.equipment && s.equipment[req] !== false);
  const ov = (s.exerciseOverrides && s.exerciseOverrides[ex.id]) || null;

  const resolved = {
    ...chosen,
    name: App.formatCue((ov && ov.name) || chosen.name),
    gearTag: App.formatCue(chosen.gearTag || ''),
    personalNote: (ov && ov.note) || '',
    swappedForGear: chosen.mode !== 'bed' && !!(firstFull && !hasGear(firstFull) && chosen !== firstFull),
    canSwap: compatible.length > 1,
    manualSwapped
  };
  if (ov && Number.isFinite(Number(ov.sets)) && Number(ov.sets) > 0) {
    resolved.sets = [Number(ov.sets), Number(ov.sets), Number(ov.sets)];
  }
  if (ov && Number.isFinite(Number(ov.sec)) && Number(ov.sec) >= 10) {
    resolved.sec = [Number(ov.sec), Number(ov.sec), Number(ov.sec)];
  }
  if (ov && typeof ov.reps === 'string' && ov.reps.trim()) {
    resolved.reps = [ov.reps.trim(), ov.reps.trim(), ov.reps.trim()];
  }
  return resolved;
};
