export function calculateStudentRisk(student, examMode) {
  let score = 0;
  const clues = [];

  if (student.attendanceDrop) {
    score += 2;
    clues.push({ label: "Attendance Drop (3+ days)", pts: "+2" });
  }

  if (student.gradeDrop) {
    score += 2;
    clues.push({ label: "Grades / Homework Drop", pts: "+2" });
  }

  if (student.observations && student.observations.length > 0) {
    score += 3;
    clues.push({
      label: `Behavioral: ${student.observations[0]}${
        student.observations.length > 1 ? ` (+${student.observations.length - 1})` : ""
      }`,
      pts: "+3",
    });
  }

  const lowMoodCount = (student.moodLogs || []).filter(
    (m) => m === "stormy" || m === "rainy"
  ).length;

  if (lowMoodCount >= 2 || student.unseenHighStress) {
    score += 2;
    clues.push({
      label: student.unseenHighStress
        ? "High-Stress Unseen Box / Low Moods"
        : `${lowMoodCount} Stormy/Rainy Check-ins`,
      pts: "+2",
    });
  }

  if (examMode) {
    score += 1;
    clues.push({ label: "Exam / Transition Sensitivity", pts: "+1" });
  }

  let level = "green";
  let statusLabel = "Doing Okay";
  let actionPrompt = "Keep encouraging positive classroom routine.";

  if (score >= 6) {
    level = "red";
    statusLabel = "Priority Support";
    actionPrompt = "Alert school counsellor & discuss Tele-MANAS / Manodarpan support.";
  } else if (score >= 3) {
    level = "yellow";
    statusLabel = "Early Warning";
    actionPrompt = "Prompt for a gentle 2-minute private corridor check-in.";
  }

  return { score, level, statusLabel, actionPrompt, clues };
}
