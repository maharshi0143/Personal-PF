export default function WarpBackground({
  children,
  className = "",
  beamsPerSide = 3,
  beamDuration = 4,
  gridColor = "rgba(184, 255, 60, 0.12)",
  beamColor = "rgba(184, 255, 60, 0.85)",
  as: Tag = "div",
  style,
  ...rest
}) {
  const sides = ["top", "right", "bottom", "left"];
  const beams = sides.flatMap((side) =>
    Array.from({ length: beamsPerSide }, (_, i) => ({
      side,
      delay: (i * beamDuration) / beamsPerSide + (side === "right" || side === "left" ? 0.35 : 0),
      duration: beamDuration + (i % 2) * 0.6,
      pos: 18 + i * (64 / Math.max(1, beamsPerSide)),
      key: `${side}-${i}`,
    }))
  );

  return (
    <Tag className={`warp-bg ${className}`.trim()} style={style} {...rest}>
      <div className="warp-bg-grid" style={{ "--warp-grid": gridColor, "--warp-beam": beamColor }} aria-hidden="true">
        <div className="warp-bg-plane warp-bg-plane-top" />
        <div className="warp-bg-plane warp-bg-plane-bottom" />
        <div className="warp-bg-plane warp-bg-plane-left" />
        <div className="warp-bg-plane warp-bg-plane-right" />
        {beams.map((b) => (
          <span
            key={b.key}
            className={`warp-beam warp-beam-${b.side}`}
            style={{
              "--beam-delay": `${b.delay}s`,
              "--beam-duration": `${b.duration}s`,
              "--beam-pos": `${b.pos}%`,
            }}
          />
        ))}
        <div className="warp-bg-glow" />
      </div>
      <div className="warp-bg-content">{children}</div>
    </Tag>
  );
}
