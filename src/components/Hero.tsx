"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import {
  AERO_SHOES,
  AeroShoe,
  BOX_AR,
  getShoeAr,
  higgsProxy,
} from "@/data/heroShoes";
import { Product } from "@/types/store";
import { useCart } from "@/context/CartContext";

interface HeroProps {
  featuredProduct?: Product;
}

const START_INDEX = 5; // #06 Ember (Aero Drift)

function FitImg({
  shoe,
  width,
  style,
}: {
  shoe: AeroShoe;
  width: number;
  style?: React.CSSProperties;
}) {
  const [x0, y0, x1, y1] = shoe.bbox;
  const bw = x1 - x0;
  const bh = y1 - y0;
  return (
    <div className="fit" style={style}>
      <img
        src={higgsProxy(shoe.resultUrl, width)}
        alt={`${shoe.model} — ${shoe.colourway}`}
        draggable={false}
        style={{
          width: `${(100 / bw).toFixed(4)}%`,
          height: `${(100 / bh).toFixed(4)}%`,
          left: `${((-x0 / bw) * 100).toFixed(4)}%`,
          top: `${((-y0 / bh) * 100).toFixed(4)}%`,
        }}
      />
    </div>
  );
}

function getContainedBoxStyle(shoe: AeroShoe): React.CSSProperties {
  const ar = getShoeAr(shoe);
  if (ar >= BOX_AR) {
    const h = (BOX_AR / ar) * 100;
    return {
      position: "absolute",
      width: "100%",
      height: `${h.toFixed(4)}%`,
      left: 0,
      top: `${(100 - h).toFixed(4)}%`,
    };
  }
  const w = (ar / BOX_AR) * 100;
  return {
    position: "absolute",
    height: "100%",
    width: `${w.toFixed(4)}%`,
    top: 0,
    left: `${((100 - w) / 2).toFixed(4)}%`,
  };
}

