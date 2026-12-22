// Gear-aware exercise library for all 7 focus modules + optional quick finishers
window.App = window.App || {};

App.FOCUS_EXERCISES = {
  // 1. UPPER BODY & ARMS (Push + Pull Balance)
  upper: [
    {
      id: 'upper-1',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box', highWristImpact: true,
          name: 'Step Incline Push-Ups (Slow Lower)',
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'pushup',
          cue: 'Hands on the step platform (or wall if wrists prefer); lower for 3s, press cleanly without shrugging.',
          steps: [
            'Place hands shoulder-width on the aerobic step edge with core gently braced.',
            'Lower chest toward the step for 3 seconds, pause 1s, then exhale as you press up.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight', highWristImpact: false,
          name: 'Wall Push-Ups (Wrist-Friendly Slow Lower)',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'pushup',
          cue: 'Hands on wall at shoulder height; slow 3s lower and smooth press with neutral wrists.',
          steps: [
            'Stand an arm’s length from a wall with core gently braced.',
            'Keep elbows tucked ~45° and press smoothly while keeping shoulders down.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'Seated Pillow Press-Outs + Knee Plank',
          sets: [3, 3, 4], reps: ['10 presses', '12 presses', '15 presses'], sec: [30, 40, 50], estRepSec: 30,
          tool: 'timer', cadenceSec: 4, diagram: 'plank',
          cue: 'Squeeze a pillow between palms and press slowly forward for 3s, keeping shoulders relaxed.',
          steps: [
            'Sit tall in bed holding a folded pillow at chest height.',
            'Press inward while extending arms forward slowly, then return under control.'
          ]
        }
      ]
    },
    {
      id: 'upper-2',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Clip-On Bands',
          name: 'Step Box Band Rows (Posture Pull)',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip both resistance bands to the side rings of your step box, stand on the step, and row elbows back squeezing shoulder blades.',
          steps: [
            'Setup: Clip one resistance band to each metal ring on the sides of your aerobic step box, then stand in the middle of the step so your weight anchors it.',
            'Hinge slightly forward at the hips with a flat back, pull both elbows back toward your ribs, pause 1s squeezing shoulder blades, and lower slowly.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg Kettlebell 1-Arm Rows (L / R)',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '14 / side'], sec: [40, 50, 60], estRepSec: 45,
          tool: 'timer', diagram: 'kettlebell',
          cue: 'Hinge slightly with free hand on a chair/knee; pull the 6 kg kettlebell toward your hip.',
          steps: [
            'Keep back flat and neck neutral while gripping the 6 kg kettlebell.',
            'Row elbow smoothly toward your hip; switch arms at the halfway ping or after completing reps.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Prone Y-T-W Posture Raises',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'Lie face-down on your yoga mat (or bend forward standing) and lift arms gently into Y, T, then W shapes.',
          steps: [
            'Keep thumbs pointed upward to open the chest and engage upper back muscles.',
            'Hold each squeeze for 1 second before lowering smoothly.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Wall / Pillow Scapular Squeezes',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'Sit tall in bed, pull elbows back into imaginary pockets and squeeze shoulder blades for 2s.',
          steps: [
            'Keep ribs down and shoulders away from your ears.',
            'Exhale gently as you squeeze your upper back together.'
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
          name: '6 kg Kettlebell Halos + Curl-to-Press',
          sets: [3, 3, 4], reps: ['8 halos + 8 presses', '10 + 10', '12 + 12'], sec: [40, 50, 60], estRepSec: 45,
          tool: 'timer', diagram: 'kettlebell',
          cue: 'Hold the 6 kg KB upside-down by both sides of the handle; circle slowly around your head (switch at 50%), then press overhead.',
          steps: [
            'Brace your ribs down so your lower back does not arch during halos or presses.',
            'Move with smooth control around the head—great for shoulder stability and arm endurance.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Clip-On Bands',
          name: 'Step Box Band Bicep Curls & Shoulder Press',
          sets: [3, 3, 4], reps: ['10–12 reps', '12–15 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'bands',
          cue: 'Clip bands to the side rings of your step box, stand on the step, curl handles to shoulders, then press overhead.',
          steps: [
            'Setup: Clip one band to each side ring of your step box and stand in the center of the step holding both handles.',
            'Keep elbows tucked by your sides to curl up to your shoulders, then press straight overhead without leaning back.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Arm Circles & Isometric Chest/Back Pulses',
          sets: [3, 3, 4], reps: ['20 circles', '25 circles', '30 circles'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'pushup',
          cue: 'Keep arms raised at shoulder height and draw tight, controlled circles (reverse at 50%).',
          steps: [
            'Relax your neck while maintaining constant tension through shoulders and arms.',
            'Switch direction cleanly at the 50% ping.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'Seated Overhead Reach & Isometric Arm Hold',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'core',
          cue: 'Press palms together at chest height, extend arms overhead slowly, and circle back down.',
          steps: [
            'Sit upright on the edge of the bed with core gently engaged.',
            'Focus on smooth shoulder endurance without neck tension.'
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
          name: 'Tabletop Mini-Cycle Arm Endurance',
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'cardio', cardioType: 'cycle-arms', diagram: 'cycle',
          subPhases: [
            { ratio: 0.5, label: '⏩ Crank Forward (Steady Pace)', tone: 'work' },
            { ratio: 0.5, label: '⏪ Reverse Crank (Rear Shoulders)', tone: 'alt' }
          ],
          cue: 'Place your mini pedal exerciser on a sturdy table; crank forward for half the set, reverse at the 50% ping.',
          steps: [
            'Setup: Place your Node mini pedal exerciser on a sturdy table and turn the front tension knob to light-to-moderate.',
            'Crank forward with your hands until the 50% chime, then reverse direction to balance front & rear shoulders and forearms.'
          ]
        },
        {
          mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
          name: 'Music Boxing Shoulder Endurance Rounds',
          sets: [3, 3, 4], sec: [60, 75, 90], estRepSec: 60,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Keep gloves high in guard and snap crisp light punches to the LED pads—stay loose and breathe!',
          steps: [
            'Wear gloves and keep wrists straight in line with forearms on contact.',
            'Use moderate speed mode and focus on keeping your hands up the entire round.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box', highWristImpact: true,
          name: 'Step Tricep Dips (Bent Knees)',
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [30, 40, 50], estRepSec: 35,
          tool: 'timer', diagram: 'step',
          cue: 'Hands on the step edge behind you, knees bent; lower slowly just a few inches and press back up.',
          steps: [
            'Keep hips close to the step and elbows pointing straight back (never flared out).',
            'Keep range comfortable for shoulders—stop before any front-shoulder pinching.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Shadow Boxing Guard & Punch Flurries',
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'boxing',
          cue: 'Light, crisp jab-cross punches in the air with elbows tucked and shoulders relaxed.',
          steps: [
            'Zero wrist impact while still building great shoulder and arm stamina.',
            'Exhale sharply on every 2-punch combo.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Pillow Isometric Squeeze & Hold',
          sets: [3, 3, 4], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'towel',
          cue: 'Press open palms firmly into a folded pillow at chest height while breathing smoothly.',
          steps: [
            'Apply steady 70% inward pressure to fire chest, arms, and forearms without joint strain.',
            'Keep shoulders dropped away from ears.'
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
          name: 'Aerobic Step-Ups (Alternating Legs)',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '15 / leg'], sec: [45, 55, 65], estRepSec: 45,
          tool: 'timer', cadenceSec: 3, diagram: 'step',
          cue: 'Drive through your full foot on the step to stand tall; step down gently with control.',
          steps: [
            'Keep torso upright and avoid pushing off your back toes—let the top leg do the work.',
            'Hold the 6 kg kettlebell at your chest once Lv. 1 feels easy!'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Reverse Lunges or Split Squats (Wall Balance)',
          sets: [3, 3, 4], reps: ['8 / leg', '10 / leg', '12 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'step',
          cue: 'Step back softly, drop back knee partway down, and drive up through the front heel.',
          steps: [
            'Touch a wall or chair lightly for balance while building beginner knee stability.',
            'Switch lead legs evenly across the set.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Supine Glute Bridge March',
          sets: [3, 4, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 2, diagram: 'core',
          cue: 'Lift hips into a strong bridge and slowly march one knee up at a time without hips dropping.',
          steps: [
            'Plant heels firmly into mattress and squeeze glutes at the top.',
            'Keep ribcage tucked down so your lower back stays comfortable.'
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
          name: '6 kg Kettlebell Goblet Squats',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg kettlebell tight to your chest; sit hips back and down slowly, then drive through heels.',
          steps: [
            'Feet slightly wider than shoulder-width, toes turned slightly out.',
            'Keep chest tall and knees tracking over your middle toes as you stand.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Slow Tempo Bodyweight Squats',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'Lower for 3 seconds, pause 1 second at the bottom, and stand tall squeezing glutes.',
          steps: [
            'Reach arms forward for counterbalance and keep weight evenly across feet.',
            'Breathe in on the way down, exhale on the way up.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Side-Lying Clamshells & Leg Lifts',
          sets: [3, 3, 4], reps: ['12 / side', '15 / side', '18 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
          cue: 'Lie on your side with knees bent; lift top knee slowly (switch sides at the 50% ping).',
          steps: [
            'Keep hips stacked vertically—do not roll backward as you lift.',
            'Great hip-stabilizer strength with zero knee load.'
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
          name: '6 kg Kettlebell Romanian Deadlifts (RDLs)',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Hold the 6 kg KB with both hands in front of your thighs; soft knees, push hips straight back until you feel a hamstring stretch.',
          steps: [
            'Keep spine long and shoulders pulled gently back—never round your lower back.',
            'Drive hips forward and squeeze glutes cleanly to stand tall.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Yoga Mat',
          name: 'Step-Elevated Glute Bridges',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'step',
          cue: 'Rest heels on the aerobic step while lying on your mat; drive hips high and pause 1s at the top.',
          steps: [
            'Tuck tailbone slightly so glutes and hamstrings do the lifting instead of your lower back.',
            'Lower slowly with control between every rep.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mat / Bodyweight',
          name: 'Floor Glute Bridges (Slow Squeeze)',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Drive through heels to lift hips into a straight line from knees to shoulders.',
          steps: [
            'Hold a 1-second glute squeeze at the top of each rep.',
            'Breathe smoothly throughout.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Rhythmic Hip Thrust Pulses',
          sets: [3, 3, 4], sec: [30, 40, 50], estRepSec: 30,
          tool: 'pacer', pacerBpm: 120, pacerRamp: false, diagram: 'core',
          cue: 'Heels planted in mattress, hips lifted; pulse smoothly to the 120 BPM beat.',
          steps: [
            'Keep ribs tucked and glutes engaged without arching your lower back.',
            'Focus on relaxed, rhythmic breathing.'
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
          name: 'Step Edge Calf Raises & Ankle Balance',
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'step',
          cue: 'Stand with balls of feet on the step edge (hand near wall); rise high for 1s, lower gently for 2s.',
          steps: [
            'Move straight up through your big and second toes without rolling ankles outward.',
            'Strengthens calves and protects ankles for treadmill walking/jogging.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Calf Raises & Ankle Flow',
          sets: [3, 3, 3], reps: ['15 reps', '18 reps', '20 reps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'treadmill',
          cue: 'Rise onto balls of feet for 1s, pause briefly, and lower smoothly for 2s.',
          steps: [
            'Use a wall lightly for balance so you get full height on every rep.',
            'Great ankle conditioning for walking and jogging.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Ankle Pumps & Hamstring Hold',
          sets: [3, 3, 3], reps: ['20 pumps', '25 pumps', '30 pumps'], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 2, diagram: 'core',
          cue: 'Point and flex ankles briskly to flush lower legs, then hold a gentle heel dig.',
          steps: [
            'Full range of motion pointing toes away and pulling back toward shins.',
            'Finish the last 10s pressing heels gently down into the mattress.'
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
          name: 'Beginner Treadmill Incline Walk (Zone 2)',
          sets: [1, 1, 1], sec: [600, 840, 1080], estRepSec: 600,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          cue: 'Walk briskly at {inclineWalkSpeed} {unit} on incline {inclineLevel} (conversational pace, ~125–145 bpm).',
          steps: [
            'Start 2 min easy at {walkSpeed} {unit} to warm up, then raise incline to {inclineLevel} at {inclineWalkSpeed} {unit}.',
            'Swing arms naturally without gripping rails; tap Log on the card when done to save your speed/incline.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
          name: 'Seated Mini-Cycle Steady Endurance Ride',
          sets: [1, 1, 1], sec: [600, 840, 1080], estRepSec: 600,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Place your mini pedal exerciser on the floor in front of a sturdy chair; pedal smoothly at moderate tension.',
          steps: [
            'Keep knees aligned straight over pedals and hold a steady cadence for the whole block.',
            'Adjust the tension knob up slightly every 3 minutes if breathing feels very easy.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Rhythmic Step-Up Cardio Flow',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'cardio', cardioType: 'step', diagram: 'step',
          cue: 'Steady up-up, down-down marching onto the step box at a lively, sustainable rhythm.',
          steps: [
            'Switch your lead foot every minute so both legs share the work equally.',
            'Keep shoulders relaxed and swing arms naturally to elevate heart rate.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Low-Impact Brisk March & High-Knee Intervals',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'timer', diagram: 'treadmill',
          cue: 'March briskly in place pumping arms; pick up pace cleanly for the last 30s of each round.',
          steps: [
            'Land softly on the balls of your feet to keep knees and ankles happy.',
            'Focus on deep, rhythmic breathing throughout.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Supine Bicycle & Glute March Intervals',
          sets: [3, 4, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'core',
          cue: 'Cycle legs smoothly in the air until the 50% ping, then switch to controlled glute bridge marches.',
          steps: [
            'Keep lower back gently pressed into the mattress as you pedal.',
            'Steady breathing elevates heart rate gently right from bed.'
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
          name: 'Wall Music Boxing Rhythm Rounds',
          sets: [3, 4, 4], sec: [120, 150, 180], estRepSec: 120,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Follow the illuminated LED pads in rhythm! Stay light on your feet, rotate hips gently, and log your hit score.',
          steps: [
            'Setup: Put on your boxing gloves, turn on your wall LED Music Boxing machine on a comfortable beginner speed mode, and stand in an athletic stance.',
            'Keep wrists straight in line with forearms inside your gloves and breathe out on punch flurries.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Beginner Walk / Jog Intervals (1m Jog / 2m Walk)',
          sets: [2, 3, 4], sec: [180, 180, 180], estRepSec: 180,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          subPhases: [
            { sec: 60, label: '🏃 Beginner Jog @ {jogSpeed} {unit}', tone: 'work' },
            { sec: 120, label: '🚶 Recovery Walk @ {walkSpeed} {unit}', tone: 'rest' }
          ],
          cue: '1 min light beginner jog at {jogSpeed} {unit}, followed by 2 min recovery walk at {walkSpeed} {unit}.',
          steps: [
            'Keep your jog stride short, light, and relaxed—never sprint all-out as a beginner.',
            'Use the 2-minute walk to let your heart rate drop smoothly before the next round.'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
          name: 'Mini-Cycle Speed Surge Intervals (30s Fast / 30s Easy)',
          sets: [3, 4, 5], sec: [60, 60, 60], estRepSec: 60,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          subPhases: [
            { ratio: 0.5, label: '⚡ Fast Spin Surge', tone: 'work' },
            { ratio: 0.5, label: '🚴 Easy Recovery Cruise', tone: 'rest' }
          ],
          cue: 'Pedal briskly until the 50% ping, then cruise smoothly for the second half of the minute.',
          steps: [
            'Setup: Place your Node mini pedal exerciser on the floor in front of a sturdy chair with light tension so you can spin fast without bouncing.',
            'Focus on quick heart-rate recovery during the easy 30 seconds.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Shadow Boxing & Step-Touch Cardio Rounds',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'timer', diagram: 'boxing',
          cue: 'Bounce lightly side-to-side mixing fast straight punches and gentle knee drives.',
          steps: [
            'Zero impact on wrists while still delivering an awesome cardio sweat.',
            'Keep shoulders dropped and breathing steady.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Flutter Kicks + Seated Air Punches',
          sets: [3, 4, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
          cue: 'Small controlled kicks until the 50% ping, then sit up for brisk, relaxed air punches.',
          steps: [
            'Keep your core gently braced so lower back stays comfortable.',
            'Use the rest period to follow the 4–6 breath cue.'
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
          name: 'Cool-Down Mini-Cycle Easy Flush + Calf Stretch',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'cycle',
          cue: 'Place your Node mini-cycle on the floor in front of a chair, drop tension very low, and spin gently with 4s-in / 6s-out breathing.',
          steps: [
            'Lowers heart rate smoothly after treadmill or boxing intervals.',
            'Finish with a quick 20s calf stretch per side.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Easy Cool-Down Walk',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'treadmill',
          cue: 'Flat incline (1%), easy stroll at {walkSpeed} {unit} paired with slow 4–6 breathing.',
          steps: [
            'Let your shoulders drop and shake out your hands while cooling down.',
            'Great habit for faster aerobic recovery.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mat / Bodyweight',
          name: '4–6 Breath Cool-Down & Lower-Body Stretch',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Slow nasal inhales (4s) and long exhales (6s) while stretching calves and hamstrings.',
          steps: [
            'Bring your heart rate gently back to resting levels.',
            'Unclench jaw, shoulders, and hands.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed 4–6 Breath Recovery Reset',
          sets: [1, 1, 1], sec: [120, 180, 240], estRepSec: 120,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Inhale 4 counts, exhale 6 counts to settle your heart rate smoothly.',
          steps: [
            'Place one hand on chest and one on belly—feel the belly expand gently on inhale.',
            'Stretch ankles and roll wrists loosely.'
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
          name: 'Slow Controlled Dead Bugs',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Glue your lower back gently into the yoga mat; exhale as you extend opposite arm & leg slowly.',
          steps: [
            'Start lying on your mat with knees stacked over hips and arms reaching straight up.',
            'Only lower your heel as far as you can without your lower back arching off the mat.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Standing Cross-Body Core March',
          sets: [3, 3, 4], reps: ['10 / side', '12 / side', '15 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Stand tall, brace abs, and press opposite hand gently into lifted knee for 2s per rep.',
          steps: [
            'Exhale firmly as hand meets knee to ignite deep core stabilizers.',
            'Keep torso tall—never hunch forward.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Dead Bugs (Mattress Support)',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Keep ribs pulled down toward hips; extend opposite arm & leg slowly on each 3s chime.',
          steps: [
            'Move with slow control—exhale smoothly during every extension.',
            'Keep head and shoulders resting comfortably.'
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
          name: 'Forearm Plank Hold (with Gentle Shifts)',
          sets: [3, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Forearms parallel on your mat, ribs tucked, glutes gently squeezed—breathe steadily the whole hold.',
          steps: [
            'Drop to knees anytime your lower back starts to dip—clean form always beats shaky holds.',
            'Optional: glide shoulders 1 inch forward and back slowly for extra shoulder stability.'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box',
          name: 'Incline Forearm Plank on Step',
          sets: [3, 3, 4], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Forearms on the aerobic step; keep body straight from head to heels with quiet nasal breaths.',
          steps: [
            'Slight elevation makes plank form cleaner and easier on shoulders and lower back.',
            'Save a new Hold PR whenever you beat your longest clean hold!'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'High-Incline Counter / Couch Plank Hold',
          sets: [3, 3, 4], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Forearms on a sturdy couch or counter; keep ribs tucked and breathe smoothly.',
          steps: [
            'Press elbows actively down to keep shoulders away from your ears.',
            'Reset briefly if form breaks.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Supported Knee / Forearm Plank',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'plank',
          cue: 'Press forearms into mattress, knees supported, ribs tucked, and never hold your breath.',
          steps: [
            'Keep hips in a straight line from shoulders to knees.',
            'Steady breathing keeps core tension smooth.'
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
          name: '6 kg Kettlebell Suitcase March (Anti-Lean Core)',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', diagram: 'kettlebell',
          subPhases: [
            { ratio: 0.5, label: '✋ Left Hand Hold — Tall Posture', tone: 'work' },
            { ratio: 0.5, label: '✋ Right Hand Hold — Tall Posture', tone: 'alt' }
          ],
          cue: 'Hold the 6 kg KB in ONE hand like a suitcase; march slowly in place without leaning sideways (switch at 50%).',
          steps: [
            'Keep shoulders completely level—your side abs work hard to stop you leaning sideways.',
            'Bonus: builds real functional grip and forearm endurance at the same time!'
          ]
        },
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Bird-Dog Stability Holds (Alternating)',
          sets: [3, 3, 4], reps: ['8 / side', '10 / side', '12 / side'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'core',
          cue: 'On hands and knees on the mat, reach opposite arm & leg long without letting your hips twist.',
          steps: [
            'Pause 2 seconds at full extension while bracing your core.',
            'Move quietly and steadily rather than rushing.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Hollow-Body Core Brace Hold',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
          cue: 'Press lower back flat, lift shoulders slightly (knees bent for beginner), and breathe steadily.',
          steps: [
            'Keep knees tucked slightly toward chest to keep lower back glued down.',
            'Extend legs slightly lower as your core gets stronger.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Supine Hollow Hold & Tiny Kicks',
          sets: [3, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
          cue: 'Brace abs gently on mattress, lift heels 6 inches, and breathe cleanly.',
          steps: [
            'Bend knees slightly if you feel any lower-back strain.',
            'Focus on smooth tension across your front core.'
          ]
        }
      ]
    },
    {
      id: 'core-4',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['mat'], gearTag: 'Yoga Mat',
          name: 'Rhythmic Hip Thrust Pulses (120 BPM)',
          sets: [3, 3, 4], sec: [30, 40, 50], estRepSec: 30,
          tool: 'pacer', pacerBpm: 120, pacerRamp: false, diagram: 'core',
          cue: 'Lie on your back on your yoga mat with knees bent and feet flat; lift hips into a bridge and pulse smoothly at 120 BPM.',
          steps: [
            'Keep glutes engaged and ribcage tucked down.',
            'Follow the 120 BPM pacer cleanly without rushing.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Rhythmic Standing Hip Hinge Pulses (120 BPM)',
          sets: [3, 3, 4], sec: [30, 40, 50], estRepSec: 30,
          tool: 'pacer', pacerBpm: 120, pacerRamp: false, diagram: 'core',
          cue: 'Gentle athletic stance; drive hips smoothly to the 120 BPM rhythm with relaxed breathing.',
          steps: [
            'Keep knees soft and core lightly braced.',
            'Match the beat effortlessly without tension in your shoulders.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Rhythmic Hip Thrust Pulses',
          sets: [3, 3, 4], sec: [30, 40, 50], estRepSec: 30,
          tool: 'pacer', pacerBpm: 120, pacerRamp: false, diagram: 'core',
          cue: 'Heels planted into mattress, hips lifted; pulse smoothly to the 120 BPM pacer.',
          steps: [
            'Keep ribs tucked so glutes and core carry the rhythm.',
            'Breathe naturally throughout the set.'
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
          name: 'Reflex Tap Intervals (Cadence Endurance)',
          sets: [4, 4, 5], sec: [20, 30, 40], estRepSec: 25,
          tool: 'tapLab', diagram: 'taps',
          cue: 'Keep wrists relaxed, breathe naturally, and tap evenly on the on-screen touch pads (or D F / J K on a keyboard).',
          steps: [
            'Rest forearms comfortably with neutral wrists and loose shoulders.',
            'Focus on zero pace drop-off in the final 8 seconds; alternate lead hand each set.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Reflex Tap Intervals',
          sets: [4, 4, 5], sec: [20, 30, 40], estRepSec: 25,
          tool: 'tapLab', diagram: 'taps',
          cue: 'Tap rapidly on pillow or screen pads with relaxed wrists and steady breathing.',
          steps: [
            'Rest forearm on pillow so shoulders stay completely dropped.',
            'Keep rhythm crisp through the full interval.'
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
          name: 'Tempo Mobility Glides (1–2 in)',
          sets: [3, 4, 4], sec: [25, 35, 45], estRepSec: 30,
          tool: 'pacer', pacerBpm: 220, pacerRamp: true, diagram: 'glide',
          cue: 'Rest flat, relaxed fingers on the glide pad or pillow; keep tight 1–2 inch lateral rhythm.',
          steps: [
            'Maintain light, steady downward contact so movement stays smooth.',
            'Ride the 220+ BPM build-up pacer with compact 1–2 inch strokes.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Tempo Mobility Glides',
          sets: [3, 4, 4], sec: [25, 35, 45], estRepSec: 30,
          tool: 'pacer', pacerBpm: 220, pacerRamp: true, diagram: 'glide',
          cue: 'Glide smoothly 1–2 inches side-to-side across pillow or sheet.',
          steps: [
            'Keep elbow loose and strokes tight (1–2 in).',
            'Follow the 220+ BPM pacer smoothly without tension.'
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
          name: '6 kg Kettlebell Grip Hold & Wrist Control',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'hold', diagram: 'kettlebell',
          cue: 'Stand tall holding the 6 kg KB firmly (switch hands at 50% ping), keeping wrist neutral and shoulder packed.',
          steps: [
            'Grip tightly through all fingers without shrugging your shoulder.',
            'Optional: alternate 1 set KB farmer hold and 1 set damp towel wringing.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Towel / Bodyweight',
          name: 'Towel Wringing Grip Hold (Switch Every 5s)',
          sets: [3, 3, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Twist a rolled towel tightly in front of your chest, reversing twist direction on every 5s chime.',
          steps: [
            'Keep elbows slightly hovering away from ribs for bonus shoulder endurance.',
            'Breathe smoothly—never hold your breath during isometric squeezes.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'Bedside Pillow / Towel Twist Hold',
          sets: [3, 3, 4], sec: [35, 45, 55], estRepSec: 35,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Twist a rolled towel or pillow edge tightly, reversing every 5s chime with calm breathing.',
          steps: [
            'Sit upright in bed holding a rolled towel or pillow edge.',
            'Hold firm, smooth grip tension and switch direction at every ping.'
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
          mode: 'full', requires: [], gearTag: 'Tendon Care',
          name: 'Extensor Spreads & Wrist Tendon Glides',
          sets: [2, 3, 3], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Open fingers wide for 20s to balance flexors, then cycle smooth tendon glides with 4–6 breathing.',
          steps: [
            'Open hands briskly against air or a light hair tie/rubber band.',
            'Finish with gentle palm-up and palm-down stretches.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Extensor Flicks & Wrist Circles',
          sets: [2, 3, 3], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Loose fist then flick fingers wide repeatedly, followed by slow wrist circles.',
          steps: [
            'Flushes grip tightness and keeps tendons healthy.',
            'Pair with slow 4s-in / 6s-out breaths.'
          ]
        }
      ]
    }
  ],

  // 6. FULL-BODY CONDITIONING (Circuit)
  fullbody: [
    {
      id: 'full-1',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['boxing'], gearTag: 'Music Boxing', highWristImpact: true,
          name: 'Music Boxing Warmup & Speed Rounds',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'cardio', cardioType: 'boxing', diagram: 'boxing',
          cue: 'Fast, light punches to the LED pads—stay bouncy on your feet and keep breathing rhythmically.',
          steps: [
            'Setup: Put on your boxing gloves and turn on your wall LED Music Boxing machine at an easy-to-moderate speed.',
            'Tap Log on the card when finished to track your hit score trend!'
          ]
        },
        {
          mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle',
          name: 'Mini-Cycle Energetic Leg Spin',
          sets: [3, 4, 4], sec: [90, 120, 150], estRepSec: 90,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Place your Node mini-cycle on the floor in front of a chair at moderate tension—pick up cadence in the final 20 seconds.',
          steps: [
            'Sit upright with core lightly braced to keep energy high.',
            'Use the rest period to shake out arms and breathe 4–6.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Treadmill Brisk Walk / Jog Opener',
          sets: [1, 1, 1], sec: [360, 480, 600], estRepSec: 360,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          subPhases: [
            { sec: 120, label: '🚶 Brisk Walk @ {inclineWalkSpeed} {unit}', tone: 'rest' },
            { sec: 60, label: '🏃 Beginner Jog @ {jogSpeed} {unit}', tone: 'work' }
          ],
          cue: 'Alternate 2 min brisk walk ({inclineWalkSpeed} {unit}) and 1 min beginner jog ({jogSpeed} {unit}).',
          steps: [
            'Builds heat smoothly before jumping into kettlebell and band work.',
            'Keep stride light and relaxed.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Shadow Boxing & High-Knee March Rounds',
          sets: [3, 3, 4], sec: [60, 75, 90], estRepSec: 60,
          tool: 'timer', diagram: 'boxing',
          cue: 'Shadow box briskly until the 50% ping, then switch straight into brisk knee drives.',
          steps: [
            'Low-impact full-body warmup with zero gear needed.',
            'Keep shoulders loose and exhale sharply on combos.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Glute Bridge + Air Punch Circuit',
          sets: [3, 3, 4], sec: [45, 60, 75], estRepSec: 45,
          tool: 'timer', diagram: 'core',
          cue: 'Hold a steady glute bridge while throwing crisp, light ceiling punches.',
          steps: [
            'Fires lower body, core, and arms simultaneously with zero joint impact.',
            'Breathe continuously.'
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
          name: '6 kg KB Goblet Squat-to-Press (Thrusters)',
          sets: [3, 3, 4], reps: ['8–10 reps', '10–12 reps', '12–15 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 4, diagram: 'kettlebell',
          cue: 'Squat down holding the 6 kg KB at your chest, then use your leg drive to press it smoothly overhead.',
          steps: [
            'Exhale as you drive upward and lock ribs down at the top.',
            'A total-body classic combining legs, core, shoulders, and cardio!'
          ]
        },
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Clip-On Bands',
          name: 'Step-Up + Band Bicep Curl Combo',
          sets: [3, 3, 4], reps: ['10 reps', '12 reps', '14 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'step',
          cue: 'Clip both resistance bands to the side rings of your step box; hold the handles as you step up, curl at the top, and step down.',
          steps: [
            'Setup: Clip one resistance band onto each side ring of your aerobic step box and hold a handle in each hand.',
            'Step up onto the box, curl handles to shoulders at the top, lower hands, and step down—alternating lead legs.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Squat to Overhead Reach',
          sets: [3, 3, 4], reps: ['12 reps', '15 reps', '18 reps'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 3, diagram: 'core',
          cue: 'Sit hips back into a smooth squat, stand tall, and reach both arms cleanly overhead.',
          steps: [
            'Keep weight evenly across feet and breathing rhythmic.',
            'Great full-body blood flow without equipment.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Seated Pillow Press + Knee Extensions',
          sets: [3, 3, 4], reps: ['10 / leg', '12 / leg', '14 / leg'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'core',
          cue: 'Sit tall, press pillow forward while extending one leg straight, squeezing your quad.',
          steps: [
            'Alternate legs smoothly on every rep.',
            'Keep shoulders down and relaxed.'
          ]
        }
      ]
    },
    {
      id: 'full-3',
      isStrength: true,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Box + Clip-On Bands', highWristImpact: true,
          name: 'Superset: Step Box Band Rows + Incline Push-Ups',
          sets: [3, 3, 4], reps: ['8 rows + 8 push-ups', '10 + 10', '12 + 12'], sec: [45, 55, 65], estRepSec: 45,
          tool: 'timer', diagram: 'bands',
          subPhases: [
            { ratio: 0.5, label: '💪 Step Box Band Rows', tone: 'work' },
            { ratio: 0.5, label: '🪜 Step Incline Push-Ups', tone: 'alt' }
          ],
          cue: 'Stand on your step box and row the clipped bands until 50%, then place hands on the step edge for incline push-ups.',
          steps: [
            'Setup: Clip both bands to the side rings of your step box; stand on the step for rows, then drop handles and put hands on the step edge for push-ups.',
            'Pairs upper-back pulling with chest/arm pushing for balanced strength.'
          ]
        },
        {
          mode: 'full', requires: ['kettlebell'], gearTag: '6 kg KB',
          name: '6 kg KB Hinges + Halos Combo',
          sets: [3, 3, 4], reps: ['8 RDLs + 6 halos', '10 + 8', '12 + 10'], sec: [45, 55, 65], estRepSec: 45,
          tool: 'timer', diagram: 'kettlebell',
          cue: 'Hold 6 kg KB in both hands for hip hinges (push hips back, flat back) until 50%, then hold upside-down by handle sides to circle slowly around your head.',
          steps: [
            'Keep spine long during hinges and ribs tucked during halos.',
            'Zero wrist impact—super joint-friendly.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Bodyweight',
          name: 'Wall Push-Ups + Posture Pull-Backs',
          sets: [3, 3, 4], reps: ['10 + 10', '12 + 12', '15 + 15'], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', diagram: 'pushup',
          cue: 'Slow wall push-ups until the 50% ping, then stand tall and squeeze shoulder blades back.',
          steps: [
            'Balances front and back of upper body cleanly.',
            'Wrist-friendly and beginner-accessible.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Towel Wringing + Scapular Squeezes',
          sets: [3, 3, 4], sec: [40, 50, 60], estRepSec: 40,
          tool: 'timer', cadenceSec: 5, diagram: 'towel',
          cue: 'Wring a rolled towel tightly reversing every 5s, keeping shoulder blades pulled gently back.',
          steps: [
            'Works forearms, arms, and posture together.',
            'Keep neck loose and breathing steady.'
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
          name: 'Plank or Hollow-Body Core Hold',
          sets: [2, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Choose forearm plank or hollow-body hold on your yoga mat; hold clean tension with quiet breaths.',
          steps: [
            'Stop a second early if form breaks—save your best clean time as a Hold PR.',
            'Shake out forearms and finish strong!'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Step Box / Couch',
          name: 'Incline Plank Core Hold',
          sets: [2, 3, 3], sec: [25, 35, 45], estRepSec: 25,
          tool: 'hold', diagram: 'plank',
          cue: 'Forearms on couch/step; lock ribs down and hold steady breathing to finish the session.',
          steps: [
            'Squeeze glutes gently to protect your lower back.',
            'Relax jaw and shoulders.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Hollow Hold Finisher',
          sets: [2, 3, 3], sec: [20, 30, 40], estRepSec: 20,
          tool: 'hold', diagram: 'core',
          cue: 'Press lower back gently into mattress and hold legs slightly lifted (knees softly bent if needed).',
          steps: [
            'Keep breathing smooth—never hold your breath.',
            'Great low-strain finisher.'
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
          name: '4–6 Calm Breath Wind-Down & Full-Body Stretch',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Inhale 4s, exhale 6s (6 breaths/min) on your yoga mat while gently stretching hips, hamstrings & chest.',
          steps: [
            'Cycle slowly through child’s pose, gentle supine spinal twist, and doorway chest opener.',
            'Unclench jaw, shoulders, and forearms—let your nervous system downshift.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: '4–6 Breath Wind-Down & Standing Stretch',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Inhale 4s, exhale 6s while flowing through gentle doorway chest stretch, calf stretch & shoulder rolls.',
          steps: [
            'Move effortlessly—recovery stretches should feel soothing, never forced.',
            'Great time to archive your completed week!'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed 4–6 Calm Breath & Full-Body Stretch',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Inhale 4 counts, exhale 6 counts right from bed with gentle knee-to-chest & shoulder stretches.',
          steps: [
            'Let your shoulders melt away from your ears on every 6-second exhale.',
            'Finish with loose ankle and wrist circles.'
          ]
        }
      ]
    },
    {
      id: 'rec-2',
      isStrength: false,
      variants: [
        {
          mode: 'full', requires: ['stepBands'], gearTag: 'Step Band (1 Unclipped)',
          name: 'Gentle Step-Band Pull-Aparts & Wrist Glides',
          sets: [2, 2, 3], sec: [60, 60, 75], estRepSec: 60,
          tool: 'timer', breathCue: true, diagram: 'bands',
          cue: 'Unclip 1 loose band from your step box for light chest-height pull-aparts until 50%, then slow finger tendon glides.',
          steps: [
            'Setup: Unclip ONE loose resistance band from your step box and hold it in front of your chest with both hands.',
            'Pull hands apart sideways gently to open desk shoulders until 50%, then cycle fingers through straight, hook fist, and full fist.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Tendon Care',
          name: 'Wrist Tendon Glides & Shoulder Roll Flow',
          sets: [2, 2, 3], sec: [60, 60, 75], estRepSec: 60,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Smooth finger tendon glides, palm-up/palm-down stretches & slow backward shoulder rolls.',
          steps: [
            'Flushes forearm tightness and supports healthy wrists.',
            'Stay paired with gentle 4–6 breathing.'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Wrist, Finger & Shoulder Mobility Flow',
          sets: [2, 2, 3], sec: [50, 60, 75], estRepSec: 50,
          tool: 'timer', breathCue: true, diagram: 'taps',
          cue: 'Rest elbows on pillows for slow wrist circles, gentle finger spreads & shoulder squeezes.',
          steps: [
            'Zero strain—keeps tendons supple before next week.',
            'Archive your week once finished!'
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
          name: 'Easy Low-Tension Mini-Cycle Recovery Flush',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
          cue: 'Place your Node mini-cycle in front of a chair (or on a table for arms) and dial tension all the way down for an effortless spin.',
          steps: [
            'Should feel effortless (2/10 effort)—pure light circulation to speed up muscle recovery.',
            'Great while watching YouTube or listening to music.'
          ]
        },
        {
          mode: 'full', requires: ['treadmill'], gearTag: 'Treadmill',
          name: 'Easy Flat Treadmill Stroll',
          sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
          tool: 'cardio', cardioType: 'treadmill', diagram: 'treadmill',
          cue: 'Flat incline (1%) at a relaxed stroll ({walkSpeed} {unit}) with loose arms and easy nasal breathing.',
          steps: [
            'Gentle active recovery flushes leg stiffness without adding fatigue.',
            'Keep effort completely conversational.'
          ]
        },
        {
          mode: 'full', requires: [], gearTag: 'Mobility',
          name: 'Easy Indoor Walk & Posture Shake-Out',
          sets: [1, 1, 1], sec: [180, 240, 300], estRepSec: 180,
          tool: 'timer', breathCue: true, diagram: 'treadmill',
          cue: 'Walk casually around the room shaking out arms and wrists with slow 4–6 breaths.',
          steps: [
            'Simple circulation boost to wrap up recovery day.',
            'Celebrate showing up all week!'
          ]
        },
        {
          mode: 'bed', requires: [], gearTag: 'In-Bed',
          name: 'In-Bed Ankle Circles & Deep Relaxation',
          sets: [1, 1, 1], sec: [120, 180, 240], estRepSec: 120,
          tool: 'timer', breathCue: true, diagram: 'core',
          cue: 'Slow ankle circles and full-body muscle release on each 6-second exhale.',
          steps: [
            'Let legs, hips, back, and hands go completely heavy into the mattress.',
            'Ready for a fresh week tomorrow!'
          ]
        }
      ]
    }
  ]
};

// Optional Quick Finishers (3–5 min per-day add-ons)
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
        cue: 'Quick 3-minute boxing boost on your wall LED boxing machine—keep hands high and stay loose!',
        steps: [
          'Two upbeat rounds to get your heart rate up fast when short on time.',
          'Wear gloves, keep wrists straight, and breathe out sharply on combos.'
        ]
      },
      {
        mode: 'full', requires: ['cycle'], gearTag: 'Mini Cycle (Legs)',
        name: 'Mini-Cycle Sprint Burst (Wrist-Safe)',
        sets: [2, 2, 3], sec: [60, 75, 90], estRepSec: 60,
        tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
        cue: 'Place mini pedal exerciser in front of a chair—30s brisk push, then smooth spin.',
        steps: [
          'Automatic wrist-safe option when boxing is off or wrists are tight.',
          'Quick heart-rate spike with zero upper-body joint impact.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Bodyweight',
        name: '3-Min Shadow Boxing Burst',
        sets: [2, 2, 3], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', diagram: 'boxing',
        cue: 'Crisp, fast shadow-boxing flurries in the air—zero gear, quick cardio boost!',
        steps: [
          'Mix jabs, crosses, and light hooks while bouncing gently on your feet.',
          'Shake arms loose during rest.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Seated Air Punch Burst',
        sets: [2, 2, 3], sec: [45, 60, 75], estRepSec: 45,
        tool: 'timer', diagram: 'boxing',
        cue: 'Sit tall and throw brisk, relaxed straight punches forward with quick exhales.',
        steps: [
          'Elevates heart rate gently right from bed.',
          'Drop shoulders during the 4–6 breath rest.'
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
        cue: 'Quick grip & reflex boost! Alternate Reflex Tap Lab sets with relaxed, neutral wrists.',
        steps: [
          'Keep shoulders dropped and focus on consistent pace to the chime.',
          'Great 4-minute dexterity top-up on busy days.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Reflex Taps',
        sets: [2, 3, 3], sec: [25, 30, 40], estRepSec: 25,
        tool: 'tapLab', diagram: 'taps',
        cue: 'Tap evenly on pillow or screen pads with relaxed wrists.',
        steps: [
          'Focus on crisp, smooth cadence without tension.',
          'Shake hands out gently afterward.'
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
        name: '3-Min Core Burn (Plank + Dead Bug)',
        sets: [2, 2, 3], sec: [40, 50, 60], estRepSec: 40,
        tool: 'timer', diagram: 'plank',
        subPhases: [
          { ratio: 0.5, label: '🧱 Forearm Plank Hold', tone: 'work' },
          { ratio: 0.5, label: '🎯 Slow Dead Bugs', tone: 'alt' }
        ],
        cue: 'On your yoga mat: hold a clean forearm plank until 50%, then flip onto your back for slow dead bugs.',
        steps: [
          'Locks in core stability in under 4 minutes.',
          'Keep lower back flat and breathing steady.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Step Box / Couch',
        name: '3-Min Incline Plank Hold',
        sets: [2, 2, 3], sec: [30, 40, 50], estRepSec: 30,
        tool: 'hold', diagram: 'plank',
        cue: 'Forearms on your aerobic step or couch; hold clean core tension with steady nasal breathing.',
        steps: [
          'Ribs tucked, glutes squeezed.',
          'Tap Save Hold PR if you beat your longest clean hold!'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Dead Bugs & Hollow Hold',
        sets: [2, 2, 3], sec: [35, 45, 55], estRepSec: 35,
        tool: 'timer', diagram: 'core',
        cue: 'Slow dead bugs until 50% ping, then hold a gentle hollow-body brace.',
        steps: [
          'Keep lower back comfortably pressed into the mattress.',
          'Breathe smoothly throughout.'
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
        name: '4-Min Mini-Cycle Easy Flush',
        sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
        tool: 'cardio', cardioType: 'cycle-legs', diagram: 'cycle',
        cue: 'Set your Node mini-cycle to light tension in front of a chair (or on a table for arms) for a smooth 4-minute spin.',
        steps: [
          'Keep cadence smooth and relaxed while breathing easily.',
          'Great low-effort boost while watching YouTube!'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Bodyweight',
        name: '4-Min Easy Recovery Walk',
        sets: [1, 1, 1], sec: [240, 300, 360], estRepSec: 240,
        tool: 'timer', breathCue: true, diagram: 'treadmill',
        cue: 'Easy walking pace paired with calm 4–6 breathing to wake up circulation.',
        steps: [
          'Shake out arms and shoulders as you walk.',
          'Simple 4-minute habit to keep your streak alive.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Gentle Bicycle & Breath Reset',
        sets: [1, 1, 1], sec: [150, 180, 240], estRepSec: 150,
        tool: 'timer', breathCue: true, diagram: 'core',
        cue: 'Gentle slow air-pedaling paired with 4–6 calm breathing.',
        steps: [
          'Low effort—pure blood flow and relaxation.',
          'Drop legs and relax for the final minute.'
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
        mode: 'full', requires: ['stepBands'], gearTag: 'Step Band (Unclipped)',
        name: '3-Min Posture Band & Wrist Reset',
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'bands',
        cue: 'Unclip one band from your step box for light chest-height pull-aparts until 50%, then gentle wrist stretches.',
        steps: [
          'Undoes desk/screen posture and keeps wrists feeling fresh.',
          'Keep tension light and shoulders down.'
        ]
      },
      {
        mode: 'full', requires: [], gearTag: 'Bodyweight',
        name: '3-Min Doorway Stretch & Wrist Glides',
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'taps',
        cue: 'Open chest gently against a doorway until 50%, then flow through slow wrist tendon glides.',
        steps: [
          'Pair with calm 4s inhale / 6s exhale.',
          'Leaves shoulders and forearms completely loose.'
        ]
      },
      {
        mode: 'bed', requires: [], gearTag: 'In-Bed',
        name: 'In-Bed Wrist Circles & 4–6 Breath',
        sets: [2, 2, 2], sec: [60, 75, 90], estRepSec: 60,
        tool: 'timer', breathCue: true, diagram: 'taps',
        cue: 'Slow wrist circles, finger spreads, and shoulder drops with 4–6 breathing.',
        steps: [
          'Soothing wind-down for hands and neck.',
          'Exhale all residual tension.'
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

// Return all variants compatible with current Location Mode, Readiness, and enabled Equipment
App.getCompatibleVariants = function (ex) {
  const s = App.state;
  const variants = ex.variants || [];
  if (s.mode === 'bed') {
    const bedVariants = variants.filter(v => v.mode === 'bed');
    return bedVariants.length ? bedVariants : [variants[variants.length - 1]];
  }
  const isTight = s.readiness === 'tight';
  const fullVariants = variants.filter(v => v.mode === 'full');
  const hasGear = (v) => (v.requires || []).every(req => s.equipment && s.equipment[req] !== false);
  const compatible = fullVariants.filter(v => hasGear(v) && !(isTight && v.highWristImpact));
  if (compatible.length) return compatible;
  return [fullVariants[fullVariants.length - 1] || variants[0]];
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

// Pick the active variant (respecting Location Mode, Readiness, Equipment, quick swap, and user overrides)
App.resolveVariant = function (ex, day = null) {
  const s = App.state;
  const targetDay = day || s.activeDay;
  const variants = ex.variants || [];
  const compatible = App.getCompatibleVariants(ex);
  const swapKey = App.getSetKey(targetDay, ex.id);
  const swapIdx = (s.dayVariantSwaps && Number.isInteger(s.dayVariantSwaps[swapKey])) ? s.dayVariantSwaps[swapKey] : 0;
  const chosen = compatible[swapIdx % compatible.length] || compatible[0];

  const isBed = s.mode === 'bed';
  const isTight = s.readiness === 'tight';
  const fullVariants = variants.filter(v => v.mode === 'full');
  const firstFull = fullVariants[0];
  const hasGear = (v) => (v.requires || []).every(req => s.equipment && s.equipment[req] !== false);
  const ov = (s.exerciseOverrides && s.exerciseOverrides[ex.id]) || null;

  const resolved = {
    ...chosen,
    name: App.formatCue((ov && ov.name) || chosen.name),
    gearTag: App.formatCue(chosen.gearTag || ''),
    personalNote: (ov && ov.note) || '',
    swappedForWrist: !isBed && !!(isTight && firstFull && hasGear(firstFull) && firstFull.highWristImpact && chosen !== firstFull),
    swappedForGear: !isBed && !!(firstFull && !hasGear(firstFull) && chosen !== firstFull),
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
