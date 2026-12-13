"use client";

import { useEffect, useState } from "react";
import { messages, projects } from "./portfolio-content";
import {FallingLeaves} from "falling-leaves/react"
import { SnowOverlay } from 'react-snow-overlay';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/Nasr";
const navSections = ["home", "skills", "why", "projects"];

export default function Home() {
  const [preloaderStage, setPreloaderStage] = useState("visible");
  const [year, setYear] = useState(2026);
  const [locale, setLocale] = useState("en");
  const [activeSection, setActiveSection] = useState(navSections[0]);
  const isPersian = locale === "fa";
  const direction = isPersian ? "rtl" : "ltr";
  const layoutDirection = isPersian ? "ltr" : "rtl";
  const nextLocale = isPersian ? "en" : "fa";
  const otherLanguage = messages[nextLocale].nav;
  const { title, loading, nav, hero, skills, benefits, projects: projectText, contact, footer } = messages[locale];
  const projectNumber = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const percent = new Intl.NumberFormat(locale, { style: "percent" });

  useEffect(() => {
    try {
      if (window.localStorage.getItem("nasr-language") === "fa") setLocale("fa");
    } catch {
      // The language can still be changed for this visit.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
    document.title = title;
  }, [locale, direction, title]);

  useEffect(() => {
    const sections = navSections.map((id) => document.getElementById(id)).filter(Boolean);
    let frame = null;

    function updateActiveSection() {
      frame = null;
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const readingLine = window.innerHeight * .35;
      let current = navSections[0];

      for (const section of sections) {
        const scrollMargin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
        const cutoff = Math.max(readingLine, scrollPadding + scrollMargin + 2);
        if (section.getBoundingClientRect().top > cutoff) break;
        current = section.id;
      }

      setActiveSection(current);
    }

    function scheduleUpdate() {
      if (frame === null) frame = window.requestAnimationFrame(updateActiveSection);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [locale]);

  function changeLanguage() {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem("nasr-language", nextLocale);
    } catch {
      // The selected language remains active for this visit.
    }
  }

  useEffect(() => {
    setYear(new Date().getFullYear());

    let fadeTimer;
    let removeTimer;

    function hidePreloader() {
      // Keep the original 1.5-second delay and 0.5-second fade.
      fadeTimer = window.setTimeout(() => {
        setPreloaderStage("fading");
        removeTimer = window.setTimeout(() => setPreloaderStage("hidden"), 500);
      }, 1500);
    }

    if (document.readyState === "complete") {
      hidePreloader();
    } else {
      window.addEventListener("load", hidePreloader, { once: true });
    }

    return () => {
      window.removeEventListener("load", hidePreloader);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  // Presentation only: reveal each existing element once per page mount.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window)) return;

    const elements = Array.from(document.querySelectorAll([
      ".site-header > div",
      ".hero-portrait",
      ".hero-copy > *",
      ".availability-pill",
      ".floating-code-card",
      ".hero-section > div:last-child > div",
      ".sectiheading",
      ".skill-card",
      ".why-title-block",
      ".why-item",
      ".project-card",
      ".contact-section > .relative > *",
      ".site-footer > div > *",
    ].join(", ")));
    const waiting = new Set(elements);

    function finish(element) {
      element.classList.remove("portfolio-reveal", "portfolio-reveal--waiting", "portfolio-reveal--visible");
      element.style.removeProperty("--portfolio-delay");
      element.removeEventListener("animationend", onAnimationEnd);
    }

    function onAnimationEnd(event) {
      if (event.target === event.currentTarget && event.animationName.startsWith("portfolio-")) {
        finish(event.currentTarget);
      }
    }

    elements.forEach((element) => {
      // Delay only adjacent siblings, so lower sections never wait for the whole page.
      const siblings = elements.filter((item) => item.parentElement === element.parentElement);
      element.style.setProperty("--portfolio-delay", `${Math.min(siblings.indexOf(element), 4) * 85}ms`);
      element.classList.add("portfolio-reveal", "portfolio-reveal--waiting");
      element.addEventListener("animationend", onAnimationEnd);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || !waiting.has(entry.target)) return;
        waiting.delete(entry.target);
        entry.target.classList.remove("portfolio-reveal--waiting");
        entry.target.classList.add("portfolio-reveal--visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });

    // Keep entrances behind the original preloader until it has fully disappeared.
    if (preloaderStage === "hidden") {
      elements.forEach((element) => observer.observe(element));
    }

    function showAll() {
      observer.disconnect();
      waiting.clear();
      elements.forEach(finish);
    }

    function onMotionChange(event) {
      if (event.matches) showAll();
    }

    function onFocus(event) {
      // Keyboard navigation must never land on an invisible control.
      elements.forEach((element) => {
        if (element.contains(event.target)) {
          waiting.delete(element);
          observer.unobserve(element);
          finish(element);
        }
      });
    }

    motion.addEventListener("change", onMotionChange);
    document.addEventListener("focusin", onFocus);
    return () => {
      showAll();
      motion.removeEventListener("change", onMotionChange);
      document.removeEventListener("focusin", onFocus);
    };
  }, [preloaderStage]);

  function handleMobileNavigation(event) {
    const link = event.target.closest("a");
    if (link) link.closest(".mobile-menu")?.removeAttribute("open");
  }

  const sectionLinks = navSections.map((section) => (
    <a
      key={section}
      className="nav-link"
      href={`#${section}`}
      aria-current={activeSection === section ? "location" : undefined}
    >
      {nav[section]}
    </a>
  ));

  return (
    <>
    <FallingLeaves fullScreen shapes={["oak","maple"]}/>
    {/* <SnowOverlay /> */}

{preloaderStage !== "hidden" && (
<div
  id="preloader"
  className={`fixed inset-0 z-[9999] flex flex-col
         items-center justify-center gap-5
         bg-[#1A112A] transition-opacity
         duration-500${preloaderStage === "fading" ? " opacity-0 pointer-events-none" : ""}`}
>
  {/* Spinner */}
  <div className="w-14 h-14 rounded-full border-[3px]
              border-[#9747FF] border-t-[#FE7F05]
              animate-spin">
  </div>

  {/* Loading text */}
  {/* <h2 class="text-white text-xl font-semibold">
    Loading<span class="text-[#FE7F05]">.</span>
  </h2> */}

  <p className="text-xs tracking-[3px] text-gray-400">
    {loading}
  </p>
</div>
)}
  <div className="ambient-orb ambient-orb--purple" aria-hidden="true"></div>
  <div className="ambient-orb ambient-orb--orange" aria-hidden="true"></div>

  <header className="site-header sticky top-0 z-50 border-b border-white/5 bg-ink/80 backdrop-blur-xl">
    <div className="site-container relative flex h-[82px] items-center justify-between">
      <a href="#home" className="brand-lockup flex shrink-0 items-center gap-3" aria-label={nav.brand}>
        {/* <span class="brand-mark" aria-hidden="true"><span></span><i></i></span>
        <span class="font-brand text-[30px] leading-none tracking-wide text-white">Nasr</span>
         */}
        <img src="/Nasr/assets/logo.png" className="w-28 h-28" alt="logo Alireza Nasri site" />

      </a>

      <nav className="hidden items-center gap-6 md:flex lg:gap-10" aria-label={nav.main}>
        {sectionLinks}
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <button type="button" className="button language-toggle" lang={nextLocale} aria-label={otherLanguage.switchTo} onClick={changeLanguage}>
          {otherLanguage.language}
        </button>
        <a href={`${basePath}/assets/My-cv.pdf`} download className="header-cv button button--outline">
          {nav.getCv}
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.75v9.5m0 0 3.5-3.5M10 12.25l-3.5-3.5M3.5 13.75v2.5h13v-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </a>

        <details className="mobile-menu md:hidden">
          <summary className="menu-trigger" aria-label={nav.openMenu}>
            <span></span><span></span><span></span>
          </summary>
          <nav className="mobile-menu-panel" aria-label={nav.mobile} onClick={handleMobileNavigation}>
            {sectionLinks}
            <a href={`${basePath}/assets/My-cv.pdf`} download className="mobile-cv-link">{nav.getCv} <span aria-hidden="true">↗</span></a>
          </nav>
        </details>
      </div>
    </div>
  </header>

  <main>
    {/* HERO / ABOUT */}
    <section id="home" className="font-rubik hero-section relative isolate scroll-mt-24">
      <div className="hero-grid-pattern" aria-hidden="true"></div>
      <div dir={layoutDirection} className="site-container hero-layout">
        <div dir="rtl" className="hero-visual relative">
          <div className="portrait-halo" aria-hidden="true"></div>
          <div className="portrait-frame" aria-hidden="true"></div>

          <img src="/Nasr/assets/aliimg.png"  alt={hero.portrait} className="hero-portrait" />
          <div className="availability-pill"><span className="availability-dot"></span> {hero.availability}</div>
          <div className="floating-code-card floating-code-card--top" aria-hidden="true">
            <span className="code-card-dots"><i></i><i></i><i></i></span>
            <span className="code-card-line code-card-line--long"></span>
            <span className="code-card-line code-card-line--short"></span>
          </div>
          <div className="floating-code-card floating-code-card--bottom" aria-hidden="true">
            <span className="code-card-symbol">{"{ }"}</span>
            <span dir={direction}><b>{hero.cleanCode}</b><small>{hero.scale}</small></span>
          </div>

          {/* <div class="hero-stats grid grid-cols-3 gap-2 sm:gap-3">
            <div class="stat-card"><strong>5<span>+</span></strong><small>Years<br />Experience</small></div>
            <div class="stat-card"><strong>15<span>+</span></strong><small>Completed<br />Projects</small></div>
            <div class="stat-card"><strong>∞</strong><small>Curiosity<br />to learn</small></div>
          </div> */}
        </div>
       
       
        <div id="about" dir={direction} className="hero-copy relative z-10 scroll-mt-28">
          <p className="hero-greeting">{hero.greeting}</p>
          <h1 className={"font-bold tracking-[-.065em] " + (isPersian ? "text-orange" : "text-gradient")}>{hero.name}</h1>
          <h2 className="hero-role font-normal text-white">
            <span className="text-gradient">
                {hero.role}
            </span>{hero.statement}
          </h2>
          <p className="hero-description font-light text-white/65">
            {hero.description}
          </p>

          <div className="hero-actions flex flex-wrap items-center">
            <a href="mailto:ali.devvnasr@gmail.com" className="button button--primary">
              {contact.action}
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
            <a href={`${basePath}/assets/My-cv.pdf`} download className="button button--ghost">{nav.downloadCv} <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.75v9.5m0 0 3.5-3.5M10 12.25l-3.5-3.5M3.5 13.75v2.5h13v-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
          </div>

          {/* <div class="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-white/60">
            <a class="social-link" href="#contact" aria-label="GitHub profile"><span class="social-icon">GH</span><span>GitHub</span></a>
            <a class="social-link" href="#contact" aria-label="LinkedIn profile"><span class="social-icon">in</span><span>LinkedIn</span></a>
            <a class="social-link" href="#contact" aria-label="Email Alireza"><span class="social-icon">@</span><span>Email</span></a>
          </div> */}
        </div>

       
      </div>
      <div className="site-container hero-socials flex flex-wrap justify-center">

        <div>
          <a
          href="https://www.linkedin.com/in/alireza-nasr/"
          aria-label={hero.links[0]}
          target="_blank"
          className="rounded-full bg-[rgba(151,71,255,.09)] flex items-center justify-center border-2 border-[rgba(151,71,255,.15)]
                text-white hover:border-[rgba(151,71,255,.95)] button
                hover:from-[#FFE052] hover:to-[#FE7F05]
                hover:text-white transition-all duration-300"
          >
            <i className="fa-brands fa-linkedin text-2xl"></i>
          </a>
        
        </div>

        <div>
          <a
          href="https://instagram.com/Allirezanasri"
          aria-label={hero.links[1]}
          target="_blank"
          className="rounded-full bg-[rgba(151,71,255,.09)] flex items-center justify-center border-2 border-[rgba(151,71,255,.15)]
                text-white hover:border-[rgba(151,71,255,.95)] button
                hover:from-[#FFE052] hover:to-[#FE7F05]
                hover:text-white transition-all duration-300"
          >
            <i className="fa-brands fa-instagram text-2xl"></i>
          </a>
        
        </div>
      
        <div>
          <a
          href="https://wa.me/989035413026"
          aria-label={hero.links[2]}
          target="_blank"
          className="rounded-full bg-[rgba(151,71,255,.09)] flex items-center justify-center border-2 border-[rgba(151,71,255,.15)]
                text-white hover:border-[rgba(151,71,255,.95)] button
                hover:from-[#FFE052] hover:to-[#FE7F05]
                hover:text-white transition-all duration-300"
          >
            <i className="fa-brands fa-whatsapp text-2xl"></i>
          </a>
        
        </div>
      
        <div>
          <a
          href="https://github.com/AlirezaNasriNA"
          aria-label={hero.links[3]}
          target="_blank"
          className="rounded-full bg-[rgba(151,71,255,.09)] flex items-center justify-center border-2 border-[rgba(151,71,255,.15)]
                text-white hover:border-[rgba(151,71,255,.95)] button
                hover:from-[#FFE052] hover:to-[#FE7F05]
                hover:text-white transition-all duration-300"
          >
            <i className="fa-brands fa-github text-2xl"></i>
          </a>
        
        </div>
      
        <div>
          <a
          href="mailto:ali.devvnasr@gmail.com"
          aria-label={hero.links[4]}
          target="_blank"
          className="rounded-full bg-[rgba(151,71,255,.09)] flex items-center justify-center border-2 border-[rgba(151,71,255,.15)]
                text-white hover:border-[rgba(151,71,255,.95)] button
                hover:from-[#FFE052] hover:to-[#FE7F05]
                hover:text-white transition-all duration-300"
          >
            <i className="fa-solid fa-envelope text-2xl"></i>
          </a>
        
        </div>
                  
      </div>
    </section>

    {/* SKILLS */}
    <section id="skills" className="section-wrap scroll-mt-24">
      <div className="site-container section-heading text-center">
        <span className="section-kicker">{skills.kicker}</span>
        <h2>{skills.heading[0]} <span>{skills.heading[1]}</span></h2>
        <p>{skills.description}</p>
      </div>

      <div className="site-container section-content skill-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <article className="skill-card group">
          <div className="skill-card-top">
            <span className="skill-icon skill-icon--orange" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none"><path d="M18 14 8 24l10 10M30 14l10 10-10 10M27 9l-6 30" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span className="skill-level">{skills.level} <b>{percent.format(0.9)}</b></span>
          </div>
          <h3>{skills.items.backend.title}</h3>
          <p>{skills.items.backend.description}</p>
          <div className="skill-progress"><span style={{ width: "90%" }}></span></div>
          <div className="skill-tags" lang="en"><span>Python</span><span>Django</span><span>DRF</span><span>PostgreSQL</span></div>
        </article>

        <article className="skill-card group">
          <div className="skill-card-top">
            <span className="skill-icon skill-icon--purple" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none"><rect x="7" y="8" width="34" height="32" rx="5" stroke="currentColor" strokeWidth="2.5"/><path d="M7 17h34M15 12.5h.02M21 12.5h.02M17 27l5 5 9-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span className="skill-level">{skills.level} <b>{percent.format(0.8)}</b></span>
          </div>
          <h3>{skills.items.frontend.title}</h3>
          <p>{skills.items.frontend.description}</p>
          <div className="skill-progress skill-progress--purple"><span style={{ width: "80%" }}></span></div>
          <div className="skill-tags" lang="en"><span>React</span><span>Next.js</span><span>JavaScript</span><span>Tailwind CSS</span></div>
        </article>

        <article className="skill-card group">
          <div className="skill-card-top">
            <span className="skill-icon skill-icon--orange" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none"><path d="M24 6 39 14v20l-15 8L9 34V14l15-8Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/><path d="m9.5 14.5 14.5 8 14.5-8M24 23v18" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/></svg>
            </span>
            <span className="skill-level">{skills.level} <b>{percent.format(0.4)}</b></span>
          </div>
          <h3>{skills.items.devops.title}</h3>
          <p>{skills.items.devops.description}</p>
          <div className="skill-progress"><span style={{ width: "40%" }}></span></div>
          <div className="skill-tags" lang="en"><span>Docker</span><span>Linux</span><span>Nginx</span><span>Git</span></div>
        </article>
      </div>
    </section>

    {/* WHY WORK WITH ME */}
    <section id="why" className="section-wrap section-wrap--why scroll-mt-24">
      <div className="site-container why-layout grid grid-cols-1 lg:grid-cols-[.72fr_1.5fr] lg:items-center">
        <div className="why-title-block">
          {/* <span class="section-kicker">THE WAY I WORK</span> */}
          <div className="why-title flex items-center">
            <h2>{benefits.heading[0]}<br />{benefits.heading[1]} <span>{benefits.heading[2]}</span></h2>

            <img className="why-arrow" src="/Nasr/assets/arrow.png" alt="" loading="lazy" />
          </div>
          
        </div>
        <div className="why-list">
          <article className="why-item">
            {/* <span class="why-number">01</span> */} 
            <img className="why-number" src="/Nasr/assets/comin.png" alt="" />
            <div><h3>{benefits.items.communication.title}</h3><p>{benefits.items.communication.description}</p></div>
            {/* <span className="why-check" aria-hidden="true">↗</span> */}
          </article>
          <article className="why-item">
            <img className="why-number" src="/Nasr/assets/time.png" alt="" />
            <div><h3>{benefits.items.delivery.title}</h3><p>{benefits.items.delivery.description}</p></div>
            {/* <span className="why-check" aria-hidden="true">↗</span> */}
          </article>
          <article className="why-item">
            <img className="why-number" src="/Nasr/assets/code.png" alt="" />
            <div><h3>{benefits.items.code.title}</h3><p>{benefits.items.code.description}</p></div>
            {/* <span className="why-check" aria-hidden="true">↗</span> */}
          </article>
        </div>
      </div>
    </section>


{/* PROJECTS */}
<section id="projects" className="section-wrap scroll-mt-24">
  <div className="site-container section-heading text-center">
    <span className="section-kicker">{projectText.kicker}</span>
    <h2>{projectText.heading[0]} <span>{projectText.heading[1]}</span></h2>
    <p>{projectText.description}</p>
  </div>

  <div className="site-container section-content project-list flex flex-col">
    {projects.map(({ id, category, href, newTab, image }, position) => {
      const project = projectText.items[id];
      const inProgress = category === "progress";

      return (
        <a
          key={id}
          href={href}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          className="block"
        >
          <article className={inProgress ? "project-card project-card--progress" : "project-card"} dir={layoutDirection}>
            <div className="project-copy" dir={direction}>
              <div className="project-meta">
                <span className="project-index">{projectNumber.format(position + 1)}</span>
                <span className={inProgress ? "project-category project-category--progress" : "project-category"}>
                  {projectText.categories[category]}
                </span>
              </div>
              <h3>
                <bdi>{project.title}</bdi>
                {project.subtitle && <span className="project-subtitle"> ({project.subtitle})</span>}
              </h3>
              <p>{project.description}</p>
              <div className="project-tags">
                {project.tags.map((tag) => <span key={tag}><bdi>{tag}</bdi></span>)}
              </div>
            </div>
            <div className="project-image">
              <img src={`${basePath}/assets/${image}`} alt={project.alt} loading="lazy" />
            </div>
          </article>
        </a>
      );
    })}
  </div>
</section>

    {/* CONTACT */}
    <section id="contact" className="site-container contact-section scroll-mt-24">
      <div className="contact-glow" aria-hidden="true"></div>
      <div className="contact-inner relative mx-auto text-center">
        <span className="section-kicker">{contact.kicker}</span>
        <h2>{contact.heading[0]} <span>{contact.heading[1]}</span></h2>
        <p>{contact.description}</p>
        {/* Replace YOUR_EMAIL@example.com with your real email address. */}
        <a href="mailto:ali.devvnasr@gmail.com" className="button button--primary contact-action">{contact.action} <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  </main>

  <footer className="site-footer border-t border-white/10">
    <div className="site-container site-footer-inner grid items-center justify-items-center text-center text-sm text-white/45 md:grid-cols-2 lg:flex lg:justify-between">
       <a href="#home" className="brand-lockup flex shrink-0 items-center gap-3" aria-label={nav.brand}>
        <img src="/Nasr/assets/logo.png" className="footer-logo" alt="" />
        {/* <span class="font-brand text-[30px] leading-none tracking-wide text-white ">Nasr</span> */}
      </a>

      <p>{footer.line}</p>
      <p>© <span id="year">{year.toLocaleString(locale, { useGrouping: false })}</span> {footer.rights}</p>
      <a href="#home" className="button button--ghost footer-top-link shrink-0">
        {footer.backToTop}
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 19V5m-6 6 6-6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  </footer>
    </>
  );
}
