import { NavGlyph } from "./NavGlyph";

// Challenges nav glyph: two crossed swords.
export default function ChallengesIcon({
  className,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <NavGlyph className={className} viewBox="0 0 66 67" height="1.1em">
      {/* Sword pointing up-left */}
      <path
        d="M57.6627 9.16158L54.2592 21.7125L22.073 49.364C21.7262 46.6349 19.6673 44.4364 16.9668 43.9116L16.5593 43.8324L44.5981 12.164L57.6627 9.16158Z"
        fill="currentColor"
      />
      <path
        d="M13.2392 42.019L18.4709 45.5069C19.0583 45.8985 19.556 46.4101 19.9315 47.0079L23.0628 51.9938L20.6163 54.2509L18.3112 52.029L9.2023 58.2159L6.89725 55.994L12.7324 47.4956L10.4464 44.7734L13.2392 42.019Z"
        fill="currentColor"
      />
      <circle cx="7.75471" cy="57.5801" r="3" fill="currentColor" />
      {/* Sword pointing up-right */}
      <path
        d="M8.26989 8.49435L20.8797 11.673L49.1022 43.3597C46.3798 43.7552 44.2184 45.853 43.7419 48.5625L43.67 48.9714L11.5054 21.5032L8.26989 8.49435Z"
        fill="currentColor"
      />
      <path
        d="M41.9161 52.3229L45.3099 47.0297C45.691 46.4354 46.1935 45.9285 46.7846 45.5425L51.7137 42.3225L54.0141 44.7283L51.8338 47.0727L58.1826 56.0696L56.0023 58.414L47.4009 52.7317L44.7199 55.066L41.9161 52.3229Z"
        fill="currentColor"
      />
      <circle cx="57.5726" cy="57.5292" r="3" fill="currentColor" />
    </NavGlyph>
  );
}
