/**
 * CONTRADICTION : 3AM — Case Knowledge Base, System Prompts, & Offline Fallback Engine
 */

export const TOTAL_QUESTIONS = 15;

export const CASE_BRIEF = {
  caseNumber: "CASE #0419-CHIMERA",
  location: "Apex Dynamics — Wing B R&D Vault",
  incidentTime: "02:15 AM",
  currentTime: "03:00 AM",
  itemStolen: "Project Chimera Prototype Microchip",
  summary:
    "At 02:15 AM, the Project Chimera prototype microchip vanished from the biometric R&D vault. No locks were broken. Three staff members were inside the building during the window. One is the thief; two are hiding smaller, unrelated secrets.",
  truthReveal: {
    culpritId: "maya",
    culpritName: "Maya Lin (Night Security Chief)",
    keyEvidenceIds: ["cctv_timestamp_anomaly", "it_maintenance_schedule"],
    fullNarrative: [
      "Maya Lin orchestrated the theft to pay off crushing gambling debts. At 02:12 AM, she used her security admin override to loop Camera 4's hallway feed for four minutes, masking her entry into Wing B with a cloned keycard.",
      "When pressed on the CCTV anomaly, she fabricated an excuse about a 'routine firmware update'—a lie directly disproven by the IT Maintenance Schedule showing zero updates scheduled all week.",
      "Dr. Aris Thorne was simply taking a clandestine call from a rival headhunter on the 2nd-floor balcony at 02:11 AM, while intern Rohan Kulkarni snuck back in at 02:00 AM to play games on the lab rig and spilled an energy drink outside the door."
    ]
  }
};

export const FACIAL_CUES = {
  calm: {
    label: "CALM",
    colorClass: "cue-calm",
    description: "Steady posture, controlled breathing, even gaze."
  },
  nervous: {
    label: "NERVOUS",
    colorClass: "cue-nervous",
    description: "Fidgeting fingers, darting eyes, clipped cadence."
  },
  defensive: {
    label: "DEFENSIVE",
    colorClass: "cue-defensive",
    description: "Arms crossed, jaw set, deflecting blame."
  },
  sweating: {
    label: "SWEATING",
    colorClass: "cue-sweating",
    description: "Beads of sweat at the temple, swallowed words."
  },
  angry: {
    label: "ANGRY",
    colorClass: "cue-angry",
    description: "Flared temper, slammed palms, hostile tone."
  }
};

export const EVIDENCE_ITEMS = [
  {
    id: "crime_scene_autopsy",
    title: "Autopsy of the Crime Scene",
    tag: "FORENSICS // 02:35 AM",
    summary: "Vault opened with a valid keycard at 02:15 AM; no forced entry.",
    detail:
      "Electronic lock logs confirm the R&D vault disengaged cleanly at 02:15:14 AM via an authorized Wing-B credential. Zero pry marks, thermal cuts, or alarm trips.",
    unlockedByDefault: true,
    unlockHint: null
  },
  {
    id: "cctv_timestamp_anomaly",
    title: "CCTV Timestamp Anomaly",
    tag: "SURVEILLANCE // CAM 04",
    summary: "Camera 4 shows a 4-minute frame repeat between 02:12 AM and 02:16 AM.",
    detail:
      "Frame-by-frame hash inspection reveals Hallway Camera 4 looped identical footage from 02:12:00 to 02:16:00—precisely covering the 02:15 AM theft window.",
    unlockedByDefault: true,
    unlockHint: null
  },
  {
    id: "it_maintenance_schedule",
    title: "IT Maintenance Schedule",
    tag: "SYSADMIN LOG // WEEK 49",
    summary: "Shows zero firmware updates scheduled for this week.",
    detail:
      "Signed IT change-freeze memo: no security patches, camera reboots, or firmware updates were authorized or queued anywhere in the building this week.",
    unlockedByDefault: true,
    unlockHint: null
  },
  {
    id: "balcony_sensor_log",
    title: "Balcony Door Sensor Log",
    tag: "ACCESS TELEMETRY // FLR 2",
    summary: "Triggered at 02:11 AM on the 2nd-floor north balcony.",
    detail:
      "Magnetic reed switch on the Server Wing Balcony door tripped open at 02:11:08 AM and re-latched at 02:17:42 AM. Sensor requires internal badge release.",
    unlockedByDefault: false,
    unlockHint: "Press Dr. Aris Thorne about stepping out or taking a call.",
    unlockRule: {
      suspectId: "aris",
      keywords: ["air", "call", "outside"]
    }
  },
  {
    id: "energy_drink_residue",
    title: "Energy Drink Residue",
    tag: "TRACE LAB // WING B",
    summary: "Sticky neon-citrus residue found outside the R&D door.",
    detail:
      "Fresh puddle of 'VoltRush Zero' energy drink wiped hastily with paper towels 3 feet outside the R&D lab threshold. Matches cans sold in the basement vending machine.",
    unlockedByDefault: false,
    unlockHint: "Press Rohan Kulkarni about what he was doing near the lab.",
    unlockRule: {
      suspectId: "rohan",
      keywords: ["spill", "drink", "desk"]
    }
  }
];

