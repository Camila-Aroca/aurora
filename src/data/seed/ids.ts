// Deterministic slug IDs for seed data only. Anything created through the UI
// afterward uses crypto.randomUUID() via createId() — these fixed strings
// exist purely so seed files can cross-reference each other by name.

export const AREA_IDS = {
  internship: "area-internship",
  capstone: "area-capstone",
  personalApp: "area-personal-portfolio-project",
  creativeProject: "area-personal-creative-project",
  awsSbg: "area-aws-sbg",
  certifications: "area-certifications-study",
  fitness: "area-fitness",
  running: "area-running",
  mealPlanning: "area-meal-planning",
  spirituality: "area-spirituality-mindset",
  career: "area-work-networking-career",
  personalAdmin: "area-personal-administration",
  homeOrg: "area-home-organization",
  content: "area-content-social-media",
} as const;

export const GOAL_IDS = {
  internshipPerformance: "goal-internship-performance",
  capstone: "goal-capstone",
  awsAiPractitioner: "goal-aws-ai-practitioner",
  plc300: "goal-pl-300",
  awsCloudPractitioner: "goal-aws-cloud-practitioner",
  googleCert: "goal-google-cert",
  personalApp: "goal-personal-app",
  portfolio: "goal-portfolio",
  awsSbg: "goal-aws-sbg",
  articles: "goal-articles",
  professionalProfile: "goal-professional-profile",
  fitness: "goal-fitness-running",
  mealPlanning: "goal-meal-planning",
  spirituality: "goal-spirituality-mindset",
  personalOrg: "goal-personal-org",
} as const;

export const MONTHLY_OBJECTIVE_IDS = {
  augustInternshipStart: "mo-2026-08-internship-start",
  augustAiPractitioner: "mo-2026-08-ai-practitioner",
  augustSbgEvent: "mo-2026-08-sbg-event",
  septemberCadence: "mo-2026-09-cadence",
  octoberConsolidate: "mo-2026-10-consolidate",
  novemberPortfolio: "mo-2026-11-portfolio",
  decemberRetro: "mo-2026-12-retro",
} as const;

export const PROJECT_IDS = {
  awsAiPractitionerCert: "project-aws-ai-practitioner-cert",
  capstone: "project-capstone",
  personalApp: "project-personal-app",
} as const;

export const STUDY_PLAN_IDS = {
  awsAiPractitioner: "study-plan-aws-ai-practitioner",
} as const;
