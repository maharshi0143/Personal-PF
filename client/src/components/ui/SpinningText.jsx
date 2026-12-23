export default function SpinningText({
  text = "",
  radius = 58,
  duration = 14,
  reverse = false,
  className = "",
}) {
  const chars = Array.from(text);
  const size = radius * 2;
  return (
    <div
      className={`spinning-text ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div
        className="spinning-text-ring"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {chars.map((ch, i) => {
          const angle = (360 / chars.length) * i;
          return (
            <span
              key={`${ch}-${i}`}
              className="spinning-text-char"
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${radius}px)`,
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </div>
    </div>
  );
}
