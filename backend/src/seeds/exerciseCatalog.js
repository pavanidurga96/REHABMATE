export const INITIAL_EXERCISES = [
  {
    name: "Gentle Neck Rotation",
    slug: "gentle-neck-rotation",
    description:
      "Slow, controlled side-to-side head turning to support everyday cervical mobility and ease stiffness.",
    bodyRegion: "Neck",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "Chair",
    startingPosition:
      "Sit upright on a supportive chair with feet flat on the floor, shoulders relaxed, and chin level.",
    instructions: [
      "Keep your shoulders relaxed and facing forward throughout the movement.",
      "Slowly turn your head to look gently over your right shoulder within a comfortable range.",
      "Pause briefly at the end of the turn without forcing the movement.",
      "Return smoothly to the center, then turn slowly toward your left shoulder.",
    ],
    recommendedRepetitions: "6–8 rotations per side",
    recommendedDuration: "2 minutes",
    commonMistakes: [
      "Turning too quickly or jerking at the end of the range.",
      "Shrugging the shoulders or rotating the upper torso along with the head.",
      "Tilting the chin upward instead of keeping it level.",
    ],
    precautions: [
      "Stop immediately if you feel dizziness, tingling, numbness, or sharp pain.",
      "Move only within the gentle range advised by your physiotherapist.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; computer-vision tracking is not enabled for cervical rotation in the current prototype.",
    isActive: true,
  },
  {
    name: "Shoulder Rolls",
    slug: "shoulder-rolls",
    description:
      "Rhythmic circular shoulder motion to encourage upper-back relaxation and scapular awareness.",
    bodyRegion: "Shoulder",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition:
      "Sit or stand comfortably tall with arms resting loosely by your sides.",
    instructions: [
      "Lift both shoulders smoothly upward toward your ears without straining your neck.",
      "Draw your shoulders gently backward as if bringing the shoulder blades slightly closer.",
      "Lower your shoulders down into a relaxed position to complete one circle.",
      "Repeat in smooth, even circles, then reverse direction if advised.",
    ],
    recommendedRepetitions: "8–10 circles each direction",
    recommendedDuration: "2 minutes",
    commonMistakes: [
      "Rushing through the circle instead of using full controlled motion.",
      "Pushing the head forward while rolling the shoulders back.",
    ],
    precautions: [
      "Avoid forcing the shoulders if you experience pinching or sharp joint discomfort.",
      "Keep breathing steadily and avoid holding your breath.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; computer-vision tracking is not enabled for shoulder rolls in the current prototype.",
    isActive: true,
  },
  {
    name: "Shoulder Flexion Raise",
    slug: "shoulder-flexion-raise",
    description:
      "Controlled forward arm elevation to practice overhead shoulder range of motion and posture alignment.",
    bodyRegion: "Shoulder",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition:
      "Stand or sit upright facing forward with arms relaxed at your sides and thumbs pointing ahead.",
    instructions: [
      "Keep your trunk upright and elbows comfortably straight.",
      "Slowly raise one or both arms forward and upward as high as your comfortable range allows.",
      "Hold briefly at the top without arching your lower back.",
      "Lower your arms slowly back to your sides with control.",
    ],
    recommendedRepetitions: "8–10 repetitions",
    recommendedDuration: "2–3 minutes",
    commonMistakes: [
      "Arching the lower back to gain extra height.",
      "Shrugging the shoulder up toward the ear while lifting the arm.",
      "Dropping the arm rapidly on the return phase.",
    ],
    precautions: [
      "Do not push through shoulder pinching or pain.",
      "Use only the elevation height recommended by your physiotherapist.",
    ],
    monitoringSupported: true,
    monitoringNotes:
      "Planned for prototype camera monitoring (Phases 5–6) using front or side shoulder-elbow-hip landmarks.",
    isActive: true,
  },
  {
    name: "Elbow Flexion and Extension",
    slug: "elbow-flexion-and-extension",
    description:
      "Smooth bending and straightening of the elbow to support upper-limb joint mobility.",
    bodyRegion: "Elbow",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition:
      "Sit or stand upright with your upper arm resting comfortably close to your side and palm facing forward.",
    instructions: [
      "Keep your upper arm steady against your side.",
      "Slowly bend your elbow to bring your hand toward your shoulder.",
      "Pause briefly at the top of the bend.",
      "Slowly straighten your elbow all the way down within your comfortable limit.",
    ],
    recommendedRepetitions: "10–12 repetitions per arm",
    recommendedDuration: "2–3 minutes",
    commonMistakes: [
      "Swinging the upper arm forward or backward to help bend the elbow.",
      "Stopping short of full controlled extension when straightening.",
    ],
    precautions: [
      "Perform without added weights unless specifically prescribed by your physiotherapist.",
      "Stop if you notice sharp joint pain or swelling.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; computer-vision tracking is not enabled for isolated elbow flexion in the current prototype.",
    isActive: true,
  },
  {
    name: "Wrist Circles",
    slug: "wrist-circles",
    description:
      "Gentle multi-directional wrist rotation to support forearm and wrist joint mobility.",
    bodyRegion: "Wrist",
    category: "Flexibility",
    difficulty: "Beginner",
    equipment: "None",
    startingPosition:
      "Sit comfortably with your forearms supported on your lap or a table, hands relaxed.",
    instructions: [
      "Keep your forearm steady and let only your hand and wrist move.",
      "Slowly rotate your wrist in a smooth clockwise circle.",
      "Complete the set, then rotate gently in the opposite direction.",
    ],
    recommendedRepetitions: "8–10 circles each direction",
    recommendedDuration: "1–2 minutes",
    commonMistakes: [
      "Twisting the entire forearm or elbow instead of isolating the wrist.",
      "Clenching the fingers tightly while circling.",
    ],
    precautions: [
      "Move gently and avoid forcing stiff end-ranges.",
      "Discontinue if tingling or numbness occurs in the fingers.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; fine wrist landmarks are not tracked by the planned pose prototype.",
    isActive: true,
  },
  {
    name: "Gentle Seated Trunk Rotation",
    slug: "gentle-seated-trunk-rotation",
    description:
      "Controlled upper-spine rotation while seated to encourage thoracic mobility and upright posture.",
    bodyRegion: "Back",
    category: "Posture",
    difficulty: "Beginner",
    equipment: "Chair",
    startingPosition:
      "Sit tall near the front half of a sturdy chair with feet flat on the floor and hands resting across your chest or on your thighs.",
    instructions: [
      "Lengthen your spine gently upward before turning.",
      "Keeping your hips planted evenly on the chair, slowly rotate your upper chest to the right.",
      "Hold for one calm breath without twisting your lower back forcefully.",
      "Return smoothly to the center and repeat toward the left side.",
    ],
    recommendedRepetitions: "6–8 rotations per side",
    recommendedDuration: "2–3 minutes",
    commonMistakes: [
      "Letting one hip lift off the chair to turn farther.",
      "Slouching forward during the rotation.",
    ],
    precautions: [
      "Avoid forceful twisting, especially after back surgery or acute disc symptoms.",
      "Stop if pain radiates down either leg.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; computer-vision tracking is not enabled for seated trunk rotation in the current prototype.",
    isActive: true,
  },
  {
    name: "Seated Marching",
    slug: "seated-marching",
    description:
      "Alternating knee lifts from a chair to engage hip flexors safely with seated support.",
    bodyRegion: "Hip",
    category: "Strengthening",
    difficulty: "Beginner",
    equipment: "Chair",
    startingPosition:
      "Sit upright on a sturdy, non-rolling chair with feet flat on the floor and hands resting lightly on the seat edges if needed.",
    instructions: [
      "Engage your core lightly so your back stays upright without leaning back.",
      "Slowly lift your right knee a few inches off the floor.",
      "Lower your right foot gently back to the floor.",
      "Alternate smoothly with your left leg in a steady marching rhythm.",
    ],
    recommendedRepetitions: "8–12 lifts per leg",
    recommendedDuration: "2–3 minutes",
    commonMistakes: [
      "Leaning backward into the chair to raise the knee higher.",
      "Letting the foot drop heavily onto the floor.",
    ],
    precautions: [
      "Use a stable chair without wheels.",
      "Avoid lifting above hip height if you feel pinching in the front of the hip.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; computer-vision tracking is not enabled for seated marching in the current prototype.",
    isActive: true,
  },
  {
    name: "Seated Knee Extension",
    slug: "seated-knee-extension",
    description:
      "Controlled straightening of the knee while seated to support quadriceps activation and knee extension range.",
    bodyRegion: "Knee",
    category: "Strengthening",
    difficulty: "Beginner",
    equipment: "Chair",
    startingPosition:
      "Sit upright on a firm chair with your back supported, knees bent comfortably, and feet flat on the floor.",
    instructions: [
      "Keep your thighs resting steadily on the chair seat.",
      "Slowly straighten your right knee until the lower leg extends comfortably forward.",
      "Pause briefly at your top position without locking the joint forcefully.",
      "Lower your foot slowly back to the floor with control, then repeat.",
    ],
    recommendedRepetitions: "8–12 repetitions per leg",
    recommendedDuration: "3 minutes",
    commonMistakes: [
      "Swinging the leg upward using momentum instead of muscle control.",
      "Lifting the thigh off the chair seat or slouching backward.",
      "Dropping the foot down too quickly.",
    ],
    precautions: [
      "Stop if you experience sharp kneecap or joint-line pain.",
      "Only straighten to the angle comfortable and approved for your recovery stage.",
    ],
    monitoringSupported: true,
    monitoringNotes:
      "Planned for prototype camera monitoring (Phases 5–6) using side-profile hip, knee, and ankle landmarks.",
    isActive: true,
  },
  {
    name: "Ankle Pumps",
    slug: "ankle-pumps",
    description:
      "Gentle pointing and flexing of the feet to promote ankle range of motion and lower-leg circulation.",
    bodyRegion: "Ankle",
    category: "Mobility",
    difficulty: "Beginner",
    equipment: "Mat",
    startingPosition:
      "Sit upright or recline comfortably with your legs supported and heels resting freely.",
    instructions: [
      "Slowly pull your toes and feet upward toward your shins.",
      "Pause briefly to feel a gentle stretch in the back of the lower leg.",
      "Slowly point your toes downward away from your shins.",
      "Continue alternating smoothly at an unhurried pace.",
    ],
    recommendedRepetitions: "10–15 repetitions",
    recommendedDuration: "2 minutes",
    commonMistakes: [
      "Bending the knees instead of moving from the ankle joint.",
      "Moving too fast without reaching comfortable end positions.",
    ],
    precautions: [
      "Stop if you feel cramping or unusual calf pain or swelling.",
      "Move within a comfortable range after ankle sprains or surgery.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; ankle foot-tip angles are not reliably captured in standard full-body webcam setups.",
    isActive: true,
  },
  {
    name: "Standing Heel Raises",
    slug: "standing-heel-raises",
    description:
      "Supported calf raises to build ankle stability and lower-leg strength while holding a stable surface.",
    bodyRegion: "Ankle",
    category: "Balance",
    difficulty: "Intermediate",
    equipment: "Chair",
    startingPosition:
      "Stand behind a sturdy chair or counter with both hands resting lightly on top for balance and feet hip-width apart.",
    instructions: [
      "Keep your posture tall and knees softly straight without locking.",
      "Slowly rise up onto the balls of both feet, lifting your heels evenly.",
      "Pause briefly at the top while maintaining steady balance.",
      "Lower both heels slowly back to the floor.",
    ],
    recommendedRepetitions: "8–12 repetitions",
    recommendedDuration: "2–3 minutes",
    commonMistakes: [
      "Rolling ankles outward instead of pressing evenly through the balls of the feet.",
      "Pushing forward over the chair instead of lifting straight upward.",
    ],
    precautions: [
      "Always keep a sturdy support surface within easy reach.",
      "Stop if you feel unsteady, lightheaded, or Achilles tendon pain.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; subtle heel elevation from floor level is not enabled in the current prototype.",
    isActive: true,
  },
  {
    name: "Sit-to-Stand",
    slug: "sit-to-stand",
    description:
      "Functional transition from seated to standing to practice hip, knee, and postural coordination.",
    bodyRegion: "Full Body",
    category: "Strengthening",
    difficulty: "Intermediate",
    equipment: "Chair",
    startingPosition:
      "Sit near the front edge of a sturdy, stationary chair with feet flat on the floor hip-width apart.",
    instructions: [
      "Lean your upper body slightly forward so your nose is over your toes.",
      "Press evenly through both feet to stand up smoothly to an upright posture.",
      "Pause briefly at full standing balance.",
      "Hinge gently at the hips and bend your knees to sit back down slowly under control.",
    ],
    recommendedRepetitions: "6–10 repetitions",
    recommendedDuration: "3 minutes",
    commonMistakes: [
      "Collapsing knees inward while standing up or sitting down.",
      "Plopping rapidly back onto the chair instead of lowering slowly.",
      "Using a chair that slides or rolls.",
    ],
    precautions: [
      "Place the chair against a wall if needed so it cannot slide.",
      "Use armrests if recommended by your physiotherapist, and stop if dizzy.",
    ],
    monitoringSupported: true,
    monitoringNotes:
      "Planned for prototype camera monitoring (Phases 5–6) using hip, knee, and shoulder alignment.",
    isActive: true,
  },
  {
    name: "Calf Wall Stretch",
    slug: "calf-wall-stretch",
    description:
      "Static lower-leg stretch against a wall to gently lengthen tight calf muscles.",
    bodyRegion: "Ankle",
    category: "Stretching",
    difficulty: "Beginner",
    equipment: "Other",
    startingPosition:
      "Stand facing a solid wall with hands placed flat on the wall at chest height and one foot stepped back.",
    instructions: [
      "Keep your back heel pressed gently into the floor and both feet pointing straight ahead.",
      "Slowly bend your front knee toward the wall until you feel a mild stretch in the back calf.",
      "Hold the stretch steadily without bouncing while breathing calmly.",
      "Step back upright and switch sides.",
    ],
    recommendedRepetitions: "2–3 holds per side",
    recommendedDuration: "20–30 seconds per hold",
    commonMistakes: [
      "Letting the back heel lift off the floor.",
      "Turning the back foot outward instead of keeping toes pointed forward.",
      "Bouncing forward rather than holding steadily.",
    ],
    precautions: [
      "Stretch only to mild tension, never sharp pain.",
      "Keep hands firmly on the wall for stability.",
    ],
    monitoringSupported: false,
    monitoringNotes:
      "Reference exercise only; static wall stretches are not tracked by the planned CV prototype.",
    isActive: true,
  },
];
