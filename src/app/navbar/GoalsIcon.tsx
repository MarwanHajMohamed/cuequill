import { NavGlyph } from "./NavGlyph";

// Goals nav glyph: a bullseye - two rings and a centre dot.
export default function GoalsIcon({
  className,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <NavGlyph className={className} viewBox="0 0 64 64" height="1.1em">
      <circle cx="32" cy="32" r="28" strokeWidth="8" stroke="currentColor" />
      <circle cx="32" cy="32" r="15" strokeWidth="8" stroke="currentColor" />
      <circle cx="32" cy="32" r="6" fill="currentColor" />
    </NavGlyph>
  );
}
