// Skills shown in the Skills section: groups, levels and the icon file in /public for each.
// Edit here to add a skill or change a level.

export type Level = "advanced" | "intermediate" | "beginner";
export type SkillItem = { name: string; level: Level; icon: string };
export type Group = { name: string; color: string; skills: SkillItem[] };

export const GROUPS: Group[] = [
  {
    name: "Languages",
    color: "#7c3aed",
    skills: [
      { name: "PHP", level: "advanced", icon: "php.png" },
      { name: "JavaScript", level: "intermediate", icon: "javascript.png" },
      { name: "TypeScript", level: "beginner", icon: "typescript.png" },
    ],
  },
  {
    name: "Frontend",
    color: "#2563eb",
    skills: [
      { name: "Vue.js", level: "advanced", icon: "vue.svg" },
      { name: "PrimeVue", level: "advanced", icon: "primevue.png" },
      { name: "Bootstrap", level: "advanced", icon: "bootstrap.png" },
      { name: "Tailwind CSS", level: "intermediate", icon: "tailwind.webp" },
      { name: "Vee-Validate", level: "intermediate", icon: "vee-validate.png" },
      { name: "Nuxt.js", level: "beginner", icon: "nuxt.svg" },
      { name: "Next.js", level: "beginner", icon: "next.svg" },
      { name: "TanStack Query", level: "beginner", icon: "tanstack.png" },
      { name: "Pinia", level: "beginner", icon: "pinia.svg" },
    ],
  },
  {
    name: "Backend",
    color: "#0d9488",
    skills: [
      { name: "Leaf PHP", level: "advanced", icon: "leaf.png" },
      { name: "Laravel", level: "intermediate", icon: "laravel.svg" },
      { name: "Express.js", level: "beginner", icon: "express.webp" },
      { name: "Hono", level: "beginner", icon: "hono.png" },
      { name: "Node.js", level: "beginner", icon: "nodejs.svg" },
      { name: "NestJS", level: "beginner", icon: "nest-js.svg" },
    ],
  },
  {
    name: "Mobile",
    color: "#d97706",
    skills: [{ name: "React Native (Expo)", level: "intermediate", icon: "react-native.png" }],
  },
  {
    name: "Database",
    color: "#e11d48",
    skills: [{ name: "MySQL", level: "intermediate", icon: "sql.png" }],
  },
  {
    name: "Other",
    color: "#64748b",
    skills: [
      { name: "Git", level: "intermediate", icon: "github.png" },
      { name: "JWT / Auth", level: "intermediate", icon: "jwt.png" },
      { name: "Docker", level: "beginner", icon: "docker.webp" },
    ],
  },
];

// Icon ring per level: thick solid, thin solid, dashed.
export const LEVEL_RING: Record<Level, string> = {
  advanced: "border-[3px] border-solid",
  intermediate: "border-[1.5px] border-solid",
  beginner: "border-[1.5px] border-dashed",
};
export const LEVEL_DOTS: Record<Level, number> = { advanced: 3, intermediate: 2, beginner: 1 };
