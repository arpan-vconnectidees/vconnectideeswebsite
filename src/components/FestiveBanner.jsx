import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  BarChart3,
  Mail,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import {
  festiveConfig,
  getNewYear,
  isFestiveSeasonActive,
} from "../data/festive";
import { createFestiveEngine } from "../lib/festiveParticles";
import { cn } from "../lib/utils";
import santaSleighImage from "../assets/Images/santa.webp";

const SERVICE_ICONS = {
  mapping: Target,
  outreach: Mail,
  intel: BarChart3,
  revenue: Zap,
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const formatYear = (text, year) => text.replace(/\{year\}/g, year);

const readPreview = () => {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("festive");
  return value === "1" || value === "0" ? value : null;
};

const SceneBody = ({ scene, year }) => {
  const eyebrow = (
    <p className="festive-eyebrow">
      <i className="festive-eyebrow-dot" aria-hidden="true" />
      {scene.eyebrow}
      <i className="festive-eyebrow-dot" aria-hidden="true" />
    </p>
  );

  if (scene.id === "services") {
    return (
      <>
        {eyebrow}
        <h2 className="festive-title">
          {scene.titleLines[0]}
          <br />
          <em className="festive-title-accent">{scene.titleLines[1]}</em>
        </h2>
        <div className="festive-services">
          {scene.services.map((service) => {
            const Icon = SERVICE_ICONS[service.key] || Sparkles;
            return (
              <div className="festive-service" key={service.key}>
                <div className="festive-service-icon" aria-hidden="true">
                  <Icon size={17} strokeWidth={1.8} />
                </div>
                <p className="festive-service-title">{service.title}</p>
                <p className="festive-service-desc">{service.desc}</p>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <>
      {eyebrow}
      <h2 className="festive-title">
        {formatYear(scene.titleLines[0], year)}
        <br />
        <em className="festive-title-accent">
          {formatYear(scene.titleLines[1], year)}
        </em>
      </h2>
      <p className="festive-sub">{formatYear(scene.subtitle, year)}</p>
      {scene.stats && (
        <div className="festive-stats">
          {scene.stats.map((stat) => (
            <div className="festive-stat" key={stat.label}>
              <div className="festive-stat-value">{stat.value}</div>
              <div className="festive-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

const StaticContent = ({ year }) => (
  <div className="festive-static">
    {festiveConfig.scenes.map((scene) => (
      <div className="festive-static-block" key={scene.id}>
        <SceneBody scene={scene} year={year} />
      </div>
    ))}
  </div>
);

export const FestiveBanner = () => {
  const preview = useMemo(readPreview, []);
  const [inSeason] = useState(() => isFestiveSeasonActive());
  const show = preview === "1" || (preview !== "0" && inSeason);
  const year = useMemo(() => getNewYear(), []);

  const durations = festiveConfig.sceneDurations;
  const scenes = festiveConfig.scenes;
  const totalDuration = useMemo(
    () => durations.reduce((sum, value) => sum + value, 0),
    [durations]
  );

  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
  const [isVisible, setIsVisible] = useState(true);
  const [docVisible, setDocVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );
  const [sceneIndex, setSceneIndex] = useState(0);

  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const elapsedRef = useRef(0);
  const sceneRef = useRef(0);

  // React to OS-level reduced-motion changes.
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  // Pause when the banner is scrolled out of view.
  useEffect(() => {
    if (!show) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [show]);

  // Pause when the browser tab is hidden.
  useEffect(() => {
    const onVisibilityChange = () => setDocVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Create the particle engine while the animated banner is mounted.
  useEffect(() => {
    if (!show || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = createFestiveEngine(canvas);
    if (!engine) return;
    engineRef.current = engine;

    const host = canvas.parentElement;
    const measure = () => {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        engine.resize(rect.width, rect.height);
      }
    };
    measure();

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined" && host) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(host);
    }
    window.addEventListener("resize", measure);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
      engineRef.current = null;
    };
  }, [show, reducedMotion]);

  const triggerSceneFx = useCallback((index) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (index === 1) {
      engine.confettiBurst(140, 0.3);
    } else if (index === 3) {
      engine.fireworkBurst(0.26, 0.24);
      engine.fireworkBurst(0.74, 0.28);
      engine.confettiBurst(70, 0.3);
    }
  }, []);

  const shouldRun = show && !reducedMotion && isVisible && docVisible;

  // Single rAF loop: advances the scene timeline and steers the canvas.
  // The canvas is capped at ~30fps; React state only changes on scene swaps.
  useEffect(() => {
    if (!shouldRun) return;

    let rafId = 0;
    let lastTs = null;
    let lastRenderTs = 0;

    const tick = (ts) => {
      rafId = requestAnimationFrame(tick);

      if (lastTs == null) {
        lastTs = ts;
        lastRenderTs = ts;
      }

      let dt = ts - lastTs;
      lastTs = ts;
      if (dt > 100) dt = 100;

      if (dt > 0) {
        elapsedRef.current = (elapsedRef.current + dt) % totalDuration;
      }

      let acc = 0;
      let index = scenes.length - 1;
      for (let i = 0; i < durations.length; i++) {
        acc += durations[i];
        if (elapsedRef.current < acc) {
          index = i;
          break;
        }
      }
      if (index !== sceneRef.current) {
        sceneRef.current = index;
        setSceneIndex(index);
        triggerSceneFx(index);
      }

      if (ts - lastRenderTs >= 30) {
        const stepDt = Math.min((ts - lastRenderTs) / 1000, 0.1);
        lastRenderTs = ts;
        if (engineRef.current) engineRef.current.step(stepDt);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldRun, totalDuration, durations, scenes.length, triggerSceneFx]);

  const jumpToScene = (index) => {
    if (index === sceneRef.current) return;
    let start = 0;
    for (let i = 0; i < index; i++) start += durations[i];
    elapsedRef.current = start;
    sceneRef.current = index;
    setSceneIndex(index);
    triggerSceneFx(index);
  };

  if (!show) return null;

  const currentScene = scenes[Math.min(sceneIndex, scenes.length - 1)];

  return (
    <div
      ref={rootRef}
      className={cn(
        "festive-banner",
        (!isVisible || !docVisible) && "is-suspended"
      )}
      role="region"
      aria-label="vConnect IQ Christmas and New Year greeting"
    >
      <div className="festive-panel">
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            className="festive-canvas"
            aria-hidden="true"
          />
        )}
        <div className="festive-vignette" aria-hidden="true" />
        {currentScene.id === "greeting" && (
          <>
            <div className="festive-santa-bottom" aria-hidden="true">
              <img
                className="festive-santa-bottom-img"
                src={santaSleighImage}
                alt=""
              />
            </div>
            <div
              className="festive-santa-bottom festive-santa-bottom-left"
              aria-hidden="true"
            >
              <span className="festive-santa-flip">
                <img
                  className="festive-santa-bottom-img"
                  src={santaSleighImage}
                  alt=""
                />
              </span>
            </div>
          </>
        )}
        {!reducedMotion && (
          <div className="festive-lights" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, index) => (
              <i
                key={index}
                className="festive-light"
                style={{ animationDelay: `${(index % 5) * 0.35}s` }}
              />
            ))}
          </div>
        )}

        {reducedMotion ? (
          <StaticContent year={year} />
        ) : (
          <div className="festive-scenes" aria-live="off">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentScene.id}
                className="festive-scene"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SceneBody scene={currentScene} year={year} />
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <div className="festive-footer">
          {!reducedMotion && (
            <div className="festive-dots" role="group" aria-label="Greeting scenes">
              {scenes.map((scene, index) => (
                <button
                  key={scene.id}
                  type="button"
                  className={cn(
                    "festive-dot",
                    index === sceneIndex && "is-active"
                  )}
                  onClick={() => jumpToScene(index)}
                  aria-label={`Show scene ${index + 1} of ${scenes.length}: ${scene.name}`}
                  aria-current={index === sceneIndex ? "true" : undefined}
                />
              ))}
            </div>
          )}
          <Link to={festiveConfig.cta.href} className="festive-cta">
            {festiveConfig.cta.label}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FestiveBanner;
