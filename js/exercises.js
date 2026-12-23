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
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'pushup',
          cue: 'Stand an arm’s length from a wall with hands at chest height; bend elbows to lean slowly toward the wall, then push back out.',
          steps: [
            'Start: Stand facing a wall about an arm’s length away and place both palms flat on the wall at chest height, slightly wider than your shoulders.',
            'Move: Bend your elbows to lean your chest slowly toward the wall, pause briefly, then push back to straight arms. Step your feet a little further back as you get stronger.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB + Mat',
          name: '6 kg KB Lying Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Lie on your back with knees bent holding the 6 kg kettlebell over your chest with both hands; lower it slowly to your chest and press straight up.',
          steps: [
            'Start: Lie flat on your back on your yoga mat with knees bent and feet flat on the floor, holding the 6 kg kettlebell with both hands straight up over your chest.',
            'Move: Bend your elbows slowly to lower the weight until it lightly touches your chest, then press it straight back up toward the ceiling.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: '1 Unclipped Band',
          name: 'Standing Band Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'bands',
          cue: 'Unclip 1 band from your step box, wrap it behind your upper back, and push both handles straight forward from your chest.',
          steps: [
            'Start: Unclip one loose band from your step box, wrap it behind your upper back under your armpits, and hold one handle in each hand at chest height.',
            'Move: Stand tall with one foot slightly forward for balance, push both hands straight out in front of you, then bring them back slowly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Pillow Chest Press',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [30, 40, 50], estRepSec: 30,
          tool: 'timer', cadenceSec: 4, diagram: 'towel',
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
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip both bands to the side rings of your step box, stand on the step, lean forward slightly, and pull your elbows back squeezing your shoulder blades.',
          steps: [
            'Start: Clip one band to each side ring of your step box, stand in the middle of the box so it stays anchored, hold a handle in each hand, and lean forward slightly with a flat back.',
            'Move: Pull both elbows straight back toward your waist, squeeze your shoulder blades together for 1 second, then lower your hands slowly.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB One-Arm Rows',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [40, 50, 60], estRepSec: 45,
          tool: 'timer', diagram: 'kettlebell',
          cue: 'Rest one hand on a chair or knee, lean forward with a flat back, and pull the 6 kg kettlebell up toward your hip (switch arms at halfway).',
          steps: [
            'Start: Stand beside a sturdy chair, rest your free hand on it, lean forward slightly with a flat back, and let your other arm hang straight down holding the 6 kg kettlebell.',
            'Move: Pull your elbow straight back to lift the kettlebell toward your hip, lower it slowly, and switch arms at the halfway ping.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat / Bodyweight',
          name: 'Face-Down Y-T-W Arm Raises',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'Lie face-down on your mat and gently lift your arms a few inches off the floor, forming a Y overhead, a T out to the sides, then a W with bent elbows.',
          steps: [
            'Start: Lie face-down on your yoga mat with your forehead resting lightly down and thumbs pointing up toward the ceiling.',
            'Move: Lift your arms slightly off the mat in a Y shape overhead, lower down, then lift out to the sides in a T, then bend elbows back into a W.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Shoulder Blade Squeezes',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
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
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [40, 50, 60], estRepSec: 45,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell handle with both hands; curl it up to your chest, press it straight overhead, then lower back down slowly.',
          steps: [
            'Start: Stand tall with feet shoulder-width apart, holding the kettlebell handle with both hands in front of your thighs.',
            'Move: Bend your elbows to lift the kettlebell up to chest height, press it straight overhead without leaning back, then lower it back to your chest and down.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step Box Band Curl & Overhead Press',
          sets: [3, 3, 4], reps: ['10–12 reps', '12–15 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip bands to the side rings of your step box, stand on the box, curl both handles up to your shoulders, then press straight overhead.',
          steps: [
            'Start: Clip one band to each side ring of your step box, stand in the center of the box, and hold a handle in each hand down at your sides.',
            'Move: Keep elbows close to your ribs to curl the handles to your shoulders, press straight up overhead, then lower smoothly back down.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Arm Circles',
          sets: [3, 3, 4], reps: ['20 circles', '25 circles', '30 circles'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'pushup',
          cue: 'Hold both arms straight out to your sides at shoulder height and draw smooth, tight circles (reverse direction at halfway).',
          steps: [
            'Start: Stand tall with both arms raised straight out to your sides like a T and shoulders relaxed down.',
            'Move: Make steady, controlled small circles forward until the halfway ping, then reverse and circle backward.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Overhead Arm Raises',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'core',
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
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Arms)',
          name: 'Tabletop Mini-Cycle Arm Crank',
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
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
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'core',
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
          sets: [3, 3, 4], reps: ['8 / leg', '10 / leg', '12 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'step',
          cue: 'Hold a wall or chair lightly for balance, step one foot backward, bend both knees partway down, then stand back up and switch legs.',
          steps: [
            'Start: Stand tall next to a wall or chair back with one hand resting lightly on it for balance.',
            'Move: Take a comfortable step backward with one foot, bend both knees partway down slowly, then push through your front foot to stand back up. Switch legs each rep.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Hip Bridge Marches',
          sets: [3, 4, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 2, diagram: 'core',
          cue: 'Lie on your back with knees bent, lift your hips off the bed, and slowly lift one foot a couple inches off the mattress at a time.',
          steps: [
            'Start: Lie on your back on the bed with your knees bent, feet flat on the mattress, and arms resting at your sides.',
            'Move: Squeeze your bum to lift your hips up off the bed, then slowly lift one knee slightly toward your chest, set it back down, and switch legs.'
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
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell tight against your chest with both hands; sit your hips back and down like sitting into a chair, then stand back up.',
          steps: [
            'Start: Stand with feet slightly wider than shoulder-width, toes turned slightly out, holding the 6 kg kettlebell close to your chest with both hands.',
            'Move: Bend your knees and sit your hips back and down slowly while keeping your chest tall, then push through your heels to stand back up.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Slow Bodyweight Squats',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'Reach arms forward for balance, lower slowly for 3 seconds like sitting into a chair, pause briefly, and stand back up.',
          steps: [
            'Start: Stand with feet slightly wider than shoulder-width apart and weight evenly across both feet.',
            'Move: Sit your hips back and down slowly for 3 seconds while reaching your arms forward, then push through your feet to stand tall.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Side Knee Opens',
          sets: [3, 3, 4], reps: ['12 / side', '15 / side', '18 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
          cue: 'Lie on your side with knees bent and feet stacked together; lift your top knee up like opening a book (roll onto your other side at halfway).',
          steps: [
            'Start: Lie comfortably on your side in bed with your knees bent slightly in front of you and your feet resting on top of each other.',
            'Move: Keep your feet touching and lift your top knee up toward the ceiling without rolling your hips backward, then lower slowly. Switch sides at the halfway ping.'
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
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell in front of your thighs with soft knees; push your bum straight back with a flat back until you feel a stretch down the back of your legs, then stand up.',
          steps: [
            'Start: Stand tall with feet hip-width apart, knees slightly soft, holding the 6 kg kettlebell with both hands hanging in front of your thighs.',
            'Move: Keeping your back flat, push your bum straight backward (like closing a car door behind you) as the kettlebell slides down toward your shins, then squeeze your glutes to stand tall.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Mat',
          name: 'Step-Elevated Hip Bridges',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'step',
          cue: 'Lie on your back on your mat with your heels resting up on the step box; lift your hips high, squeeze for 1 second, and lower slowly.',
          steps: [
            'Start: Lie on your back on your yoga mat with knees bent and both heels resting firmly on top of your step box.',
            'Move: Push down through your heels to lift your hips up until your body forms a straight line from knees to shoulders, pause 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat',
          name: 'Floor Hip Bridges',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Lie on your back with knees bent and feet flat; push through your heels to lift your hips up, pause 1 second, and lower slowly.',
          steps: [
            'Start: Lie on your back on your yoga mat with knees bent, feet flat about hip-width apart, and arms relaxed by your sides.',
            'Move: Push through your heels and squeeze your bum to lift your hips off the floor, hold 1 second at the top, then lower slowly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Straight-Leg Raises',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Lie on your back with one knee bent and the other leg straight; slowly lift your straight leg up to match the bent knee, then lower it down (switch at halfway).',
          steps: [
            'Start: Lie on your back in bed with one knee bent (foot flat on the bed) and your other leg stretched straight out.',
            'Move: Tighten the front of your straight thigh, lift that straight leg smoothly up to knee height, and lower it slowly back down. Switch legs at the halfway ping.'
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
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'step',
          cue: 'Stand with the front half of your feet on the edge of the step box (touch a wall for balance); rise up onto your tiptoes, then lower your heels slowly.',
          steps: [
            'Start: Stand near a wall with the balls of your feet on the edge of your step box and your heels hanging slightly off the back.',
            'Move: Push up smoothly onto your tiptoes, pause 1 second at the top, then lower your heels down gently for 2 seconds.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Calf Raises',
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'treadmill',
          cue: 'Stand flat on the floor touching a wall lightly for balance; rise up high onto your tiptoes, pause briefly, and lower smoothly.',
          steps: [
            'Start: Stand tall on flat ground with fingertips resting lightly on a wall or chair for balance.',
            'Move: Lift your heels high up onto the balls of your feet, pause 1 second, then lower gently back down.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Ankle Pumps',
          sets: [3, 3, 3], reps: ['20 pumps', '25 pumps', '30 pumps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'core',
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
          sets: [3, 4, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'core',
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
          name: 'Mini-Cycle Fast / Easy Intervals',
          sets: [3, 4, 5], sec: [60, 60, 60], estRepSec: 60,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          subPhases: [
            { ratio: 0.5, label: '⚡ Fast Pedal', tone: 'work' },
            { ratio: 0.5, label: '🚴 Easy Pedal', tone: 'rest' }
          ],
          cue: 'Pedal briskly for the first 30 seconds, then slow down to an easy cruise for the second 30 seconds.',
          steps: [
            'Start: Place your mini pedal bike on the floor in front of a sturdy chair on light tension so you can spin smoothly.',
            'Move: Spin fast until the halfway chime, then pedal slowly and catch your breath until the timer ends.'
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
          sets: [3, 4, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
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
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle',
          name: 'Easy Cool-Down Mini-Cycle Spin',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'cycle',
          cue: 'Dial your mini pedal bike down to very light tension and pedal gently while taking slow 4-second inhales and 6-second exhales.',
          steps: [
            'Start: Sit comfortably in front of your mini pedal bike with the resistance turned all the way down.',
            'Move: Spin effortlessly to bring your heart rate back down smoothly, taking slow calm breaths.'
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
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'core',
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
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Lie on your back with knees bent up over your hips and arms pointing to the ceiling; slowly reach one arm back and straighten the opposite leg out, then switch.',
          steps: [
            'Start: Lie flat on your back on your yoga mat with knees bent at 90 degrees over your hips (like a tabletop) and both arms pointing straight up.',
            'Move: Keep your lower back gently flat on the mat as you slowly lower your right arm behind your head and straighten your left leg out, then bring them back and switch sides.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Cross-Body Knee Press',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '15 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Stand tall, lift one knee up, and press your opposite hand firmly against that knee for 2 seconds to wake up your tummy muscles, then switch.',
          steps: [
            'Start: Stand tall with feet hip-width apart and gently tighten your tummy.',
            'Move: Lift your right knee up to hip height and press your left hand gently into it for 2 seconds while breathing out, then lower and switch sides.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Opposite Arm & Leg Reach',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Lie on your back with knees bent up and arms pointing to the ceiling; slowly reach one arm back and straighten the opposite leg, then switch.',
          steps: [
            'Start: Lie on your back in bed with knees lifted and bent over your hips, and arms reaching straight up toward the ceiling.',
            'Move: Slowly lower your right arm overhead while straightening your left leg partway out, bring both back to center, and switch sides.'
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
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Suitcase March',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'kettlebell',
          subPhases: [
            { ratio: 0.5, label: '✋ Hold in Left Hand', tone: 'work' },
            { ratio: 0.5, label: '✋ Switch to Right Hand', tone: 'alt' }
          ],
          cue: 'Hold the 6 kg kettlebell down at your side in ONE hand like a suitcase and march slowly in place without leaning sideways (switch hands at halfway).',
          steps: [
            'Start: Stand tall holding the 6 kg kettlebell down by your left side like carrying a heavy suitcase.',
            'Move: March slowly on the spot keeping both shoulders completely level (don’t lean to the side). Switch to your right hand at the halfway ping.'
          ]
        },
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Hands & Knees Arm-Leg Reach',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'On hands and knees on your mat, slowly reach one arm straight forward and the opposite leg straight back, pause 2 seconds, then switch.',
          steps: [
            'Start: Get onto all fours on your yoga mat with hands directly under your shoulders and knees under your hips.',
            'Move: Slowly extend your right arm straight forward and your left leg straight back without twisting your hips, pause 2 seconds, then switch sides.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Yoga Mat',
          name: 'Lying Leg-Lift Core Hold',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
          cue: 'Lie on your back, press your lower back flat, lift your feet slightly off the floor (bend knees if needed), and hold steady.',
          steps: [
            'Start: Lie flat on your back on your mat with hands resting at your sides and lower back pressed gently down.',
            'Move: Lift your feet off the floor with knees slightly bent (straighten legs more as you get stronger) and hold while breathing calmly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Raised-Leg Core Hold',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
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
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Sit on your mat with knees bent and heels on the floor, lean back slightly, and slowly twist your upper body side to side.',
          steps: [
            'Start: Sit on your yoga mat with knees bent, feet resting flat on the floor, hands clasped in front of your chest, and lean back slightly until your tummy feels gently active.',
            'Move: Slowly turn your chest and hands to the right, return to center, then turn to the left. Keep your back tall instead of slumping.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Standing Side Bends',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'kettlebell',
          subPhases: [
            { ratio: 0.5, label: '✋ Left Side Bends', tone: 'work' },
            { ratio: 0.5, label: '✋ Switch to Right Side', tone: 'alt' }
          ],
          cue: 'Hold the 6 kg kettlebell in one hand at your side, lean smoothly down toward that side, then use your opposite waist muscles to pull back upright.',
          steps: [
            'Start: Stand tall with feet hip-width apart holding the 6 kg kettlebell down at your left side.',
            'Move: Lean gently sideways to the left (don’t lean forward), then pull back up straight using your right waist. Switch hands at the halfway ping.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Side-to-Side Knee Crunches',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '15 / side'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Stand tall with hands lightly behind your head; lift your knee out to the side while bringing the same-side elbow down toward it, then switch.',
          steps: [
            'Start: Stand tall with feet shoulder-width apart and fingertips resting lightly behind your ears.',
            'Move: Lift your right knee out to the side while tilting your right elbow gently toward it to squeeze your waist, then lower and switch sides.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Seated Core Twists',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Sit up in bed with knees bent and hands clasped in front of your chest; lean back slightly and slowly twist your upper body left and right.',
          steps: [
            'Start: Sit upright in bed with knees bent, feet planted on the mattress, and hands held together in front of your chest.',
            'Move: Lean back slightly until your tummy feels lightly engaged, then slowly turn your upper body gently to the right and then to the left.'
          ]
        }
      ]
    }
  ],

  // 5. GRIP & DEXTERITY (Private unlockable module)
  dexterity: [
    {
      id: 'dex-1',
      isStrength: false,
      bothHands: true,
      unilateral: true,
      variants: [
        {
          mode: 'full', requires: [], gearTag: 'Reflex Tap Lab',
          name: 'Reflex Tap Intervals',
          sets: [4, 4, 5], sec: [20, 30, 40], estRepSec: 25,
          tool: 'tapLab', diagram: 'taps',
          cue: 'Rest your wrists comfortably and tap evenly on the Left & Right screen pads at a smooth, steady pace.',
          steps: [
            'Start: Rest your forearms comfortably with loose shoulders and place fingers lightly over the Left and Right touch pads.',
            'Move: Tap steadily through the whole timer without tensing your wrists, trying to hold the same pace all the way to the finish.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Reflex Taps',
          sets: [4, 4, 5], sec: [20, 30, 40], estRepSec: 25,
          tool: 'tapLab', diagram: 'taps',
          cue: 'Rest your forearms on a pillow and tap rapidly and evenly on the screen pads with relaxed wrists.',
          steps: [
            'Start: Prop your forearms comfortably on a pillow so your shoulders stay completely relaxed.',
            'Move: Tap smoothly on the Left and Right pads at a steady, crisp rhythm until the chime.'
          ]
        }
      ]
    },
    {
      id: 'dex-2',
      isStrength: false,
      bothHands: true,
      unilateral: true,
      variants: [
        {
          mode: 'full', requires: [], gearTag: 'Tempo Pacer',
          name: 'Tempo Glides (1–2 in)',
          sets: [3, 4, 4], sec: [25, 35, 45], estRepSec: 30,
          tool: 'pacer', pacerBpm: 220, pacerRamp: true, diagram: 'glide',
          cue: 'Rest flat, relaxed fingers on the glide pad or pillow and move smoothly side-to-side in tight 1–2 inch strokes to the beat.',
          steps: [
            'Start: Rest flat fingers lightly on the on-screen glide pad (or a smooth pillow) with loose elbows.',
            'Move: Glide back and forth in compact 1–2 inch strokes matching the 220+ BPM build-up beat.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Tempo Glides',
          sets: [3, 4, 4], sec: [25, 35, 45], estRepSec: 30,
          tool: 'pacer', pacerBpm: 220, pacerRamp: true, diagram: 'glide',
          cue: 'Glide flat, relaxed fingers smoothly 1–2 inches side-to-side across your pillow or sheet to the beat.',
          steps: [
            'Start: Rest your elbow comfortably on the mattress with flat fingers touching the pillow or sheet.',
            'Move: Keep your strokes short (1–2 inches) and relaxed as you match the pacer beat.'
          ]
        }
      ]
    },
    {
      id: 'dex-3',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Grip Hold',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'hold', diagram: 'kettlebell',
          cue: 'Stand tall holding the 6 kg kettlebell down at your side in one hand with a firm grip and straight wrist (switch hands at halfway).',
          steps: [
            'Start: Stand tall with relaxed shoulders holding the 6 kg kettlebell handle firmly down at your side.',
            'Move: Squeeze the handle evenly with all fingers without shrugging your shoulder, and switch to your other hand at the halfway ping.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Rolled Towel',
          name: 'Towel Twist Grip Hold',
          sets: [3, 3, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Roll up a hand towel, grip it firmly in front of your chest, and wring it like squeezing out water — reversing twist direction every 5-second chime.',
          steps: [
            'Start: Roll up a normal hand towel and grip it tightly with both hands in front of your chest.',
            'Move: Twist one hand forward and the other backward firmly for 5 seconds, then reverse direction on every chime while breathing calmly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Towel Twist Hold',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Sit up in bed holding a rolled towel or pillow edge and twist firmly in opposite directions, switching every 5 seconds.',
          steps: [
            'Start: Sit upright in bed holding a rolled towel (or the firm edge of a folded pillow) with both hands.',
            'Move: Wring firmly with smooth tension, switching twist direction on each 5-second ping.'
          ]
        }
      ]
    },
    {
      id: 'dex-4',
      isStrength: false,
      bothHands: true,
      variants: [
        {
          mode: 'full', requires: [], gearTag: 'Hand Care',
          name: 'Finger Spreads & Fist Curls',
          sets: [2, 3, 3], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Spread all fingers wide like a star, then slowly curl from straight fingers → hooked fingers → soft fist → open wide.',
          steps: [
            'Start: Hold both hands comfortably in front of you with wrists relaxed.',
            'Move: Open your fingers wide like a star for 20 seconds (opening & closing smoothly), then slowly cycle straight hand → hooked fingers → full fist → open.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Finger Spreads & Wrist Circles',
          sets: [2, 3, 3], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Make a loose fist then flick your fingers open wide repeatedly, followed by slow gentle wrist circles.',
          steps: [
            'Start: Rest your elbows comfortably on the bed or pillow with hands lifted.',
            'Move: Open and flick your fingers wide like stars to release tightness, then slowly roll both wrists in calm circles.'
          ]
        }
      ]
    }
  ],

  // 6. FULL-BODY CONDITIONING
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
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'core',
          cue: 'Lie on your back with knees bent, lift your hips up off the bed, and hold them steady while throwing quick punches up toward the ceiling.',
          steps: [
            'Start: Lie on your back in bed with knees bent, feet flat on the mattress, and fists ready at your chest.',
            'Move: Lift your hips into a steady bridge and keep them lifted while throwing light, quick punches straight up toward the ceiling.'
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
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell tight to your chest, sit back into a squat, then stand tall and press it straight overhead.',
          steps: [
            'Start: Stand with feet slightly wider than shoulders, holding the 6 kg kettlebell close to your chest with both hands.',
            'Move: Bend your knees and sit your hips back into a squat, then stand up smoothly and press the weight straight overhead before bringing it back to your chest.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Bands',
          name: 'Step-Up + Band Bicep Curl',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'step',
          cue: 'Clip both bands to the side rings of your step box; step up onto the box holding the handles, curl them to your shoulders at the top, then step down.',
          steps: [
            'Start: Clip one band to each side ring of your step box and stand in front of the box holding a handle in each hand.',
            'Move: Step up onto the box, curl both handles toward your shoulders at the top, lower your hands, and step down — alternating which leg steps up first.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Squat to Overhead Reach',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Sit your hips back into a smooth squat, then stand tall and reach both arms straight up overhead.',
          steps: [
            'Start: Stand with feet shoulder-width apart and arms relaxed by your sides.',
            'Move: Bend your knees to squat down comfortably, then push through your feet to stand up while reaching both arms straight up toward the ceiling.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Sitting Marches',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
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
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip both bands to the side rings of your step box, stand on the box, lean slightly forward, and pull both elbows back squeezing your shoulder blades.',
          steps: [
            'Start: Clip one band to each side ring of your step box, stand in the center of the box holding both handles, and lean forward slightly with a flat back.',
            'Move: Pull both elbows back toward your waist, squeeze your shoulder blades together for 1 second, then lower slowly.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Hip Hinges',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell in front of your thighs with soft knees; push your bum straight back with a flat back, then squeeze your glutes to stand tall.',
          steps: [
            'Start: Stand tall with feet hip-width apart and slightly bent knees, holding the 6 kg kettlebell in both hands in front of your thighs.',
            'Move: Push your bum straight back (like closing a car door behind you) keeping your back flat, lower the weight toward your shins, then stand back up.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Wall Push-Ups',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'pushup',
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
          sets: [2, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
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
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Breathe in for 4 seconds, out for 6 seconds on your mat while gently hugging your knees to your chest and rolling legs softly side to side.',
          steps: [
            'Start: Lie comfortably on your back on your yoga mat with shoulders relaxed down.',
            'Move: Follow the calm 4s-in / 6s-out breathing while gently hugging both knees to your chest, then letting bent knees drop softly to one side and then the other.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Calm Breathing & Standing Stretches',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Breathe in for 4 seconds, out for 6 seconds while rolling your shoulders backward and doing a gentle doorway chest stretch.',
          steps: [
            'Start: Stand relaxed near an open doorway with shoulders loose.',
            'Move: Take slow 4-second inhales and 6-second exhales while slowly rolling your shoulders backward, stretching your calves, and resting forearms on the doorway to open your chest.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Calm Breathing & Knee Hugs',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'core',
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
          sets: [2, 2, 3], sec: [60, 60, 75], estRepSec: 60,
          tool: 'timer', breathCue: true, diagram: 'bands',
          cue: 'Unclip 1 loose band from your step box, hold it out in front of your chest with straight arms, and slowly pull your hands apart sideways, then back together.',
          steps: [
            'Start: Unclip one loose band from your step box and hold it straight out in front of your chest with both hands about shoulder-width apart.',
            'Move: Keeping your arms straight and shoulders down, slowly pull your hands apart sideways until the band lightly touches your chest, then return slowly.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Wrist, Finger & Shoulder Loosener',
          sets: [2, 2, 3], sec: [60, 60, 75], estRepSec: 60,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Slowly circle your wrists, spread your fingers wide like a star then curl into a soft fist, and roll your shoulders gently backward.',
          steps: [
            'Start: Stand or sit comfortably with arms relaxed.',
            'Move: Take calm breaths as you slowly circle both wrists, open and close your fingers wide, and roll your shoulders in big gentle backward circles.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Wrist & Shoulder Loosener',
          sets: [2, 2, 3], sec: [50, 60, 75], estRepSec: 50,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Rest elbows on pillows for slow wrist circles, gentle finger spreads, and relaxed shoulder rolls.',
          steps: [
            'Start: Sit or lie back comfortably with your elbows propped on a pillow.',
            'Move: Slowly roll your wrists, open your fingers wide like stars, and gently roll your shoulders backward to melt away tension.'
          ]
        }
      ]
    },
    {
      id: 'rec-3',
      isStrength: false,
      variants: [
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
          sets: [1, 1, 1], sec: [120, 180, 240], estRepSec: 120,
          tool: 'timer', breathCue: true, diagram: 'core',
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

// Optional Quick 3–4 Min Boosts (Short on time? Pick one quick move!)
App.FINISHER_EXERCISES = {
  boxing: {
    id: 'fin-boxing',
    isFinisher: true,
    isStrength: false,
    variants: [
      {
        mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
        name: '3-Min Music Boxing Burst',
        sets: [2, 2, 3], sec: [90, 105, 120], estRepSec: 90,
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
        sets: [2, 2, 3], sec: [60, 75, 90], estRepSec: 60,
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
        sets: [2, 2, 3], sec: [60, 75, 90], estRepSec: 60,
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
        sets: [2, 2, 3], sec: [45, 60, 75], estRepSec: 45,
        tool: 'timer', diagram: 'boxing',
        cue: 'Sit tall in bed and throw quick, relaxed straight punches forward with steady breathing.',
        steps: [
          'Start: Sit upright in bed with shoulders relaxed down and fists ready by your chest.',
          'Move: Alternate brisk straight punches forward into the air, shaking out your arms during rest.'
        ]
      }
    ]
  },
  dexterity: {
    id: 'fin-dexterity',
    isFinisher: true,
    isStrength: false,
    bothHands: true,
    unilateral: true,
    variants: [
      {
        mode: 'full', requires: [], gearTag: 'Reflex Tap Lab',
        name: '4-Min Reflex Tap Intervals',
        sets: [2, 3, 3], sec: [25, 30, 40], estRepSec: 25,
        tool: 'tapLab', diagram: 'taps',
        cue: 'Quick reflex tap session on the Left & Right pads with relaxed wrists and steady rhythm.',
        steps: [
          'Start: Rest forearms comfortably with fingers ready over the Left and Right touch pads.',
          'Move: Tap smoothly and consistently all the way to the finish chime.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Reflex Taps',
        sets: [2, 3, 3], sec: [25, 30, 40], estRepSec: 25,
        tool: 'tapLab', diagram: 'taps',
        cue: 'Prop forearms on a pillow and tap evenly on the screen pads with relaxed wrists.',
        steps: [
          'Start: Rest forearms comfortably on a pillow so your shoulders stay dropped.',
          'Move: Hold a crisp, steady tapping pace until the chime, then shake hands loose.'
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
        sets: [2, 2, 3], sec: [35, 45, 55], estRepSec: 35,
        tool: 'timer', diagram: 'core',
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
        sets: [1, 1, 1], sec: [150, 180, 240], estRepSec: 150,
        tool: 'timer', breathCue: true, diagram: 'core',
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
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'bands',
        cue: 'Unclip 1 loose band from your step box, hold it out in front of your chest, and slowly pull your hands apart sideways to open tight shoulders.',
        steps: [
          'Start: Unclip one loose band from your step box and hold it straight out at chest height with both hands.',
          'Move: Slowly pull your hands apart sideways until the band lightly touches your chest, pause 1 second, then return slowly.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Doorway',
        name: '3-Min Doorway Chest Stretch',
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'core',
        cue: 'Stand in an open doorway with forearms on both sides of the frame and lean gently forward to open your chest and shoulders.',
        steps: [
          'Start: Stand inside an open doorway and place your forearms flat against both sides of the doorframe at shoulder height.',
          'Move: Take one small step forward until you feel a light, comfortable stretch across your chest, and hold while taking slow 4-second inhales and 6-second exhales.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Wrist & Shoulder Loosener',
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'taps',
        cue: 'Slow wrist circles, wide finger spreads, and gentle shoulder rolls paired with calm breathing.',
        steps: [
          'Start: Sit or lie back comfortably with elbows propped on pillows.',
          'Move: Roll your wrists slowly, open your fingers wide like stars, and let your shoulders drop away from your ears on every exhale.'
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

// Pick the active variant (respecting enabled Equipment, per-exercise Out-of-Bed / In-Bed swap, and overrides)
App.resolveVariant = function (ex, day = null) {
  const s = App.state;
  const targetDay = day || s.activeDay;
  const variants = ex.variants || [];
  const compatible = App.getCompatibleVariants(ex);
  const swapKey = App.getSetKey(targetDay, ex.id);
  const swapIdx = (s.dayVariantSwaps && Number.isInteger(s.dayVariantSwaps[swapKey])) ? s.dayVariantSwaps[swapKey] : 0;
  const chosen = compatible[swapIdx % compatible.length] || compatible[0];

  const fullVariants = variants.filter(v => v.mode === 'full');
  const firstFull = fullVariants[0];
  const hasGear = (v) => (v.requires || []).every(req => s.equipment && s.equipment[req] !== false);
  const ov = (s.exerciseOverrides && s.exerciseOverrides[ex.id]) || null;

  const resolved = {
    ...chosen,
    name: App.formatCue((ov && ov.name) || chosen.name),
    gearTag: App.formatCue(chosen.gearTag || ''),
    personalNote: (ov && ov.note) || '',
    swappedForWrist: false,
    swappedForGear: chosen.mode !== 'bed' && !!(firstFull && !hasGear(firstFull) && chosen !== firstFull),
    canSwap: compatible.length > 1,
    manualSwapped: (swapIdx % compatible.length) !== 0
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
