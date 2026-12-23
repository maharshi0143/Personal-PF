import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import { api } from "../api/client.js";
import { useReveal } from "../hooks/useReveal.js";
import Loader from "../components/Loader.jsx";
import Nav from "../components/Nav.jsx";
import Hero from "../components/Hero.jsx";
import About from "../components/About.jsx";
import Experience from "../components/Experience.jsx";
import Projects from "../components/Projects.jsx";
import Skills from "../components/Skills.jsx";
import Education from "../components/Education.jsx";
import Certifications from "../components/Certifications.jsx";
import Contact from "../components/Contact.jsx";
import Footer from "../components/Footer.jsx";

const fallback = {
  profile: {
    name: "Maharshi Denuvakonda",
    headline: "I Engineer Intelligent Systems.",
    subtext: "I work across AI engineering, research collaboration, and software systems - building production-ready products and contributing to 3 Awardable U.S. Government AI solutions.",
    about: "I'm Maharshi Denuvakonda, an AI Engineer and Research Collaborator at Project Genesis AI Labs. I work where reasoning meets real-world engineering - building agentic systems powered by LLM workflows and memory-driven architectures.\n\nMy focus is simple: move AI beyond generation into systems that can decompose problems, plan actions, and deliver reliable outcomes. I've contributed to engineering 3 Awardable U.S. Government AI solutions across U.S. Army DEVX, DARPA ERIS, and DoD CDAO Tradewinds, and I help build Genesis 2.0 - next-generation reasoning infrastructure designed to be explainable, dependable, and deployable.",
    location: "Kalyandurgam, Anantapur (Dist), India",
    email: "maharshi.dv.kld@gmail.com",
    phone: "6303984967",
    resume_url: "",
    github_url: "https://github.com/maharshi0143",
    linkedin_url: "https://www.linkedin.com/in/denuvakondamaharshi-4a6195292",
    portfolio_url: "https://portfolio-sepia-iota-29.vercel.app",
  },
  experiences: [], projects: [], skills: [], education: [], certifications: [],
};

export default function Home() {
  const [data, setData] = useState(fallback);
  const [loaded, setLoaded] = useState(false);
  const [showLoader, setShowLoader] = useState(() => !sessionStorage.getItem("portfolio-loaded"));
  const handleLoaderDone = useCallback(() => {
    sessionStorage.setItem("portfolio-loaded", "1");
    setShowLoader(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    api("/api/content")
      .then((res) => { if (mounted) setData({ ...fallback, ...res }); })
      .catch((error) => {
        console.warn("Could not load portfolio content; showing local fallback.", error);
      })
      .finally(() => { if (mounted) setLoaded(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (showLoader) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
    document.body.style.overflow = "";
  }, [showLoader]);

  useEffect(() => {
    if (showLoader) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ smoothWheel: true, lerp: 0.09 });
    window.lenis = lenis;
    let rafId;
    const raf = (t) => { lenis.raf(t); rafId = requestAnimationFrame(raf); };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.lenis = null;
    };
  }, [showLoader]);

  useReveal(loaded, data);

  const p = data.profile || fallback.profile;
  return (
    <>
      {showLoader && <Loader onDone={handleLoaderDone} />}
      <Nav profile={p} />
      <main>
        <Hero profile={p} />
        <About profile={p} />
        <Experience items={data.experiences || []} />
        <Projects items={data.projects || []} />
        <Skills items={data.skills || []} />
        <Education items={data.education || []} />
        <Certifications items={data.certifications || []} />
        <Contact profile={p} />
      </main>
      <Footer profile={p} />
    </>
  );
}