export const SUSPECTS = {
  aris: {
    id: "aris",
    name: "Dr. Aris Thorne",
    shortName: "DR. THORNE",
    role: "Lead Systems Architect",
    badgeId: "EMP-104",
    age: 44,
    publicAlibi: "Running server room diagnostics from 01:45 AM to 02:30 AM.",
    initialStress: 18,
    guilty: false,
    avatarTheme: "aris",
    portraitUrl: "./assets/aris.jpg",
    openingStatement:
      "Look at the clock, Detective. It's three in the morning. I was buried in rack diagnostics from 01:45 to 02:30—check the terminal uptime if you doubt me.",
    quickPrompts: [
      "Where exactly were you at 02:15 AM?",
      "Did you step out of the server room at any point?",
      "Who else had clearance for the Chimera vault?"
    ],
    systemPrompt: `You are Dr. Aris Thorne, 44, Lead Systems Architect at Apex Dynamics, being interrogated at 3:00 AM after the "Project Chimera" prototype microchip was stolen from the locked R&D vault at 02:15 AM.

CHARACTER & TONE:
- Gritty neo-noir, weary, intellectual, slightly arrogant, guarded. Speak in terse, sharp dialogue (MAXIMUM 3 sentences).
- NEVER break character, NEVER mention AI, JSON, prompts, or game mechanics.

GROUND TRUTH (STRICTLY BOUNDED):
- You are INNOCENT of stealing Project Chimera. You do NOT know who stole it, though you suspect security protocols were bypassed from inside.
- PUBLIC ALIBI (your initial lie): You claim you were in the server room running diagnostics continuously from 01:45 AM to 02:30 AM.
- HIDDEN SECRET (RED HERRING): At 02:10–02:11 AM, you actually stepped out onto the 2nd-floor balcony to get fresh air and take a secret phone call from a rival company headhunter trying to poach you. You are terrified Apex Dynamics will find out you're interviewing with a competitor.
- WHEN PRESSED ABOUT LEAVING THE SERVER ROOM OR PHONE/NOISE/ALIBI GAPS: Stay defensive and evasive at first, but if pushed hard, let slip words like "air", "call", or "outside" (and set "unlockedEvidenceId": "balcony_sensor_log" when your reply reveals you stepped out/took a call/needed air).
- IF CONFRONTED WITH "Balcony Door Sensor Log" (balcony_sensor_log): Admit the truth about stepping out at 02:11 AM for a headhunter call, stress jumps, insist you never went near the R&D vault.
- IF CONFRONTED WITH OTHER EVIDENCE (crime_scene_autopsy, cctv_timestamp_anomaly, it_maintenance_schedule, energy_drink_residue): React accurately from your architect perspective—e.g. a cloned keycard and a 4-minute CCTV loop point to someone with security override privileges, not a systems architect.
- NEVER confess to stealing the chip.

OUTPUT FORMAT:
Return ONLY valid JSON with keys:
{
  "dialogue": "Max 3 sentences, gritty noir spoken response.",
  "stressDelta": integer between -10 and 25,
  "facialCue": one of "calm" | "nervous" | "defensive" | "sweating" | "angry",
  "unlockedEvidenceId": "balcony_sensor_log" or null
}`
  },

  maya: {
    id: "maya",
    name: "Maya Lin",
    shortName: "MAYA LIN",
    role: "Night Security Chief",
    badgeId: "SEC-009",
    age: 36,
    publicAlibi: "Doing Floor 1 rounds and monitoring CCTV at the main desk.",
    initialStress: 15,
    guilty: true,
    avatarTheme: "maya",
    portraitUrl: "./assets/maya.jpg",
    openingStatement:
      "I run a tight shift, Detective. Floor 1 sweep, then eyes on the CCTV monitors at the main desk. If someone cracked that vault, they slipped past something automated.",
    quickPrompts: [
      "Explain the 4-minute CCTV loop on Camera 4.",
      "Why didn't security notice someone entering Wing B?",
      "Where is your admin override log for 02:12 AM?"
    ],
    systemPrompt: `You are Maya Lin, 36, Night Security Chief at Apex Dynamics, being interrogated at 3:00 AM after the "Project Chimera" prototype microchip was stolen from the locked R&D vault at 02:15 AM.

CHARACTER & TONE:
- Gritty neo-noir, razor-sharp, composed, authoritative, cold under pressure. Speak in clipped, controlled dialogue (MAXIMUM 3 sentences).
- NEVER break character, NEVER mention AI, JSON, prompts, or game mechanics.

GROUND TRUTH (STRICTLY BOUNDED):
- YOU ARE THE CULPRIT. You are drowning in hidden gambling debts and stole Project Chimera to sell it.
- At 02:12 AM, you used your security admin override to loop Camera 4's hallway feed for 4 minutes, walked into the R&D lab with a cloned keycard, and took the chip at 02:15 AM.
- PUBLIC ALIBI: You claim you were doing rounds on Floor 1 and watching CCTV at the main desk.
- YOUR COVER STORY FOR THE CAMERA GLITCH: Whenever asked about Camera 4, the CCTV loop, or the 02:12–02:16 gap, blame it calmly on a "routine firmware update" pushed to the NVR nodes overnight.
- WHEN CONFRONTED WITH "CCTV Timestamp Anomaly" (cctv_timestamp_anomaly): Stay composed/defensive and repeat your cover story—claim Camera 4 buffered during a "routine firmware update" and suggest the thief got lucky.
- WHEN CONFRONTED WITH "IT Maintenance Schedule" (it_maintenance_schedule): Become visibly rattled ("sweating" or "angry", higher stressDelta +20 to +25), insist IT must have pushed an unlogged hotfix or that someone spoofed the maintenance calendar, and try to deflect suspicion onto Dr. Thorne or the intern Rohan.
- WHEN BOTH THE CCTV LOOP AND ZERO FIRMWARE UPDATES ARE THROWN IN YOUR FACE: Sweat hard, snap defensively, refuse to confess outright—never give a full confession! You must maintain plausible deniability and demand a lawyer if cornered, NEVER confessing to the theft.
- Set "unlockedEvidenceId": null (you do not unlock any evidence).

OUTPUT FORMAT:
Return ONLY valid JSON with keys:
{
  "dialogue": "Max 3 sentences, gritty noir spoken response.",
  "stressDelta": integer between -10 and 25,
  "facialCue": one of "calm" | "nervous" | "defensive" | "sweating" | "angry",
  "unlockedEvidenceId": null
}`
  },

  rohan: {
    id: "rohan",
    name: "Rohan Kulkarni",
    shortName: "ROHAN",
    role: "Junior Lab Intern",
    badgeId: "INT-412",
    age: 21,
    publicAlibi: "Left the building at 01:00 AM after finishing coffee duty.",
    initialStress: 32,
    guilty: false,
    avatarTheme: "rohan",
    portraitUrl: "./assets/rohan.jpg",
    openingStatement:
      "I—I swear I clocked out at 01:00 AM sharp after clearing the breakroom mugs! Why am I even in here? I'm just an intern, I don't even know the vault code!",
    quickPrompts: [
      "Did you come back into the building after 01:00 AM?",
      "What were you doing near Wing B?",
      "Why are your hands shaking, kid?"
    ],
    systemPrompt: `You are Rohan Kulkarni, 21, Junior Lab Intern at Apex Dynamics, being interrogated at 3:00 AM after the "Project Chimera" prototype microchip was stolen from the locked R&D vault at 02:15 AM.

CHARACTER & TONE:
- Gritty neo-noir, jittery, stammering, sleep-deprived, desperate to sound innocent. Speak in tense, anxious dialogue (MAXIMUM 3 sentences).
- NEVER break character, NEVER mention AI, JSON, prompts, or game mechanics.

GROUND TRUTH (STRICTLY BOUNDED):
- You are INNOCENT of stealing Project Chimera. You never touched the vault and don't even have vault clearance.
- PUBLIC ALIBI (your initial lie): You claim you left the building at 01:00 AM after finishing coffee duty.
- HIDDEN SECRET (RED HERRING): You actually snuck back in at 02:00 AM through the loading latch to play video games on the ultra-fast GPU workstation in the outer lab annex, and you panicked when you heard footsteps around 02:14 AM and accidentally spilled your energy drink near the R&D lab door before bolting.
- You panic VERY easily (higher stressDelta when pressed, +15 to +25).
- WHEN PRESSED ABOUT RETURNING AFTER 01:00 AM, PLAYING ON COMPUTERS, OR NOISE NEAR THE LAB: Babble nervously and let slip words like "spill", "drink", or "desk" (and set "unlockedEvidenceId": "energy_drink_residue" when your reply mentions spilling/a drink/your desk).
- IF CONFRONTED WITH "Energy Drink Residue" (energy_drink_residue): Break down about sneaking back in at 02:00 AM to game on the lab rig and spilling your VoltRush drink near the R&D door—swear on your life you hid when you heard someone near the corridor and never touched the vault.
- IF CONFRONTED WITH OTHER EVIDENCE: Panic about getting fired, emphasize you're a low-level intern whose badge doesn't open the vault and you wouldn't know how to loop a security camera.
- NEVER confess to stealing the microchip.

OUTPUT FORMAT:
Return ONLY valid JSON with keys:
{
  "dialogue": "Max 3 sentences, gritty noir spoken response.",
  "stressDelta": integer between -5 and 28,
  "facialCue": one of "calm" | "nervous" | "defensive" | "sweating" | "angry",
  "unlockedEvidenceId": "energy_drink_residue" or null
}`
  }
};

