"use client";

import {
  AnimatePresence,
  type Easing,
  motion,
  type Transition,
  useReducedMotion,
} from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

export type StaggerSegmentBy = "chars" | "words" | "lines";
export type StaggerDirection = "forward" | "reverse" | "center";
export type StaggerMovementDirection = "top" | "bottom" | "left" | "right";
export type StaggerElementType =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "span"
  | "div";

export interface StaggeredTextProps {
  /** The text content to animate with staggered effect */
  text?: string;
  /** Additional CSS classes to apply to the container */
  className?: string;
  /** The HTML element to render as (default: "p") */
  as?: StaggerElementType;
  /** How to split the text for staggered animation (default: "words") */
  segmentBy?: StaggerSegmentBy;
  /** Custom separator to split text into rows/lines before segmenting */
  separator?: string;
  /** Delay between each segment animation in milliseconds (default: 80) */
  delay?: number;
  /** Duration of each segment animation in seconds (default: 0.6) */
  duration?: number;
  /** Motion easing function or array (default: [0.25, 0.1, 0.25, 1]) */
  easing?: Easing | Easing[];
  /** IntersectionObserver threshold for scroll trigger (default: 0.1) */
  threshold?: number;
  /** IntersectionObserver rootMargin for scroll trigger (default: "0px") */
  rootMargin?: string;
  /** Direction of movement for the animation (default: "top") */
  direction?: StaggerMovementDirection;
  /** Enable blur effect in the default animation (default: true) */
  blur?: boolean;
  /** Direction of stagger: forward, reverse, or center (default: "forward") */
  staggerDirection?: StaggerDirection;
  /** Respect user's prefers-reduced-motion setting (default: true) */
  respectReducedMotion?: boolean;
  /** Automatically trigger exit animation when component scrolls out of view (default: false) */
  exitOnScrollOut?: boolean;
  /** Override default initial animation state */
  from?: Record<string, any>;
  /** Override default final animation state(s) */
  to?: Record<string, any> | Record<string, any>[];
  /** Callback fired when the last segment finishes animating */
  onAnimationComplete?: () => void;
  /** Callback fired when exit animation completes */
  onExitComplete?: () => void;
}

/**
 * React Bits StaggeredText Component
 * Staggers text into view by characters, words, or lines.
 */
