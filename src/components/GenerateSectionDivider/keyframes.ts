/**
 * CSS keyframes + chat-glow- styles for GenerateSectionDivider.
 *
 * Verbatim port of vendor's <style> block (vendor index.js:2287-2393, plus
 * the promptUnfurl + promptCollapse keyframes at 2419-2428).
 *
 * One file, one source-of-truth. The orchestrator injects this string
 * once at component mount via a single <style> tag — no per-instance
 * keyframe duplication.
 */

export const GENERATE_SECTION_DIVIDER_KEYFRAMES = `
  @property --glow-hue {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  @property --glow-rotate {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  @property --glow-bg-x {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }
  @property --glow-bg-y {
    syntax: "<number>";
    inherits: true;
    initial-value: 0;
  }

  @keyframes gsd-chat-hue { 0% { --glow-hue: 0; } 100% { --glow-hue: 360; } }

  @keyframes gsd-chat-rotate-bg {
    0%   { --glow-bg-x: 0;   --glow-bg-y: 0; }
    25%  { --glow-bg-x: 100; --glow-bg-y: 0; }
    50%  { --glow-bg-x: 100; --glow-bg-y: 100; }
    75%  { --glow-bg-x: 0;   --glow-bg-y: 100; }
    100% { --glow-bg-x: 0;   --glow-bg-y: 0; }
  }

  @keyframes gsd-chat-glow-orbit {
    from { --glow-rotate: -70; }
    to   { --glow-rotate: 290; }
  }

  /* The unfurl + collapse keyframes — width-driven, vendor's defaults.
     Per Q1 lock-in we extend collapse to 500ms via the chat state machine,
     but the keyframe definition itself stays at 1× duration. */
  @keyframes gsd-prompt-unfurl {
    from { width: 54px; opacity: 0; }
    15%  { opacity: 1; }
    to   { width: 560px; opacity: 1; }
  }

  @keyframes gsd-prompt-collapse {
    from { width: 560px; opacity: 1; }
    85%  { opacity: 0; }
    to   { width: 54px; opacity: 0; }
  }

  /* AI icon entrance — used when the divider expands and the AI icon
     fades in, matching vendor's aiIconEntrance keyframe. */
  @keyframes gsd-ai-icon-entrance {
    from { transform: scale(0.92); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }

  /* AddSection slide-in during chat 'closing' state. Button starts ~28
     px to the left of its rest position and slides right to 0. Driven
     by inline animation on the wrapper div — runs once when chat
     state enters 'closing'. */
  @keyframes gsd-add-section-slide-in {
    from { transform: translateX(-28px); }
    to   { transform: translateX(0); }
  }

  .gsd-chat-glow-border {
    animation: gsd-chat-rotate-bg 4s linear infinite;
    background: conic-gradient(
      from 0deg,
      hsl(0deg 0% 92%) 0deg,
      hsl(0deg 0% 100%) 30deg,
      hsl(0deg 0% 92%) 60deg,
      hsl(0deg 0% 72%) 120deg,
      hsl(0deg 0% 92%) 150deg,
      hsl(0deg 0% 100%) 210deg,
      hsl(0deg 0% 92%) 240deg,
      hsl(0deg 0% 72%) 300deg,
      hsl(0deg 0% 92%) 360deg
    );
  }
  .gsd-chat-glow-border::before {
    content: '';
    display: block;
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: inherit;
    filter: blur(6px);
    opacity: 0.5;
  }

  .gsd-chat-glow-orb, .gsd-chat-glow-orb-2 {
    position: absolute;
    width: 100px;
    height: 100px;
    border-radius: 50%;
    transform-origin: center;
  }
  .gsd-chat-glow-orb {
    left: calc(50% - 50px);
    top: calc(50% - 50px);
    animation: gsd-chat-glow-orbit 4s linear infinite;
    transform: rotateZ(calc(var(--glow-rotate) * 1deg));
  }
  .gsd-chat-glow-orb::after {
    content: '';
    display: block;
    position: relative;
    width: 180%;
    height: 180%;
    left: -40%;
    top: -40%;
    filter: blur(20px);
    border-radius: 50%;
    background: white;
    transform: scaleX(1.6) scaleY(1) translateY(-55%);
    opacity: 0.8;
  }
  .gsd-chat-glow-orb-2 {
    left: calc(50% - 50px);
    top: calc(50% - 50px);
    animation: gsd-chat-glow-orbit 4s linear infinite;
    transform: rotateZ(calc(calc(var(--glow-rotate) + 180) * 1deg));
  }
  .gsd-chat-glow-orb-2::after {
    content: '';
    display: block;
    position: relative;
    width: 180%;
    height: 180%;
    left: -40%;
    top: -40%;
    filter: blur(20px);
    border-radius: 50%;
    background: white;
    transform: scaleX(1.6) scaleY(1) translateY(-55%);
    opacity: 0.8;
  }
`