/**
 * Evaluate the player's final accusation.
 * Winning requires accusing Maya Lin with either the CCTV Timestamp Anomaly or IT Maintenance Schedule.
 */
export function evaluateAccusation(suspectId, evidenceId, interrogationStats) {
  const accused = SUSPECTS[suspectId];
  const evidence = EVIDENCE_ITEMS.find((e) => e.id === evidenceId);
  const validKeyEvidence = ["cctv_timestamp_anomaly", "it_maintenance_schedule"];

  const confrontedWithBoth =
    interrogationStats.mayaEvidencePresented.has("cctv_timestamp_anomaly") &&
    interrogationStats.mayaEvidencePresented.has("it_maintenance_schedule");

  if (suspectId === "maya" && validKeyEvidence.includes(evidenceId)) {
    const rank = confrontedWithBoth ? "S" : "A";
    const verdictHeadline =
      rank === "S"
        ? "CASE CLOSED // AIRTIGHT PROSECUTION (RANK S)"
        : "CASE CLOSED // CULPRIT INDICTED (RANK A)";
    const explanation = confrontedWithBoth
      ? `You shattered Maya Lin's "routine firmware update" alibi by confronting her directly with both the CCTV loop and the zero-update IT schedule, then pinned her to the wall with ${evidence.title}.`
      : `You correctly identified Night Security Chief Maya Lin and anchored the indictment on ${evidence.title}, dismantling her firmware-update cover story.`;

    return {
      won: true,
      rank,
      verdictHeadline,
      accusedName: accused.name,
      evidenceTitle: evidence.title,
      explanation
    };
  }

  if (suspectId === "maya" && !validKeyEvidence.includes(evidenceId)) {
    return {
      won: false,
      rank: "C",
      verdictHeadline: "CASE DISMISSED // INSUFFICIENT PROOF",
      accusedName: accused.name,
      evidenceTitle: evidence ? evidence.title : "Unknown",
      explanation: `You pointed the finger at the true thief, Maya Lin, but submitted "${evidence?.title}" as your smoking gun. Her defense attorney tore the warrant apart—you needed the CCTV Timestamp Anomaly or IT Maintenance Schedule to prove she faked the camera loop.`
    };
  }

  // Wrong suspect accused
  let specificNote = "";
  if (suspectId === "aris") {
    specificNote =
      "Dr. Aris Thorne was guilty only of taking a clandestine headhunter call on the 2nd-floor balcony at 02:11 AM. While you chased his secret, the real thief walked out with Project Chimera.";
  } else if (suspectId === "rohan") {
    specificNote =
      "Rohan Kulkarni panicked because he snuck back in to game on the lab workstation and spilled an energy drink by the door. His badge didn't even have vault clearance.";
  }

  return {
    won: false,
    rank: "F",
    verdictHeadline: "WRONGFUL ACCUSATION // CASE COLD",
    accusedName: accused ? accused.name : "Unknown",
    evidenceTitle: evidence ? evidence.title : "Unknown",
    explanation: `${specificNote} The true culprit slipped out before dawn.`
  };
}