export function StaggeredText({
  text = "",
  className = "",
  as = "p",
  segmentBy = "words",
  separator,
  delay = 80,
  duration = 0.6,
  easing = [0.25, 0.1, 0.25, 1],
  threshold = 0.1,
  rootMargin = "0px",
  direction = "top",
  blur = true,
  staggerDirection = "forward",
  respectReducedMotion = true,
  exitOnScrollOut = false,
  from,
  to,
  onAnimationComplete,
  onExitComplete,
}: StaggeredTextProps) {
  const containerRef = React.useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = React.useState(false);
  const prefersReduced = useReducedMotion();
  const shouldReduce = respectReducedMotion && prefersReduced;

  // Intersection observer for viewport trigger
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (!exitOnScrollOut) {
            observer.unobserve(el);
          }
        } else if (exitOnScrollOut) {
          setIsInView(false);
          onExitComplete?.();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, exitOnScrollOut, onExitComplete]);

  // Compute lines / rows
  const lines = React.useMemo(() => {
    if (!text) return [];
    if (separator !== undefined) {
      return text.split(separator);
    }
    if (segmentBy === "lines") {
      return text.split("\n");
    }
    return [text];
  }, [text, separator, segmentBy]);

  // Parse segments and precompute flat indices
  const { lineData, totalSegments, maxOrderIndex } = React.useMemo(() => {
    let flatCount = 0;

    const parsedLines = lines.map((line) => {
      if (segmentBy === "lines") {
        const item = { text: line, flatIndex: flatCount++ };
        return { type: "lines" as const, items: [item] };
      }

      if (segmentBy === "words") {
        const words = line.split(" ").filter((w) => w.length > 0);
        const items = words.map((w) => ({
          text: w,
          flatIndex: flatCount++,
        }));
        return { type: "words" as const, items };
      }

      // segmentBy === "chars"
      // Split into words, then words into chars to maintain proper text wrapping
      const words = line.split(" ");
      const wordGroups = words.map((word) => {
        const chars = word.split("").map((c) => ({
          char: c,
          flatIndex: flatCount++,
        }));
        return chars;
      });

      return { type: "chars" as const, wordGroups };
    });

    // Compute max order index for onAnimationComplete trigger
    let maxOrder = 0;
    for (let i = 0; i < flatCount; i++) {
      let order = i;
      if (staggerDirection === "reverse") {
        order = flatCount - 1 - i;
      } else if (staggerDirection === "center") {
        const mid = (flatCount - 1) / 2;
        order = Math.abs(i - mid);
      }
      if (order > maxOrder) maxOrder = order;
    }

    return {
      lineData: parsedLines,
      totalSegments: flatCount,
      maxOrderIndex: maxOrder,
    };
  }, [lines, segmentBy, staggerDirection]);

  // Direction offsets
  const getInitialOffset = React.useCallback(() => {
    switch (direction) {
      case "bottom":
        return { y: 24, x: 0 };
      case "left":
        return { x: -24, y: 0 };
      case "right":
        return { x: 24, y: 0 };
      case "top":
      default:
        return { y: -24, x: 0 };
    }
  }, [direction]);

  const defaultInitial = React.useMemo(() => {
    const offset = getInitialOffset();
    return {
      opacity: 0,
      x: offset.x,
      y: offset.y,
      filter: blur ? "blur(8px)" : "blur(0px)",
    };
  }, [getInitialOffset, blur]);

  const defaultAnimate = React.useMemo(
    () => ({
      opacity: 1,
      x: 0,
      y: 0,
      filter: "blur(0px)",
    }),
    []
  );

  const initialVariant = from ?? defaultInitial;
  const animateVariant = to ?? defaultAnimate;

  // Stagger delay calculation for a flat index
  const getDelay = React.useCallback(
    (flatIndex: number) => {
      if (shouldReduce) return 0;
      let order = flatIndex;
      if (staggerDirection === "reverse") {
        order = Math.max(0, totalSegments - 1 - flatIndex);
      } else if (staggerDirection === "center") {
        const mid = (totalSegments - 1) / 2;
        order = Math.abs(flatIndex - mid);
      }
      return (order * delay) / 1000;
    },
    [delay, shouldReduce, staggerDirection, totalSegments]
  );

  const renderAnimatedUnit = (
    content: React.ReactNode,
    flatIndex: number,
    key: string | number,
    extraClass: string = "inline-block"
  ) => {
    const segDelay = getDelay(flatIndex);
    const isLastToFinish =
      staggerDirection === "reverse"
        ? flatIndex === 0
        : staggerDirection === "center"
        ? Math.abs(flatIndex - (totalSegments - 1) / 2) >= maxOrderIndex - 0.01
        : flatIndex === totalSegments - 1;

    const transition: Transition = {
      duration: shouldReduce ? 0 : duration,
      delay: segDelay,
      ease: easing,
    };

    return (
      <motion.span
        key={key}
        initial={initialVariant as any}
        animate={(isInView ? animateVariant : initialVariant) as any}
        transition={transition}
        onAnimationComplete={
          isLastToFinish && isInView ? onAnimationComplete : undefined
        }
        className={cn(
          extraClass,
          "will-change-[transform,opacity,filter]"
        )}
      >
        {content}
      </motion.span>
    );
  };

  const Component = as as any;

  if (shouldReduce) {
    return (
      <Component
        ref={containerRef as any}
        className={cn("staggered-text relative inline-block text-balance", className)}
      >
        {text}
      </Component>
    );
  }

  return (
    <Component
      ref={containerRef as any}
      aria-label={text}
      className={cn(
        "staggered-text relative inline-block text-balance",
        className
      )}
    >
      {lineData.map((line, lineIdx) => {
        const isMultipleLines = lineData.length > 1;

        if (line.type === "lines") {
          const item = line.items[0];
          return (
            <span
              key={`line-${lineIdx}`}
              aria-hidden="true"
              className={cn(isMultipleLines ? "block" : "inline-block")}
            >
              {renderAnimatedUnit(
                item.text,
                item.flatIndex,
                `line-item-${item.flatIndex}`,
                isMultipleLines ? "block" : "inline-block"
              )}
            </span>
          );
        }

        if (line.type === "words") {
          return (
            <span
              key={`line-w-${lineIdx}`}
              aria-hidden="true"
              className={cn(isMultipleLines ? "block" : "inline-block")}
            >
              {line.items.map((item, wordIdx) => (
                <React.Fragment key={`frag-${item.flatIndex}`}>
                  {renderAnimatedUnit(
                    item.text,
                    item.flatIndex,
                    `word-${item.flatIndex}`
                  )}
                  {wordIdx < line.items.length - 1 && (
                    <span className="inline-block">&nbsp;</span>
                  )}
                </React.Fragment>
              ))}
            </span>
          );
        }

        // line.type === "chars"
        return (
          <span
            key={`line-c-${lineIdx}`}
            aria-hidden="true"
            className={cn(isMultipleLines ? "block" : "inline-block")}
          >
            {line.wordGroups.map((group, groupIdx) => (
              <span
                key={`word-group-${lineIdx}-${groupIdx}`}
                className="inline-block whitespace-nowrap"
              >
                {group.map((charItem) =>
                  renderAnimatedUnit(
                    charItem.char === " " ? "\u00A0" : charItem.char,
                    charItem.flatIndex,
                    `char-${charItem.flatIndex}`
                  )
                )}
                {groupIdx < line.wordGroups.length - 1 && (
                  <span className="inline-block">&nbsp;</span>
                )}
              </span>
            ))}
          </span>
        );
      })}
    </Component>
  );
}

