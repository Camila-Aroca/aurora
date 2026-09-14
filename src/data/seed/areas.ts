import type { Area } from "@/types/entities";
import { AREA_IDS } from "@/data/seed/ids";
import { nowISO } from "@/utils/id";

const ts = nowISO();

function area(partial: Omit<Area, "createdAt" | "updatedAt" | "status" | "isPrivate" | "relatedGoalIds" | "notes"> & { isPrivate?: boolean; notes?: string }): Area {
  return {
    status: "active",
    isPrivate: false,
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...partial,
  };
}

export const seedAreas: Area[] = [
  area({
    id: AREA_IDS.internship,
    name: "Internship",
    icon: "Briefcase",
    color: "plum-grey",
    description: "Performance at the internship — the anchor of Aug–Dec 2026.",
    orderIndex: 0,
  }),
  area({
    id: AREA_IDS.capstone,
    name: "Capstone",
    icon: "GraduationCap",
    color: "lavender",
    description: "Academic capstone project — idea locked before Aug 10.",
    orderIndex: 1,
  }),
  area({
    id: AREA_IDS.personalApp,
    name: "Personal Portfolio Project",
    icon: "LayoutDashboard",
    color: "dusty-rose",
    description: "Aurora itself, and the training/meal-planning anchor app — usable by October.",
    orderIndex: 2,
  }),
  area({
    id: AREA_IDS.creativeProject,
    name: "Personal Creative Project",
    icon: "Palette",
    color: "gold",
    description: "The July dataviz/retail-fashion side project, if time allows.",
    orderIndex: 3,
  }),
  area({
    id: AREA_IDS.awsSbg,
    name: "AWS Student Builder Group",
    icon: "Users",
    color: "sage",
    description: "Talks, speakers, content — front-loaded in July, light in fall.",
    orderIndex: 4,
  }),
  area({
    id: AREA_IDS.certifications,
    name: "Certifications & Study",
    icon: "BadgeCheck",
    color: "pale-lavender",
    description: "AWS AI Practitioner, PL-300, AWS Cloud Practitioner, Google cert.",
    orderIndex: 5,
  }),
  area({
    id: AREA_IDS.fitness,
    name: "Fitness",
    icon: "Dumbbell",
    color: "sage",
    description: "Structured gym routine with backup exercises when machines are busy.",
    orderIndex: 6,
  }),
  area({
    id: AREA_IDS.running,
    name: "Running",
    icon: "Footprints",
    color: "pale-sage",
    description: "Keep the running habit alive alongside the gym routine.",
    orderIndex: 7,
  }),
  area({
    id: AREA_IDS.mealPlanning,
    name: "Meal Planning",
    icon: "UtensilsCrossed",
    color: "gold",
    description: "Weekly meal prep, plus the ~2 month batch frozen in July.",
    orderIndex: 8,
  }),
  area({
    id: AREA_IDS.spirituality,
    name: "Spirituality & Mindset",
    icon: "Sparkles",
    color: "lavender",
    description: "Journaling, prayer, and the mental grounding behind everything else.",
    orderIndex: 9,
    isPrivate: true,
  }),
  area({
    id: AREA_IDS.career,
    name: "Work, Networking & Professional Development",
    icon: "Network",
    color: "plum-grey",
    description: "Target-role scan, LinkedIn, articles, the hybrid data/cloud/product profile.",
    orderIndex: 10,
  }),
  area({
    id: AREA_IDS.personalAdmin,
    name: "Personal Administration",
    icon: "ClipboardList",
    color: "pale-sage",
    description: "Tuition, bank card, errands — the July reset before the internship.",
    orderIndex: 11,
  }),
  area({
    id: AREA_IDS.homeOrg,
    name: "Home & Organization",
    icon: "Home",
    color: "soft-rose",
    description: "Room, makeup, skincare, wardrobe — the physical reset.",
    orderIndex: 12,
  }),
  area({
    id: AREA_IDS.content,
    name: "Content & Social Media",
    icon: "Megaphone",
    color: "dusty-rose",
    description: "Articles and posts — one solid piece a month, always reused from real work.",
    orderIndex: 13,
  }),
];
