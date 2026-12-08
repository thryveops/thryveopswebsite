/** The four-point star from the homepage hero, used as a small brand mark. */
export const STAR_PATH =
  "M0,-330 C40,-120 120,-40 330,0 C120,40 40,120 0,330 C-40,120 -120,40 -330,0 C-120,-40 -40,-120 0,-330 Z";

export function StarMark({
  className = "",
  color = "currentColor",
  style,
}: {
  className?: string;
  color?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="-340 -340 680 680"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={STAR_PATH} fill={color} />
    </svg>
  );
}
