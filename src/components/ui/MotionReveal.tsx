"use client";

import { motion, type Variants } from "motion/react";
import React, { type ReactNode } from "react";

export interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number; // in seconds
  duration?: number;
  yOffset?: number;
  blur?: boolean;
}

export function MotionReveal({
  children,
  className = "",
  delay = 0,
  duration = 0.65,
  yOffset = 24,
  blur = true,
}: MotionRevealProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: yOffset,
        filter: blur ? "blur(6px)" : "none",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface MotionStaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
}

export function MotionStaggerContainer({
  children,
  className = "",
  staggerDelay = 0.08,
  delayChildren = 0.04,
}: MotionStaggerContainerProps) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface MotionStaggerItemProps {
  children: ReactNode;
  className?: string;
  yOffset?: number;
}

export function MotionStaggerItem({
  children,
  className = "",
  yOffset = 24,
}: MotionStaggerItemProps) {
  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: yOffset,
      filter: "blur(5px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}
