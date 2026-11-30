import { use } from "react";
import { setRequestLocale } from "next-intl/server";
import About from "./components/About";
import Experiences from "./components/Experiences";
import Hero from "./components/Hero";
import Skill from "./components/Skill";
import Project from "./components/Project";
import Contact from "./components/Contact";
import MotionFx from "./components/MotionFx";
import { getExperience } from "@/lib/experience";

// Rebuilt daily so the years / months of experience stay current on the static page.
export const revalidate = 86400;

export default function Home({ params }: PageProps<"/[locale]">) {
  setRequestLocale(use(params).locale);
  const { years, months, year } = getExperience();

  return (
    <div className="relative">
      <Hero years={years} />
      <About years={years} />
      <Experiences years={years} months={months} />
      <Skill />
      <Project />
      <Contact year={year} />
      <MotionFx />
    </div>
  );
}