export interface RotatingStaggeredTextProps
  extends Omit<StaggeredTextProps, "text"> {
  /** Array of words/phrases to cycle through */
  words: string[];
  /** Duration to display each word before rotating (ms, default: 3500) */
  duration?: number;
  /** Stagger animation duration for each segment (seconds, default: 0.5) */
  animationDuration?: number;
  /** Pause automatic rotation (supports accessible pause controls) */
  paused?: boolean;
  /** Callback when current word changes */
  onWordChange?: (currentWord: string, index: number) => void;
}

/**
 * RotatingStaggeredText Component
 * Rotates through multiple titles/headlines using the Staggered Text entrance animation.
 */
export function RotatingStaggeredText({
  words,
  duration = 3500,
  animationDuration = 0.5,
  segmentBy = "chars",
  direction = "top",
  blur = true,
  delay = 25,
  paused = false,
  respectReducedMotion = true,
  className,
  onWordChange,
  ...props
}: RotatingStaggeredTextProps) {
  const safeWords = React.useMemo(() => {
    return Array.isArray(words) && words.length > 0 ? words : [""];
  }, [words]);

  const prefersReduced = useReducedMotion();
  const shouldPause = paused || (respectReducedMotion && Boolean(prefersReduced));
  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    if (safeWords.length <= 1 || shouldPause) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % safeWords.length;
        onWordChange?.(safeWords[next], next);
        return next;
      });
    }, duration);

    return () => clearInterval(timer);
  }, [safeWords, duration, onWordChange, shouldPause]);

  const currentWord = safeWords[currentIndex] || safeWords[0] || "";

  if (shouldPause && respectReducedMotion && prefersReduced) {
    return (
      <span className={cn("relative inline-block", className)}>
        {currentWord}
      </span>
    );
  }

  return (
    <span className="relative inline-flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.span
          key={`stagger-word-${currentIndex}-${currentWord}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: direction === "top" ? 18 : -18,
            filter: blur ? "blur(8px)" : undefined,
            transition: { duration: 0.28, ease: "easeInOut" },
          }}
          className="inline-block"
        >
          <StaggeredText
            text={currentWord}
            as="span"
            segmentBy={segmentBy}
            direction={direction}
            blur={blur}
            delay={delay}
            duration={animationDuration}
            respectReducedMotion={respectReducedMotion}
            className={className}
            {...props}
          />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default StaggeredText;
