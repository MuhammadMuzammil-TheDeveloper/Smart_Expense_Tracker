const COLORS = [
  'var(--color-slice-1)',
  'var(--color-slice-2)',
  'var(--color-slice-3)',
  'var(--color-slice-4)',
  'var(--color-safe)',
  'var(--color-warn)',
];

// Fixed paths instead of random ones: half of the pieces fly to each side.
const pieces = Array.from({ length: 70 }, (_, index) => {
  const angle = (-165 + (index * 150) / 69) * (Math.PI / 180);
  const reach = 180 + ((index * 73) % 260);
  return {
    '--x': `${Math.round(Math.cos(angle) * reach * 1.4)}px`,
    '--y': `${Math.round(Math.sin(angle) * reach + 260)}px`,
    '--turn': `${360 + ((index * 97) % 720)}deg`,
    '--time': `${1500 + ((index * 41) % 900)}ms`,
    background: COLORS[index % COLORS.length],
    width: `${7 + (index % 4) * 2}px`,
  };
});

// Celebrates a reached savings goal. Hidden for people who prefer less movement.
const Confetti = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
  >
    {pieces.map((style, index) => (
      <span
        key={index}
        style={style}
        className="confetti absolute top-1/2 left-1/2 h-3.5 rounded-xs"
      />
    ))}
  </div>
);

export default Confetti;