export default function Hero({ featuredProduct: _unused }: HeroProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [cur, setCur] = useState(START_INDEX);
  const [bagCount, setBagCount] = useState(0);
  const [subtotal, setSubtotal] = useState(4200);
  const [freeShip, setFreeShip] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [displayShoe, setDisplayShoe] = useState<AeroShoe>(
    AERO_SHOES[START_INDEX]
  );
  const [giantWords, setGiantWords] = useState<string[]>(
    AERO_SHOES[START_INDEX].model.split(" ")
  );

  const stageRef = useRef<HTMLElement>(null);
  const giantRef = useRef<HTMLDivElement>(null);
  const shoeWrapRef = useRef<HTMLDivElement>(null);
  const shoeFloatRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const shoeLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement>(null);
  const bKeyRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const numMaskRef = useRef<HTMLSpanElement>(null);
  const modelMaskRef = useRef<HTMLSpanElement>(null);
  const cwMaskRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  const curRef = useRef(START_INDEX);
  const busyRef = useRef(false);
  const queuedRef = useRef<number | null>(null);
  const swapTokenRef = useRef(0);
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoplayStoppedRef = useRef(false);
  const introDoneRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const refEmRef = useRef<number | null>(null);
  const subtotalRef = useRef(4200);
  const subtotalAnimRef = useRef<number | null>(null);

  // Wheel gesture state
  const wheelHistRef = useRef<number[]>([]);
  const wheelLastTimeRef = useRef(0);
  const wheelLastDirRef = useRef(0);
  const wheelArmedRef = useRef(true);
  const wheelLastStepTimeRef = useRef(0);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelPendingDirRef = useRef<number | null>(null);

  // Parallax state
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const curMouseRef = useRef({ x: 0, y: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const applyTheme = useCallback((shoe: AeroShoe, instant = false) => {
    const root = document.documentElement;
    if (instant) root.classList.add("notr");
    const t = shoe.theme;
    const keys = [
      "bgA",
      "bgB",
      "bgDeep",
      "glow",
      "ink",
      "sub",
      "esp",
      "gold",
      "burnt",
      "tip",
      "pale",
      "sh",
      "disc",
      "keyInk",
      "hexS",
    ] as const;
    keys.forEach((k) => {
      root.style.setProperty(`--${k}`, t[k]);
    });
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", t.bgA);
    if (instant) {
      void root.offsetWidth;
      root.classList.remove("notr");
    }
  }, []);

  const updateGiantScale = useCallback((modelName: string) => {
    const stage = stageRef.current;
    if (!stage) return;

    const measureEm = (txt: string) => {
      const span = document.createElement("span");
      span.style.cssText =
        'position:fixed;visibility:hidden;pointer-events:none;font-family:"SG",system-ui,sans-serif;font-weight:900;letter-spacing:-0.05em;white-space:nowrap;font-size:100px;display:inline-flex;';
      const parts = txt.split(" ");
      parts.forEach((w, idx) => {
        if (idx > 0) {
          const sp = document.createElement("span");
          sp.style.width = "1.1em";
          sp.style.display = "inline-block";
          span.appendChild(sp);
        }
        const wordEl = document.createElement("span");
        wordEl.textContent = w;
        span.appendChild(wordEl);
      });
      document.body.appendChild(span);
      const em = span.getBoundingClientRect().width / 100;
      span.remove();
      return em;
    };

    if (refEmRef.current === null) {
      refEmRef.current = measureEm("Aero Drift");
    }
    const curEm = measureEm(modelName);
    const gk = Math.min(1, refEmRef.current / Math.max(curEm, 1));
    stage.style.setProperty("--gk", gk.toFixed(4));
  }, []);

  const positionRailAndPill = useCallback((idx: number, animatePill = true) => {
    const rail = railRef.current;
    const track = trackRef.current;
    const thumb = thumbRefs.current[idx];
    const pill = pillRef.current;
    if (!rail || !track || !thumb || !pill) return;

    const cs = getComputedStyle(rail);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const view = rail.clientWidth - padX;
    const trackWidth = track.scrollWidth;
    const thumbCenter = thumb.offsetLeft + thumb.offsetWidth / 2;
    const maxScroll = Math.max(0, trackWidth - view);
    const offset = Math.max(0, Math.min(thumbCenter - view / 2, maxScroll));
    track.style.transform = `translateX(${-offset}px)`;

    const targetX = thumbCenter - pill.offsetWidth / 2;
    if (animatePill && !reducedMotionRef.current) {
      pill.animate(
        [
          { transform: pill.style.transform || `translateX(${targetX}px)` },
          { transform: `translateX(${targetX}px)` },
        ],
        {
          duration: 750,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "forwards",
        }
      );
    }
    pill.style.transform = `translateX(${targetX}px)`;
  }, []);

  const stopAutoplay = useCallback(() => {
    autoplayStoppedRef.current = true;
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const go = useCallback(
    (nextIdx: number, fromAutoplay = false) => {
      if (nextIdx < 0 || nextIdx >= AERO_SHOES.length) return;
      if (nextIdx === curRef.current) return;
      if (!fromAutoplay) stopAutoplay();

      if (busyRef.current) {
        queuedRef.current = nextIdx;
        return;
      }

      const prevIdx = curRef.current;
      const dir = nextIdx > prevIdx ? 1 : -1;
      const nextShoe = AERO_SHOES[nextIdx];
      const token = ++swapTokenRef.current;

      curRef.current = nextIdx;
      setCur(nextIdx);
      document.title = `${nextShoe.model} — Sneakers | ZUBIYA`;

      if (reducedMotionRef.current) {
        applyTheme(nextShoe, true);
        setDisplayShoe(nextShoe);
        setGiantWords(nextShoe.model.split(" "));
        updateGiantScale(nextShoe.model);
        shoeLayerRefs.current.forEach((el, idx) => {
          if (el) el.style.opacity = idx === nextIdx ? "1" : "0";
        });
        positionRailAndPill(nextIdx, false);
        return;
      }

      busyRef.current = true;
      applyTheme(nextShoe, false);
      positionRailAndPill(nextIdx, true);

      // 1) Old shoe out (380ms), New shoe in (820ms delayed 380ms)
      const oldLayer = shoeLayerRefs.current[prevIdx];
      const newLayer = shoeLayerRefs.current[nextIdx];

      if (oldLayer) {
        oldLayer.animate(
          [
            { opacity: 1, transform: "translateX(0) rotate(0deg)" },
            {
              opacity: 0,
              transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`,
            },
          ],
          {
            duration: 380,
            easing: "cubic-bezier(.45,0,.55,1)",
            fill: "forwards",
          }
        );
      }

      if (newLayer) {
        newLayer.animate(
          [
            {
              opacity: 0,
              transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`,
            },
            { opacity: 1, transform: "translateX(0) rotate(0deg)" },
          ],
          {
            duration: 820,
            delay: 380,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "forwards",
          }
        );
      }

      // 2) Shadow dip
      if (shadowRef.current) {
        shadowRef.current.animate(
          [{ opacity: 1 }, { opacity: 0.35, offset: 0.35 }, { opacity: 1 }],
          { duration: 1100, easing: "ease-in-out" }
        );
      }

      // 3) Side panel text slide out -> replace -> slide in
      const textMasks = [
        numMaskRef.current,
        modelMaskRef.current,
        cwMaskRef.current,
      ];
      textMasks.forEach((el) => {
        el?.animate(
          [
            { transform: "translateY(0)", opacity: 1 },
            { transform: "translateY(-100%)", opacity: 0 },
          ],
          { duration: 260, easing: "ease-in", fill: "forwards" }
        );
      });
      setTimeout(() => {
        if (swapTokenRef.current !== token) return;
        setDisplayShoe(nextShoe);
        requestAnimationFrame(() => {
          textMasks.forEach((el) => {
            el?.animate(
              [
                { transform: "translateY(100%)", opacity: 0 },
                { transform: "translateY(0)", opacity: 1 },
              ],
              {
                duration: 420,
                easing: "cubic-bezier(.22,1,.36,1)",
                fill: "forwards",
              }
            );
          });
        });
      }, 260);

      // 4) Giant name per-letter sink -> rebuild -> rise
      const oldChars = giantRef.current?.querySelectorAll(".ch") ?? [];
      oldChars.forEach((ch, k) => {
        (ch as HTMLElement).animate(
          [
            { transform: getComputedStyle(ch).transform },
            { transform: "translateY(105%)" },
          ],
          {
            duration: 320,
            delay: k * 16,
            easing: "cubic-bezier(.5,0,.75,0)",
            fill: "forwards",
          }
        );
      });

      const sinkWait = oldChars.length * 16 + 320;
      setTimeout(() => {
        if (swapTokenRef.current !== token) return;
        updateGiantScale(nextShoe.model);
        setGiantWords(nextShoe.model.split(" "));
        requestAnimationFrame(() => {
          if (swapTokenRef.current !== token) return;
          const newChars = giantRef.current?.querySelectorAll(".ch") ?? [];
          newChars.forEach((ch, k) => {
            (ch as HTMLElement).animate(
              [
                { transform: "translateY(105%)" },
                { transform: "translateY(0)" },
              ],
              {
                duration: 820,
                delay: k * 34,
                easing: "cubic-bezier(.16,1,.3,1)",
                fill: "forwards",
              }
            );
          });
        });
      }, sinkWait);

      setTimeout(() => {
        busyRef.current = false;
        if (queuedRef.current !== null && queuedRef.current !== curRef.current) {
          const q = queuedRef.current;
          queuedRef.current = null;
          go(q);
        } else {
          queuedRef.current = null;
        }
      }, 1200);
    },
    [applyTheme, positionRailAndPill, stopAutoplay, updateGiantScale]
  );

  // Add to bag + Bézier flyer animation + CartContext sync
  const handleAddToBag = useCallback(() => {
    stopAutoplay();
    const activeShoe = AERO_SHOES[curRef.current];

    // Sync into global Zubiya CartContext
    addToCart(
      {
        id: `zub-shoe-${activeShoe.num}`,
        name: `${activeShoe.model} (${activeShoe.colourway})`,
        category: "SHOES",
        price: activeShoe.price,
        sku: `ZB-${activeShoe.num}`,
        description:
          "Handcrafted full-grain leather footwear from Ambur, Tamil Nadu with leather unit sole.",
        dimensions: "UK 6 – 12 / Hand-Lasted",
        material: "Full-Grain Hide / Leather Unit Sole / Waxed Linen",
        swatches: [
          {
            name: activeShoe.colourway,
            hex: activeShoe.theme.bgA,
            img: higgsProxy(activeShoe.resultUrl, 800),
          },
        ],
      },
      0
    );

    const shoeWrap = shoeWrapRef.current;
    const bKey = bKeyRef.current;
    if (!shoeWrap || !bKey || reducedMotionRef.current) {
      setBagCount((c) => c + 1);
      setSubtotal(4999);
      setFreeShip(true);
      if (fillRef.current) fillRef.current.style.width = "100%";
      return;
    }

    const startRect = shoeWrap.getBoundingClientRect();
    const endRect = bKey.getBoundingClientRect();
    const startX = startRect.left;
    const startY = startRect.top;
    const endX = endRect.left + endRect.width / 2 - startRect.width / 2;
    const endY = endRect.top + endRect.height / 2 - startRect.height / 2;
    const dx = endX - startX;
    const ctrlX = startX + dx * 0.5 + dx * 0.1;
    const ctrlY = Math.min(startY, endY) - 160;

    const flyer = document.createElement("div");
    flyer.style.cssText = `position:fixed;left:${startX}px;top:${startY}px;width:${startRect.width}px;height:${startRect.height}px;z-index:60;pointer-events:none;`;

    const boxStyle = getContainedBoxStyle(activeShoe);
    const fitDiv = document.createElement("div");
    fitDiv.style.cssText = `position:absolute;overflow:hidden;width:${boxStyle.width};height:${boxStyle.height};left:${boxStyle.left};top:${boxStyle.top};`;
    const [x0, y0, x1, y1] = activeShoe.bbox;
    const bw = x1 - x0;
    const bh = y1 - y0;
    const img = document.createElement("img");
    img.src = higgsProxy(activeShoe.resultUrl, 1600);
    img.style.cssText = `position:absolute;max-width:none;width:${(100 / bw).toFixed(4)}%;height:${(100 / bh).toFixed(4)}%;left:${((-x0 / bw) * 100).toFixed(4)}%;top:${((-y0 / bh) * 100).toFixed(4)}%;`;
    fitDiv.appendChild(img);
    flyer.appendChild(fitDiv);
    document.body.appendChild(flyer);

    const frames: Keyframe[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const mt = 1 - t;
      const px = mt * mt * startX + 2 * mt * t * ctrlX + t * t * endX;
      const py = mt * mt * startY + 2 * mt * t * ctrlY + t * t * endY;
      frames.push({
        transform: `translate(${px - startX}px, ${py - startY}px) scale(${1 - 0.9 * t}) rotate(${-18 * t}deg)`,
        opacity: t > 0.92 ? 0 : 1,
        offset: t,
      });
    }

    const anim = flyer.animate(frames, {
      duration: 950,
      easing: "cubic-bezier(.45,0,.35,1)",
      fill: "forwards",
    });

    anim.onfinish = () => {
      flyer.remove();
      setBagCount((c) => c + 1);
      badgeRef.current?.animate(
        [
          { transform: "scale(0)" },
          { transform: "scale(1.35)", offset: 0.55 },
          { transform: "scale(1)" },
        ],
        { duration: 480, easing: "ease-out", fill: "forwards" }
      );
      bKeyRef.current?.animate(
        [
          { transform: "scale(1,1)" },
          { transform: "scale(1.28,0.8)", offset: 0.3 },
          { transform: "scale(0.9,1.1)", offset: 0.65 },
          { transform: "scale(1,1)" },
        ],
        { duration: 520, easing: "ease-out" }
      );

      // Count up subtotal ₹4,200 -> ₹4,999 over 900ms
      const fromVal = subtotalRef.current;
      const toVal = Math.min(4999, fromVal + activeShoe.price);
      subtotalRef.current = toVal;
      if (fillRef.current) {
        fillRef.current.style.transition =
          "width 1s cubic-bezier(.22,1,.36,1)";
        fillRef.current.style.width = "100%";
      }
      setFreeShip(true);
      if (subtotalAnimRef.current) cancelAnimationFrame(subtotalAnimRef.current);
      const t0 = performance.now();
      const stepCount = (now: number) => {
        const p = Math.min(1, (now - t0) / 900);
        const eased = 1 - Math.pow(1 - p, 3);
        setSubtotal(Math.round(fromVal + (toVal - fromVal) * eased));
        if (p < 1) subtotalAnimRef.current = requestAnimationFrame(stepCount);
      };
      subtotalAnimRef.current = requestAnimationFrame(stepCount);
    };
  }, [addToCart, stopAutoplay]);

  const handleToggleWishlist = useCallback(() => {
    stopAutoplay();
    const s = AERO_SHOES[curRef.current];
    if (wishlisted) {
      // handled via toggleWishlist
    }
    toggleWishlist({
      id: `zub-shoe-${s.num}`,
      name: `${s.model} (${s.colourway})`,
      category: "SHOES",
      price: s.price,
      sku: `ZB-${s.num}`,
      description: "Handcrafted Ambur leather footwear",
      dimensions: "UK 6 – 12",
      material: "Full-Grain Hide / Leather Unit Sole",
      swatches: [
        {
          name: s.colourway,
          hex: s.theme.bgA,
          img: higgsProxy(s.resultUrl, 800),
        },
      ],
    });
  }, [stopAutoplay, toggleWishlist]);

  // Initial setup, load intro WAAPI timeline, and resize listener
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;

    const startShoe = AERO_SHOES[START_INDEX];
    applyTheme(startShoe, true);
    updateGiantScale(startShoe.model);
    shoeLayerRefs.current.forEach((el, idx) => {
      if (el) el.style.opacity = idx === START_INDEX ? "1" : "0";
    });
    positionRailAndPill(START_INDEX, false);

    const onResize = () => {
      updateGiantScale(AERO_SHOES[curRef.current].model);
      positionRailAndPill(curRef.current, false);
    };
    window.addEventListener("resize", onResize);

    const stage = stageRef.current;
    const runIntro = () => {
      if (introDoneRef.current) return;
      introDoneRef.current = true;
      setIntroDone(true);
      if (!stage) return;
      stage.classList.remove("pre");

      if (reducedMotionRef.current) return;

      // Giant letters
      stage.querySelectorAll(".giant .ch").forEach((ch, k) => {
        (ch as HTMLElement).animate(
          [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
          {
            duration: 1000,
            delay: 120 + k * 45,
            easing: "cubic-bezier(.16,1,.3,1)",
            fill: "backwards",
          }
        );
      });

      // Shoe drop
      shoeWrapRef.current?.animate(
        [
          { opacity: 0, transform: "translate(-50%,-50%) translateY(-14%) scale(.94) rotate(-4deg)" },
          { opacity: 1, offset: 0.35 },
          { transform: "translate(-50%,-50%) translateY(1.2%) scale(1.005) rotate(.4deg)", offset: 0.72 },
          { opacity: 1, transform: "translate(-50%,-50%)" },
        ],
        {
          duration: 1500,
          delay: 380,
          easing: "cubic-bezier(.33,1,.68,1)",
          fill: "backwards",
        }
      );

      // Shadow
      shadowRef.current?.animate(
        [
          { opacity: 0, transform: "translate(-50%,-50%) scale(.5,.6)" },
          { opacity: 1, transform: "translate(-50%,-50%) scale(1,1)" },
        ],
        {
          duration: 1300,
          delay: 520,
          easing: "cubic-bezier(.33,1,.68,1)",
          fill: "backwards",
        }
      );

      // Fade ups
      const fadeUp = (el: Element | null, delay: number, dist = 14) => {
        el?.animate(
          [
            { opacity: 0, transform: `translateY(${dist}px)` },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 800,
            delay,
            easing: "cubic-bezier(.22,1,.36,1)",
            fill: "backwards",
          }
        );
      };

      fadeUp(stage.querySelector(".acct"), 650);
      fadeUp(stage.querySelector(".prod .snk"), 720);
      stage.querySelectorAll(".prod .row").forEach((r, k) => {
        fadeUp(r, 800 + k * 90, 12);
      });
      fadeUp(stage.querySelector(".desc"), 1000);
      fadeUp(stage.querySelector(".ship"), 1080);
      stage.querySelectorAll(".act").forEach((a, k) => {
        fadeUp(a, 1120 + k * 70, 10);
      });

      // Arrows & thumbnails pop in
      [...stage.querySelectorAll(".arr"), ...stage.querySelectorAll(".th")].forEach(
        (el, k) => {
          (el as HTMLElement).animate(
            [
              { opacity: 0, transform: "scale(.55)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            {
              duration: 700,
              delay: 760 + k * 55,
              easing: "cubic-bezier(.34,1.56,.64,1)",
              fill: "backwards",
            }
          );
        }
      );

      // Select pill clip-path
      pillRef.current?.animate(
        [
          { clipPath: "inset(60% 0 0 0 round 999px)", opacity: 0 },
          { clipPath: "inset(0 round 999px)", opacity: 1 },
        ],
        {
          duration: 700,
          delay: 980,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "backwards",
        }
      );

      // Start autoplay after intro
      setTimeout(() => {
        if (!autoplayStoppedRef.current && !reducedMotionRef.current) {
          autoplayRef.current = setInterval(() => {
            go((curRef.current + 1) % AERO_SHOES.length, true);
          }, 4200);
        }
      }, 1800);
    };

    const fontReady = document.fonts?.ready ?? Promise.resolve();
    const timer25 = setTimeout(runIntro, 2500);
    const timer40 = setTimeout(runIntro, 4000);
    fontReady.then(() => {
      updateGiantScale(startShoe.model);
      runIntro();
    });

    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(timer25);
      clearTimeout(timer40);
      if (autoplayRef.current) clearInterval(autoplayRef.current);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (subtotalAnimRef.current) cancelAnimationFrame(subtotalAnimRef.current);
    };
  }, [applyTheme, go, positionRailAndPill, updateGiantScale]);

  // Keyboard shortcuts (ArrowLeft, ArrowRight, B, Y, X)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === "ArrowRight") go(curRef.current + 1);
      else if (e.key === "ArrowLeft") go(curRef.current - 1);
      else if (e.key.toLowerCase() === "b") handleAddToBag();
      else if (e.key.toLowerCase() === "y") handleToggleWishlist();
      else if (e.key.toLowerCase() === "x") setSizeGuideOpen((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, handleAddToBag, handleToggleWishlist]);

  // Mouse wheel / trackpad gesture stepper (when over desktop hero)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const requestStep = (dir: number) => {
      const next = curRef.current + dir;
      if (next < 0 || next >= AERO_SHOES.length) return;
      const now = performance.now();
      const elapsed = now - wheelLastStepTimeRef.current;
      if (elapsed >= 1200) {
        wheelLastStepTimeRef.current = now;
        go(next);
      } else {
        wheelPendingDirRef.current = dir;
        if (!wheelTimerRef.current) {
          wheelTimerRef.current = setTimeout(() => {
            wheelTimerRef.current = null;
            const d = wheelPendingDirRef.current;
            wheelPendingDirRef.current = null;
            if (d) {
              wheelLastStepTimeRef.current = performance.now();
              go(curRef.current + d);
            }
          }, 1200 - elapsed);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      const isSmall =
        window.matchMedia("(max-width: 820px), (max-aspect-ratio: 1 / 1)")
          .matches;
      if (isSmall) return;

      const mult =
        e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * mult;
      const dx = e.deltaX * mult;
      const primary = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      const mag = Math.abs(primary);
      if (mag < 0.5) return;

      const dir = primary > 0 ? 1 : -1;
      // Allow normal page scroll once user hits first or last shoe
      if (
        (dir > 0 && curRef.current === AERO_SHOES.length - 1) ||
        (dir < 0 && curRef.current === 0)
      ) {
        return;
      }

      e.preventDefault();
      stopAutoplay();

      const now = performance.now();
      if (
        now - wheelLastTimeRef.current > 180 ||
        dir !== wheelLastDirRef.current
      ) {
        wheelHistRef.current = [];
        wheelArmedRef.current = true;
      }
      wheelLastTimeRef.current = now;
      wheelLastDirRef.current = dir;

      const hist = wheelHistRef.current;
      const prevMag = hist[hist.length - 1];
      if (prevMag !== undefined && mag < prevMag * 0.97) {
        wheelArmedRef.current = true;
      }

      const last4 = hist.slice(-4);
      const avg =
        last4.length > 0
          ? last4.reduce((a, b) => a + b, 0) / last4.length
          : 0;

      if (
        wheelArmedRef.current &&
        (hist.length === 0 || mag > avg * 1.35 + 2)
      ) {
        wheelArmedRef.current = false;
        requestStep(dir);
      } else if (
        hist.length >= 2 &&
        mag >= avg * 0.98 &&
        mag >= 8 &&
        now - wheelLastStepTimeRef.current >= 1200
      ) {
        requestStep(dir);
      }

      hist.push(mag);
      if (hist.length > 10) hist.shift();
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [go, stopAutoplay]);

  // Single rAF loop for hover parallax + idle float
  useEffect(() => {
    let rafId = 0;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    const tick = (now: number) => {
      const stage = stageRef.current;
      if (stage && !reducedMotionRef.current) {
        const isSmall =
          window.matchMedia("(max-width: 820px), (max-aspect-ratio: 1 / 1)")
            .matches;

        if (finePointer && !isSmall) {
          curMouseRef.current.x +=
            (targetMouseRef.current.x - curMouseRef.current.x) * 0.07;
          curMouseRef.current.y +=
            (targetMouseRef.current.y - curMouseRef.current.y) * 0.07;
        } else {
          curMouseRef.current.x = 0;
          curMouseRef.current.y = 0;
        }

        const mx = curMouseRef.current.x;
        const my = curMouseRef.current.y;

        if (!isSmall) {
          stage.querySelectorAll<HTMLElement>(".px").forEach((el) => {
            const d = Number(el.dataset.d || 0);
            el.style.translate = `calc(${(-mx * d).toFixed(3)} * var(--u)) calc(${(-my * d * 0.6).toFixed(3)} * var(--u))`;
          });
        }

        const bob = introDoneRef.current
          ? Math.sin((now / 4200) * Math.PI * 2)
          : 0;

        if (shoeFloatRef.current) {
          shoeFloatRef.current.style.transform = `translate3d(calc(${(mx * 8).toFixed(2)} * var(--u)), calc(${(bob * -7).toFixed(2)} * var(--u)), 0) rotateY(${(mx * 9).toFixed(2)}deg) rotateX(${(-my * 5).toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.scale = `${(1 + bob * 0.05).toFixed(4)} 1`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const wishlisted = isWishlisted(`zub-shoe-${displayShoe.num}`);

  return (
    <section
      ref={stageRef}
      className={`aero-stage ${introDone ? "" : "pre"}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        targetMouseRef.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        targetMouseRef.current.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      }}
      onPointerLeave={() => {
        targetMouseRef.current.x = 0;
        targetMouseRef.current.y = 0;
      }}
      onTouchStart={(e) => {
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current) return;
        const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
        const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          go(curRef.current + (dx < 0 ? 1 : -1));
        }
      }}
    >
      {/* Shared Hexagon SVG Symbol */}
      <svg className="hidden" aria-hidden="true">
        <defs>
          <symbol id="hexS" viewBox="0 0 100 112">
            <path
              d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z"
              fill="#fff"
              stroke="var(--hexS)"
              strokeWidth="8"
              strokeLinejoin="round"
            />
          </symbol>
        </defs>
      </svg>

      {/* 1) Account Block */}
      <div
        className="acct tl px flex items-center"
        data-d="8"
        style={{ "--x": 55, "--y": 24, gap: "calc(16 * var(--u))" } as React.CSSProperties}
      >
        <div
          className="relative flex items-center justify-center flex-shrink-0"
          style={{ width: "calc(70 * var(--u))", height: "calc(78 * var(--u))" }}
        >
          <svg className="hx">
            <use href="#hexS" />
          </svg>
          <div
            className="relative z-10"
            style={{ width: "62%", marginTop: "calc(2 * var(--u))" }}
          >
            <FitImg
              shoe={displayShoe}
              width={1600}
              style={{
                width: "100%",
                paddingTop: `${(100 / getShoeAr(displayShoe)).toFixed(4)}%`,
              }}
            />
          </div>
        </div>
        <div>
          <p
            style={{
              fontSize: "calc(16.5 * var(--u))",
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: "-0.01em",
            }}
          >
            Zubiya Atelier
          </p>
          <p
            style={{
              fontSize: "calc(21 * var(--u))",
              fontWeight: 800,
              lineHeight: 1.15,
            }}
          >
            Ambur, TN
          </p>
        </div>
        <span
          className="inline-block"
          style={{
            marginLeft: "calc(16 * var(--u))",
            marginTop: "calc(16 * var(--u))",
            background: "var(--esp)",
            color: "var(--gold)",
            fontSize: "calc(14.5 * var(--u))",
            fontWeight: 800,
            letterSpacing: "0.02em",
            padding: "calc(5 * var(--u)) calc(13 * var(--u))",
            borderRadius: "calc(9 * var(--u))",
            boxShadow:
              "0 calc(2.5 * var(--u)) 0 color-mix(in srgb, var(--tip) 60%, transparent)",
          }}
        >
          CRAFT
        </span>
      </div>

      {/* 2) Product Panel */}
      <div
        className="prod tr px flex flex-col items-end"
        data-d="8"
        style={{ "--x": 1388, "--y": 26 } as React.CSSProperties}
      >
        <p
          className="snk"
          style={{
            fontSize: "calc(38 * var(--u))",
            fontWeight: 900,
            letterSpacing: "-0.005em",
            color: "var(--pale)",
            lineHeight: 1,
          }}
        >
          ZUBIYA
        </p>

        <div
          style={{
            marginTop: "calc(26 * var(--u))",
            width: "calc(240 * var(--u))",
          }}
        >
          {/* Head Row */}
          <div
            className="row flex items-center"
            style={{ gap: "calc(14 * var(--u))" }}
          >
            <div
              className="relative flex items-center justify-center flex-shrink-0"
              style={{
                width: "calc(64 * var(--u))",
                height: "calc(71 * var(--u))",
                color: "var(--keyInk)",
              }}
            >
              <svg className="hx">
                <use href="#hexS" />
              </svg>
              <span className="relative z-10 overflow-hidden inline-block">
                <span
                  ref={numMaskRef}
                  className="inline-block"
                  style={{
                    fontSize: "calc(19 * var(--u))",
                    fontWeight: 800,
                  }}
                >
                  {displayShoe.num}
                </span>
              </span>
            </div>

            <div className="min-w-0">
              <div className="overflow-hidden">
                <span
                  ref={modelMaskRef}
                  className="inline-block whitespace-nowrap"
                  style={{
                    fontSize: "calc(25 * var(--u))",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                    lineHeight: 1.1,
                  }}
                >
                  {displayShoe.model}
                </span>
              </div>
              <div
                className="overflow-hidden"
                style={{ marginTop: "calc(3 * var(--u))" }}
              >
                <span
                  ref={cwMaskRef}
                  className="inline-block uppercase whitespace-nowrap"
                  style={{
                    fontSize: "calc(12 * var(--u))",
                    fontWeight: 600,
                    letterSpacing: "0.16em",
                    color: "var(--sub)",
                  }}
                >
                  ZUBIYA · {displayShoe.colourway}
                </span>
              </div>
            </div>
          </div>

          {/* 3 Feature Rows */}
          {[
            {
              title: "Full-grain hide",
              sub: "AMBUR TANNERY",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-[42%] h-[42%]">
                  <path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A5.5 5.5 0 0 0 7.7 8.4 4 4 0 0 0 6.5 19Z" />
                </svg>
              ),
            },
            {
              title: "Leather unit sole",
              sub: "HAND-LASTED",
              icon: (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-[42%] h-[42%]">
                  {[
                    [12, 4],
                    [8, 8],
                    [12, 8],
                    [16, 8],
                    [4, 12],
                    [8, 12],
                    [12, 12],
                    [16, 12],
                    [20, 12],
                    [8, 16],
                    [12, 16],
                    [16, 16],
                    [12, 20],
                  ].map(([cx, cy], idx) => (
                    <circle key={idx} cx={cx} cy={cy} r="1.4" />
                  ))}
                </svg>
              ),
            },
            {
              title: "Waxed linen",
              sub: "HAND-STITCHED",
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-[42%] h-[42%]">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              ),
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="row flex items-center"
              style={{
                paddingLeft: "calc(42 * var(--u))",
                gap: "calc(14 * var(--u))",
              }}
            >
              <div
                className="relative flex items-center justify-center flex-shrink-0"
                style={{
                  width: "calc(58 * var(--u))",
                  height: "calc(64 * var(--u))",
                  color: "var(--keyInk)",
                }}
              >
                <svg className="hx">
                  <use href="#hexS" />
                </svg>
                <span className="relative z-10 w-full h-full flex items-center justify-center">
                  {feat.icon}
                </span>
              </div>
              <div>
                <p
                  style={{
                    fontSize: "calc(17.5 * var(--u))",
                    fontWeight: 700,
                    lineHeight: 1.15,
                  }}
                >
                  {feat.title}
                </p>
                <p
                  style={{
                    fontSize: "calc(12 * var(--u))",
                    fontWeight: 600,
                    letterSpacing: "0.16em",
                    color: "var(--sub)",
                  }}
                >
                  {feat.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3, 4, 5) Center Stage (Giant Name + Shadow + Shoe) */}
      <div className="heroMobileBox">
        <div
          ref={giantRef}
          className="giant c px flex items-center pointer-events-none"
          data-d="14"
          style={
            {
              "--x": 700,
              "--y": 372,
              fontSize: "calc(175 * var(--u) * var(--gk))",
              fontWeight: 900,
              letterSpacing: "-0.05em",
              lineHeight: 1,
              color: "#fff",
              whiteSpace: "nowrap",
              zIndex: 1,
            } as React.CSSProperties
          }
        >
          {giantWords.map((word, wIdx) => (
            <span key={`${word}-${wIdx}`} className="inline-flex items-center">
              {wIdx > 0 && (
                <span
                  className="inline-block"
                  style={{ width: "1.1em" }}
                  aria-hidden="true"
                />
              )}
              <span
                className="w inline-flex overflow-hidden"
                style={{
                  padding: "0 .02em .06em",
                  marginBottom: "-.06em",
                }}
              >
                {word.split("").map((ch, cIdx) => (
                  <span key={`${cIdx}-${ch}`} className="ch inline-block">
                    {ch}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </div>

        <div
          ref={shadowRef}
          className="shadow c"
          style={
            {
              "--x": 700,
              "--y": 556,
              width: "calc(430 * var(--u))",
              height: "calc(34 * var(--u))",
              borderRadius: "50%",
              zIndex: 1,
              filter: "blur(calc(3 * var(--u)))",
              background:
                "radial-gradient(closest-side, color-mix(in srgb, var(--sh) 34%, transparent) 0%, color-mix(in srgb, var(--sh) 12%, transparent) 60%, transparent 100%)",
            } as React.CSSProperties
          }
        />

        <div
          ref={shoeWrapRef}
          className="shoeWrap c"
          style={
            {
              "--x": 695,
              "--y": 362,
              width: "var(--sw)",
              height: `calc(var(--sw) / ${BOX_AR.toFixed(4)})`,
              zIndex: 2,
              perspective: "calc(1400 * var(--u))",
            } as React.CSSProperties
          }
        >
          <div
            ref={shoeFloatRef}
            className="shoeFloat relative w-full h-full"
            style={{ transformStyle: "preserve-3d" }}
          >
            {AERO_SHOES.map((shoe, idx) => (
              <div
                key={shoe.num}
                ref={(el) => {
                  shoeLayerRefs.current[idx] = el;
                }}
                className="shoe absolute inset-0"
                style={{ opacity: idx === START_INDEX ? 1 : 0 }}
              >
                <FitImg
                  shoe={shoe}
                  width={shoe.srcW === 3504 ? 3504 : 1600}
                  style={getContainedBoxStyle(shoe)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6) Colourway Selector */}
      <div
        className="sel c px flex items-center"
        data-d="5"
        style={
          {
            "--x": 720,
            "--y": 604,
            gap: "calc(26 * var(--u))",
            zIndex: 3,
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          className="arr"
          aria-label="Previous colourway"
          disabled={cur === 0}
          onClick={() => go(cur - 1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-[42%] h-[42%]"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div ref={railRef} className="rail">
          <div ref={trackRef} className="track">
            {/* Sliding Select Pill */}
            <div
              ref={pillRef}
              className="pill absolute top-0 left-0 flex flex-col items-center pointer-events-none"
              style={{
                width: "calc(82 * var(--u))",
                marginTop: "calc(-71 * var(--u))",
                zIndex: 0,
              }}
            >
              <div
                className="w-full bg-white flex flex-col items-center justify-end"
                style={{
                  height: "calc(126 * var(--u))",
                  borderRadius: "calc(41 * var(--u))",
                  paddingBottom: "calc(16 * var(--u))",
                  boxShadow:
                    "0 calc(8 * var(--u)) calc(22 * var(--u)) color-mix(in srgb, var(--sh) 18%, transparent)",
                }}
              >
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{
                    width: "calc(30 * var(--u))",
                    height: "calc(30 * var(--u))",
                    background: "var(--esp)",
                  }}
                >
                  <span
                    className="rounded-full"
                    style={{
                      width: "calc(12 * var(--u))",
                      height: "calc(12 * var(--u))",
                      border: "calc(3.4 * var(--u)) solid var(--gold)",
                    }}
                  />
                </span>
              </div>
              <span
                style={{
                  marginTop: "calc(7 * var(--u))",
                  fontSize: "calc(18 * var(--u))",
                  fontWeight: 700,
                }}
              >
                Select
              </span>
            </div>

            {AERO_SHOES.map((shoe, idx) => {
              const isSelected = idx === cur;
              return (
                <button
                  key={shoe.num}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => go(idx)}
                  aria-label={`${shoe.model} — ${shoe.colourway}`}
                  className={`th ${isSelected ? "on" : ""}`}
                  style={{ zIndex: 1 }}
                >
                  {shoe.isNew && (
                    <span
                      className="dot absolute left-1/2 -translate-x-1/2 rounded-full transition-all duration-300"
                      style={{
                        top: "calc(-15 * var(--u))",
                        width: "calc(9 * var(--u))",
                        height: "calc(9 * var(--u))",
                        background: "var(--burnt)",
                        boxShadow:
                          "0 0 0 calc(3 * var(--u)) rgba(255,255,255,0.75)",
                      }}
                    />
                  )}
                  <span className="disc">
                    <span className="block" style={{ width: "84%" }}>
                      <FitImg
                        shoe={shoe}
                        width={shoe.srcW === 3504 ? 1600 : 420}
                        style={{
                          width: "100%",
                          paddingTop: `${(100 / getShoeAr(shoe)).toFixed(4)}%`,
                        }}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="arr"
          aria-label="Next colourway"
          disabled={cur === AERO_SHOES.length - 1}
          onClick={() => go(cur + 1)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-[42%] h-[42%]"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* 7) Description */}
      <p
        className="desc bl px"
        data-d="6"
        style={
          {
            "--x": 56,
            "--y": 750,
            fontSize: "calc(16.5 * var(--u))",
            lineHeight: 1.36,
          } as React.CSSProperties
        }
      >
        Handcrafted full-grain leather &amp; footwear from Ambur.
        <br />
        Built in Tamil Nadu for everyday miles and lasting patina.
      </p>

      {/* 8) Shipping Progress */}
      <div
        className="ship bc px flex items-center"
        data-d="6"
        style={
          {
            "--x": 513,
            "--y": 836,
            gap: "calc(14 * var(--u))",
          } as React.CSSProperties
        }
      >
        <div
          className="relative flex items-center justify-center flex-shrink-0"
          style={{ width: "calc(46 * var(--u))", height: "calc(48 * var(--u))" }}
        >
          <svg className="hx">
            <use href="#hexS" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="relative z-10 w-[56%] h-[56%]"
            aria-hidden="true"
          >
            <polygon points="12,3 20,7.5 12,12 4,7.5" fill="var(--esp)" stroke="var(--gold)" strokeWidth="1.5" />
            <polygon points="4,7.5 12,12 12,21 4,16.5" fill="var(--esp)" stroke="var(--gold)" strokeWidth="1.5" />
            <polygon points="20,7.5 12,12 12,21 20,16.5" fill="var(--esp)" stroke="var(--gold)" strokeWidth="1.5" />
          </svg>
          <span
            className="absolute right-[-3px] top-1/2 -translate-y-1/2 bg-white"
            style={{
              width: "calc(6 * var(--u))",
              height: "calc(6 * var(--u))",
              clipPath: "polygon(0 0, 100% 50%, 0 100%)",
            }}
          />
        </div>

        <div
          className="relative bg-white flex items-center"
          style={{
            width: "calc(228 * var(--u))",
            height: "calc(38 * var(--u))",
            borderRadius: "calc(19 * var(--u))",
            padding: "calc(3 * var(--u))",
          }}
        >
          <div
            ref={fillRef}
            className="h-full relative overflow-hidden flex items-center"
            style={{
              width: "92.8%",
              borderRadius: "calc(16 * var(--u))",
              background: "var(--esp)",
            }}
          >
            <span
              className="absolute right-0 top-0 bottom-0"
              style={{
                width: "calc(18 * var(--u))",
                background: "var(--tip)",
                borderRadius: "0 calc(16 * var(--u)) calc(16 * var(--u)) 0",
              }}
            />
          </div>
          <span
            className="absolute whitespace-nowrap"
            style={{
              right: "calc(24 * var(--u))",
              fontSize: "calc(15 * var(--u))",
              fontWeight: 800,
              color: "#fff",
            }}
          >
            ₹{subtotal.toLocaleString("en-IN")} /{" "}
            <span style={{ color: "var(--tip)" }}>₹4,999</span>
          </span>
        </div>

        <div
          className="flex items-center whitespace-nowrap"
          style={{
            gap: "calc(7 * var(--u))",
            fontSize: "calc(16 * var(--u))",
            fontWeight: 600,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            style={{ width: "calc(19 * var(--u))", height: "calc(19 * var(--u))" }}
          >
            <path d="M10 17h4V5H2v12h3" />
            <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5" />
            <circle cx="7.5" cy="17.5" r="2.5" />
            <circle cx="17.5" cy="17.5" r="2.5" />
          </svg>
          <span>{freeShip ? "free express shipping" : "express shipping"}</span>
        </div>
      </div>

      {/* 9) Actions: X Size Guide, Y Wishlist, B Add to Bag */}
      <button
        type="button"
        onClick={() => setSizeGuideOpen(true)}
        className="act bl px flex items-center cursor-pointer bg-transparent border-0 focus:outline-none"
        data-d="6"
        style={
          {
            "--x": 56,
            "--y": 832,
            gap: "calc(11 * var(--u))",
            fontSize: "calc(17 * var(--u))",
            fontWeight: 600,
          } as React.CSSProperties
        }
      >
        <span
          className="key rounded-full bg-white flex items-center justify-center transition-transform duration-300"
          style={{
            width: "calc(36 * var(--u))",
            height: "calc(36 * var(--u))",
            fontSize: "calc(18 * var(--u))",
            fontWeight: 800,
            color: "var(--keyInk)",
            boxShadow:
              "0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)",
          }}
        >
          X
        </span>
        <span>Size guide</span>
      </button>

      <button
        type="button"
        onClick={handleToggleWishlist}
        className="act bc px flex items-center cursor-pointer bg-transparent border-0 focus:outline-none"
        data-d="6"
        style={
          {
            "--x": 1022,
            "--y": 832,
            gap: "calc(11 * var(--u))",
            fontSize: "calc(17 * var(--u))",
            fontWeight: 600,
          } as React.CSSProperties
        }
      >
        <span
          className="key rounded-full bg-white flex items-center justify-center transition-transform duration-300"
          style={{
            width: "calc(36 * var(--u))",
            height: "calc(36 * var(--u))",
            fontSize: "calc(18 * var(--u))",
            fontWeight: 800,
            color: wishlisted ? "var(--burnt)" : "var(--keyInk)",
            boxShadow:
              "0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)",
          }}
        >
          Y
        </span>
        <span>{wishlisted ? "Wishlisted" : "Wishlist"}</span>
      </button>

      <button
        type="button"
        onClick={handleAddToBag}
        className="act br px flex items-center cursor-pointer bg-transparent border-0 focus:outline-none"
        data-d="6"
        style={
          {
            "--x": 1388,
            "--y": 832,
            gap: "calc(11 * var(--u))",
            fontSize: "calc(17 * var(--u))",
            fontWeight: 600,
          } as React.CSSProperties
        }
      >
        <span
          ref={bKeyRef}
          className="key relative rounded-full bg-white flex items-center justify-center transition-transform duration-300"
          style={{
            width: "calc(36 * var(--u))",
            height: "calc(36 * var(--u))",
            fontSize: "calc(18 * var(--u))",
            fontWeight: 800,
            color: "var(--keyInk)",
            boxShadow:
              "0 calc(3 * var(--u)) calc(10 * var(--u)) color-mix(in srgb, var(--sh) 14%, transparent)",
          }}
        >
          B
          <span
            ref={badgeRef}
            className="absolute -top-1 -right-1 rounded-full flex items-center justify-center text-white"
            style={{
              width: "calc(18 * var(--u))",
              height: "calc(18 * var(--u))",
              background: "var(--burnt)",
              fontSize: "calc(11 * var(--u))",
              fontWeight: 800,
              transform: bagCount > 0 ? "scale(1)" : "scale(0)",
            }}
          >
            {bagCount}
          </span>
        </span>
        <span>Add to bag &nbsp;₹{displayShoe.price.toLocaleString("en-IN")}</span>
      </button>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-white text-obsidian border border-obsidian w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-obsidian/15 pb-3">
              <h3 className="font-display text-lg font-bold uppercase">
                Sneaker Size Guide
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close Size Guide"
                className="p-1 hover:text-cognac"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-obsidian/15 text-[10px] uppercase tracking-wider text-obsidian/60">
                  <th className="py-2">UK</th>
                  <th className="py-2">US</th>
                  <th className="py-2">EU</th>
                  <th className="py-2">CM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian/10">
                {[
                  ["6", "7", "40", "25.0"],
                  ["7", "8", "41", "26.0"],
                  ["8", "9", "42", "27.0"],
                  ["9", "10", "43", "28.0"],
                  ["10", "11", "44", "29.0"],
                  ["11", "12", "45", "30.0"],
                ].map(([uk, us, eu, cm]) => (
                  <tr key={uk}>
                    <td className="py-2 font-bold">{uk}</td>
                    <td className="py-2">{us}</td>
                    <td className="py-2">{eu}</td>
                    <td className="py-2">{cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