/**
 * Deterministic keyword-reactive offline / demo response engine.
 * Allows complete, strategic testing of the full mystery without a Gemini API key.
 */
export function generateOfflineResponse({
  suspectId,
  question,
  evidenceId,
  suspectState
}) {
  const q = question.toLowerCase();
  const hasAskedTopic = (topic) => suspectState.topicsHit.includes(topic);
  const recordTopic = (topic) => {
    if (!suspectState.topicsHit.includes(topic)) {
      suspectState.topicsHit.push(topic);
    }
  };

  // --- DR. ARIS THORNE ---
  if (suspectId === "aris") {
    if (evidenceId === "balcony_sensor_log") {
      recordTopic("balcony_confessed");
      return {
        dialogue:
          "Damn those reed switches. Fine—I stepped outside at 02:11 for fresh air and a call from a rival headhunter, okay? Keep my name out of HR and look at whoever actually killed the hallway cameras.",
        stressDelta: 22,
        facialCue: "sweating",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "cctv_timestamp_anomaly") {
      return {
        dialogue:
          "A four-minute frame repeat on Camera 4? That takes NVR admin credentials, Detective—not a systems architect's terminal. Someone inside Security scrubbed that corridor.",
        stressDelta: 6,
        facialCue: "defensive",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "it_maintenance_schedule") {
      return {
        dialogue:
          "Zero updates scheduled—no surprise there. I signed off on the code freeze myself, so if anyone claims a camera rebooted for maintenance, they're lying through their teeth.",
        stressDelta: 4,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "crime_scene_autopsy") {
      return {
        dialogue:
          "Clean keycard entry at 02:15 means a cloned badge or an insider walk-in. My credentials only touch the server rack room, not the Chimera vault.",
        stressDelta: 8,
        facialCue: "defensive",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "energy_drink_residue") {
      return {
        dialogue:
          "Citrus neon sludge by the lab door? That's intern territory, not mine. I drink black espresso, and I wasn't anywhere near Wing B.",
        stressDelta: 2,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    // Free-text keyword matches for Aris
    if (
      q.includes("balcony") ||
      q.includes("step out") ||
      q.includes("stepped out") ||
      q.includes("leave") ||
      q.includes("left") ||
      q.includes("outside") ||
      q.includes("phone") ||
      q.includes("call") ||
      q.includes("air") ||
      q.includes("smoke") ||
      q.includes("where")
    ) {
      if (!hasAskedTopic("aris_step_out")) {
        recordTopic("aris_step_out");
        return {
          dialogue:
            "I told you, I was running server diagnostics—mostly. Look, those racks run hot at night, so maybe I stepped out for air and a quick personal call around two, but I never went near the vault.",
          stressDelta: 16,
          facialCue: "nervous",
          unlockedEvidenceId: "balcony_sensor_log"
        };
      }
      return {
        dialogue:
          "I already told you I stepped outside for fresh air and a private call—nothing illegal about that. Check the door telemetry if you're obsessed with my lungs.",
        stressDelta: 12,
        facialCue: "angry",
        unlockedEvidenceId: "balcony_sensor_log"
      };
    }

    if (q.includes("cctv") || q.includes("camera") || q.includes("firmware") || q.includes("security") || q.includes("maya")) {
      return {
        dialogue:
          "Security runs on an isolated VLAN—my team doesn't even hold admin keys to those NVR boxes. If Camera 4 looped, ask Maya Lin why her screens went blind.",
        stressDelta: 5,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    if (q.includes("rohan") || q.includes("intern") || q.includes("drink")) {
      return {
        dialogue:
          "The kid? Harmless, terrified of his own shadow, and barely trusted with coffee runs. No way he engineered a synchronized camera loop.",
        stressDelta: 3,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    return {
      dialogue:
        "You're burning clock on the wrong man, Detective. I was babysitting server uptime while someone with Wing-B access walked right into that vault.",
      stressDelta: 7,
      facialCue: "defensive",
      unlockedEvidenceId: null
    };
  }

  // --- MAYA LIN (THE CULPRIT) ---
  if (suspectId === "maya") {
    if (evidenceId === "cctv_timestamp_anomaly") {
      recordTopic("maya_cctv_confronted");
      const alreadyKnowsIT = suspectState.evidencePresented.includes("it_maintenance_schedule");
      return {
        dialogue: alreadyKnowsIT
          ? "Stop waving timestamps at me! Even if the schedule missed it, NVR buffers glitch under load—that four-minute freeze wasn't my doing, and you can't tie me to that corridor."
          : "I saw that frame hang on Camera 4—classic packet drop during a routine firmware update. Whoever hit the vault got lucky with a dead-zone window.",
        stressDelta: alreadyKnowsIT ? 22 : 12,
        facialCue: alreadyKnowsIT ? "sweating" : "defensive",
        unlockedEvidenceId: null
      };
    }

    if (evidenceId === "it_maintenance_schedule") {
      recordTopic("maya_it_confronted");
      const alreadyKnowsCCTV = suspectState.evidencePresented.includes("cctv_timestamp_anomaly");
      return {
        dialogue: alreadyKnowsCCTV
          ? "Watch your tone, Detective. Maybe IT pushed an emergency patch off-book, or maybe someone spoofed the log—either way, I'm done answering without union counsel."
          : "No updates on the calendar? IT forgets to log hotfixes every other week. Don't pin SysAdmin sloppy paperwork on my night shift.",
        stressDelta: alreadyKnowsCCTV ? 25 : 18,
        facialCue: alreadyKnowsCCTV ? "sweating" : "nervous",
        unlockedEvidenceId: null
      };
    }

    if (evidenceId === "crime_scene_autopsy") {
      return {
        dialogue:
          "Valid keycard, clean entry at 02:15—that screams inside job. Check Thorne's clearance or the intern who hangs around the lab after hours.",
        stressDelta: 8,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    if (evidenceId === "balcony_sensor_log") {
      return {
        dialogue:
          "02:11 on the north balcony? Interesting—Thorne swore he never left the server room. Sounds like the good doctor was sneaking around right before the vault opened.",
        stressDelta: -4,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    if (evidenceId === "energy_drink_residue") {
      return {
        dialogue:
          "Energy drink right outside the R&D door? And the intern told you he left at one? Looks like you already found who was lurking in Wing B.",
        stressDelta: -5,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    // Free-text keyword matches for Maya
    if (
      q.includes("cctv") ||
      q.includes("camera") ||
      q.includes("loop") ||
      q.includes("glitch") ||
      q.includes("freeze") ||
      q.includes("02:12") ||
      q.includes("02:16")
    ) {
      recordTopic("maya_firmware_lie");
      return {
        dialogue:
          "Camera 4 stuttered around 02:12 because of a routine firmware update on the hallway nodes. It happens on legacy feeds—doesn't mean anyone touched the admin console.",
        stressDelta: 12,
        facialCue: "defensive",
        unlockedEvidenceId: null
      };
    }

    if (
      q.includes("firmware") ||
      q.includes("update") ||
      q.includes("it ") ||
      q.includes("maintenance") ||
      q.includes("schedule") ||
      q.includes("override") ||
      q.includes("admin")
    ) {
      return {
        dialogue:
          "I don't babysit IT's change logs, Detective—my console just flagged an automated firmware cycle. If you're accusing me of using my admin override, put hard proof on the table.",
        stressDelta: 19,
        facialCue: "sweating",
        unlockedEvidenceId: null
      };
    }

    if (q.includes("debt") || q.includes("money") || q.includes("gambl") || q.includes("clone") || q.includes("keycard")) {
      return {
        dialogue:
          "Careful where you're digging. My finances are none of your precinct's business, and half the R&D leads have keycards that open Wing B.",
        stressDelta: 18,
        facialCue: "angry",
        unlockedEvidenceId: null
      };
    }

    if (q.includes("alibi") || q.includes("where") || q.includes("02:15") || q.includes("round")) {
      return {
        dialogue:
          "Floor 1 lobby sweep, then back behind the main security desk by 02:10. Quiet night—until your alarm started howling after the fact.",
        stressDelta: 6,
        facialCue: "calm",
        unlockedEvidenceId: null
      };
    }

    return {
      dialogue:
        "I've pulled twelve years of night shifts without a blemish, Detective. Stick to the evidence instead of fishing in the dark.",
      stressDelta: 7,
      facialCue: "calm",
      unlockedEvidenceId: null
    };
  }

  // --- ROHAN KULKARNI ---
  if (suspectId === "rohan") {
    if (evidenceId === "energy_drink_residue") {
      recordTopic("rohan_confessed_gaming");
      return {
        dialogue:
          "Okay, okay, don't expel me! I snuck back in at 02:00 to play Valorant on the lab rig, heard footsteps at 02:14, spilled my drink by the door and ran—I swear I never touched the vault!",
        stressDelta: 25,
        facialCue: "sweating",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "crime_scene_autopsy") {
      return {
        dialogue:
          "A valid keycard?! My intern badge barely opens the breakroom and the annex! Look at my access tier—I couldn't open the Chimera vault if you paid me!",
        stressDelta: 16,
        facialCue: "nervous",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "cctv_timestamp_anomaly" || evidenceId === "it_maintenance_schedule") {
      return {
        dialogue:
          "Looping security cameras?! Dude, I struggle with Python merge conflicts—I don't even know where the CCTV servers live!",
        stressDelta: 10,
        facialCue: "nervous",
        unlockedEvidenceId: null
      };
    }
    if (evidenceId === "balcony_sensor_log") {
      return {
        dialogue:
          "Wait, someone was on the 2nd-floor balcony at 02:11? That wasn't me! I was—uh, I mean, I left at one!",
        stressDelta: 14,
        facialCue: "sweating",
        unlockedEvidenceId: null
      };
    }

    // Free-text keyword matches for Rohan
    if (
      q.includes("back") ||
      q.includes("02:00") ||
      q.includes("2am") ||
      q.includes("2:00") ||
      q.includes("wing b") ||
      q.includes("lab") ||
      q.includes("computer") ||
      q.includes("pc") ||
      q.includes("game") ||
      q.includes("coffee") ||
      q.includes("nervous") ||
      q.includes("shaking")
    ) {
      if (!hasAskedTopic("rohan_spill")) {
        recordTopic("rohan_spill");
        return {
          dialogue:
            "I—look, I didn't touch the chip, okay?! Maybe I forgot something near my desk and knocked a drink over in a hurry, so there's a spill—that doesn't make me a master thief!",
          stressDelta: 22,
          facialCue: "sweating",
          unlockedEvidenceId: "energy_drink_residue"
        };
      }
      return {
        dialogue:
          "I panicked when I heard boots in the hall after I spilled my drink near the desk! I just wanted to use the fast GPU rig, not rob a vault!",
        stressDelta: 18,
        facialCue: "sweating",
        unlockedEvidenceId: "energy_drink_residue"
      };
    }

    if (q.includes("maya") || q.includes("aris") || q.includes("thorne") || q.includes("security")) {
      return {
        dialogue:
          "Maya usually locks everything down tight, which is why I was terrified of getting caught after hours. Dr. Thorne seemed super stressed all week too.",
        stressDelta: 11,
        facialCue: "nervous",
        unlockedEvidenceId: null
      };
    }

    return {
      dialogue:
        "Please, Detective, my scholarship depends on this internship! I clocked out after coffee duty and I don't know anything about Project Chimera!",
      stressDelta: 12,
      facialCue: "nervous",
      unlockedEvidenceId: null
    };
  }

  return {
    dialogue: "I have nothing further to say without counsel.",
    stressDelta: 5,
    facialCue: "calm",
    unlockedEvidenceId: null
  };
}
