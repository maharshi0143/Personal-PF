import { useCallback, useEffect, useState } from "react";
import GooeyNav from "./ui/GooeyNav.jsx";
import MatrixButton from "./ui/MatrixButton.jsx";

const links = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#education", label: "Education" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ profile }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const go = useCallback((href) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (!el) return;
    setOpen(false);
    if (window.lenis) window.lenis.scrollTo(el, { offset: -80 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const threshold = Math.min(180, window.innerHeight * 0.25);
      let index = 0;
      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) index = i;
      });
      if (document.documentElement.getBoundingClientRect().bottom <= window.innerHeight + 2) {
        index = ids.length - 1;
      }
      setActive(index);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const onNavChange = (index, item) => {
    setActive(index);
    if (item?.href) go(item.href);
  };

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); go("#top"); }} aria-label="Go to top">
          <img className="brand-mark" src="/logo.webp" alt="Maharshi Denuvakonda logo" />
          <span className="brand-name">
            Maharshi <span>Denuvakonda</span>
          </span>
        </a>

        <button
          className={`menu-toggle ${open ? "open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>

        <div
          className={`nav-links-wrap ${open ? "open" : ""}`}
          onClickCapture={(e) => {
            const a = e.target.closest("a.gooey-nav__link");
            const href = a?.getAttribute("href");
            if (href?.startsWith("#")) { e.preventDefault(); go(href); }
          }}
        >
          <GooeyNav
            className="nav-gooey"
            items={links}
            activeIndex={active}
            onChange={onNavChange}
            size="sm"
            frame={false}
            color="#b8ff3c"
            activeTextColor="#0b0d0f"
            colors={["#b8ff3c", "#d6ff7a", "#8fd414"]}
            animationTime={420}
            particleCount={14}
            spread={46}
            gooeyness={0.55}
            wobble={0.45}
          />
          <MatrixButton
            as="a"
            variant="outline"
            className="nav-cta matrix-btn-sm"
            href={profile?.resume_url || "#contact"}
            onClick={(e) => {
              if (!profile?.resume_url) { e.preventDefault(); go("#contact"); }
              else setOpen(false);
            }}
            target={profile?.resume_url ? "_blank" : undefined}
            rel={profile?.resume_url ? "noreferrer" : undefined}
          >
            Download CV
          </MatrixButton>
        </div>
      </div>
    </header>
  );
}
