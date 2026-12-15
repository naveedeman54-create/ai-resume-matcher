"use client";

/**
 * AmbientMotion
 * Subtle, non-distracting fixed ambient background layer for inner app & auth pages.
 * Soft blurred Royal Glimmer orbs (#024944, #293C7C, #C7984F at ~6-9% opacity).
 */
export default function AmbientMotion() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="rg-orb-a absolute -left-24 top-[-10%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ background: "rgba(2, 73, 68, 0.08)" }}
      />
      <div
        className="rg-orb-b absolute -right-24 top-[22%] h-[460px] w-[460px] rounded-full blur-3xl"
        style={{ background: "rgba(41, 60, 124, 0.08)" }}
      />
      <div
        className="rg-orb-c absolute bottom-[-12%] left-[28%] h-[400px] w-[400px] rounded-full blur-3xl"
        style={{ background: "rgba(199, 152, 79, 0.09)" }}
      />
    </div>
  );
}
