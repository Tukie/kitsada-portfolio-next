import About from "./components/About";
import Experiences from "./components/Experiences";
import Hero from "./components/Hero";
import Skill from "./components/Skill";
import Project from "./components/Project";
import Contact from "./components/Contact";
import MotionFx from "./components/MotionFx";

export default function Home() {
  return (
    <div className="relative">
      <Hero />
      <About />
      <Experiences />
      <Skill />
      <Project />
      <Contact />
      <MotionFx />
    </div>
  );
}
