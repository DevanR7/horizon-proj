"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
  type ElementType,
} from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number; // Delay in ms (for stagger effect)
  duration?: number; // Duration in ms
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number; // Offset distance in px
  threshold?: number; // Intersection threshold (0.0 to 1.0)
  rootMargin?: string; // Custom root margin
  style?: CSSProperties;
  as?: ElementType;
}

/**
 * ScrollReveal Component
 * Smoothly reveals components progressively as the user scrolls them into the viewport.
 * Uses native IntersectionObserver with silky-smooth cubic-bezier deceleration.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  duration = 750,
  direction = "up",
  distance = 28,
  threshold = 0.12,
  rootMargin = "0px 0px -50px 0px",
  style = {},
  as: Component = "div",
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Respect reduced motion preferences
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsVisible(true);
      return;
    }

    const node = elementRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  const getTransform = () => {
    if (isVisible) return "translate3d(0, 0, 0)";
    switch (direction) {
      case "up":
        return `translate3d(0, ${distance}px, 0)`;
      case "down":
        return `translate3d(0, -${distance}px, 0)`;
      case "left":
        return `translate3d(${distance}px, 0, 0)`;
      case "right":
        return `translate3d(-${distance}px, 0, 0)`;
      case "none":
      default:
        return "translate3d(0, 0, 0)";
    }
  };

  const dynamicStyle: CSSProperties = {
    ...style,
    opacity: isVisible ? 1 : 0,
    transform: getTransform(),
    transitionProperty: "opacity, transform",
    transitionDuration: `${duration}ms`,
    transitionDelay: `${delay}ms`,
    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
    willChange: isVisible ? "auto" : "opacity, transform",
  };

  const Tag = Component as any;

  return (
    <Tag ref={elementRef} className={className} style={dynamicStyle}>
      {children}
    </Tag>
  );
}
export default ScrollReveal;
