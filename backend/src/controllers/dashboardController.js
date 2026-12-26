export function getPatientDashboard(req, res) {
  const user = req.user.toJSON();

  return res.status(200).json({
    welcome: {
      fullName: user.fullName,
      accountStatus: user.accountStatus,
      role: user.role,
    },
    profileSummary: {
      fullName: user.fullName,
      email: user.email,
      ageGroup: user.patientProfile?.ageGroup || "",
      rehabFocus: user.patientProfile?.rehabFocus || "",
      memberSince: user.createdAt,
    },
    assignedExercises: [],
    recentSessions: [],
  });
}

export function getPhysioDashboard(req, res) {
  const user = req.user.toJSON();

  return res.status(200).json({
    welcome: {
      fullName: user.fullName,
      accountStatus: user.accountStatus,
      role: user.role,
      specialization: user.physioProfile?.specialization || "",
      clinicName: user.physioProfile?.clinicName || "",
    },
    patients: [],
    assignmentSection: {
      enabled: false,
      plannedPhase: "Phase 4",
      message:
        "Exercise assignment and prescription tools will be enabled in Phase 4 after patient onboarding and the exercise library are added in Phase 3.",
    },
  });
}
