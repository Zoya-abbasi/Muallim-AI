import type { Subject } from "../types/domain";

export const GRADE_LEVELS = [
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

export interface SubjectConfig {
  id: Subject;
  name: string;
  shortName: string;
  description: string;
  topics: string[];
  colorHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  barClass: string;
  badgeBgClass: string;
}

export const SUBJECT_LIST: Subject[] = ["english", "mathematics", "computer-science"];

export const SUBJECT_CONFIG: Record<Subject, SubjectConfig> = {
  english: {
    id: "english",
    name: "English",
    shortName: "English",
    description: "Build strong reading comprehension, vocabulary, grammar, and essay writing skills.",
    topics: [
      "Reading Comprehension",
      "Grammar & Sentence Structure",
      "Essay Writing & Arguments",
      "Vocabulary & Context",
      "Literary Devices",
    ],
    colorHex: "#745CE0",
    bgClass: "bg-lavender-soft",
    textClass: "text-lavender-deep",
    borderClass: "border-lavender-border",
    barClass: "bg-lavender",
    badgeBgClass: "bg-lavender",
  },
  mathematics: {
    id: "mathematics",
    name: "Mathematics",
    shortName: "Maths",
    description: "Master problem-solving across algebra, geometry, probability, and calculus step by step.",
    topics: [
      "Linear Equations & Algebra",
      "Quadratic Functions",
      "Geometry & Triangles",
      "Trigonometry Basics",
      "Probability & Statistics",
      "Calculus Foundations",
    ],
    colorHex: "#3A6BF2",
    bgClass: "bg-sky-soft",
    textClass: "text-sky-brand",
    borderClass: "border-sky-border",
    barClass: "bg-sky-brand",
    badgeBgClass: "bg-sky-brand",
  },
  "computer-science": {
    id: "computer-science",
    name: "Computer Science",
    shortName: "CS",
    description: "Learn programming logic, algorithms, data structures, and how modern software works.",
    topics: [
      "Variables & Control Flow",
      "Functions & Recursion",
      "Arrays & Lists",
      "Searching & Sorting",
      "Big-O Complexity",
      "Web & Database Basics",
    ],
    colorHex: "#159A74",
    bgClass: "bg-mint-soft",
    textClass: "text-mint-deep",
    borderClass: "border-mint-border",
    barClass: "bg-mint",
    badgeBgClass: "bg-mint",
  },
};

/** Supabase check constraints require these exact names. */
export const toDbSubject = (subject: Subject) => SUBJECT_CONFIG[subject].name;

export const fromDbSubject = (value: unknown): Subject => {
  const v = String(value || "").toLowerCase().replace(/\s+/g, "-");
  return SUBJECT_LIST.includes(v as Subject) ? (v as Subject) : "mathematics";
};
