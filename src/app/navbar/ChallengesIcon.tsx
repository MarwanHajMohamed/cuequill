import { NavGlyph } from "./NavGlyph";

// Challenges nav glyph: two crossed swords.
export default function ChallengesIcon({
  className,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <NavGlyph className={className} viewBox="0 0 69 64" height="1.1em">
      {/* Sword pointing up-left */}
      <path
        d="M57.1731 5.86753L54.9407 18.6787L25.4397 49.1787C24.8429 46.4932 22.5902 44.4938 19.8528 44.22L19.4397 44.1787L44.4408 10.0611L57.1731 5.86753Z"
        fill="currentColor"
      />
      <path
        d="M15.9669 42.6783L21.4977 45.6693C22.1186 46.0051 22.6615 46.4686 23.0904 47.0293L26.6679 51.7054L24.4398 54.1783L21.9398 52.1783L13.4398 59.1783L10.9398 57.1783L15.9669 48.1783L13.4398 45.6783L15.9669 42.6783Z"
        fill="currentColor"
      />
      <circle cx="11.9397" cy="58.6787" r="3" fill="currentColor" />
      {/* Sword pointing up-right */}
      <path
        d="M12.0159 5.63077L24.3499 9.75167L50.1015 43.4772C47.357 43.6662 45.0435 45.595 44.364 48.2608L44.2614 48.6631L14.2607 18.8467L12.0159 5.63077Z"
        fill="currentColor"
      />
      <path
        d="M42.2595 51.8733L46.043 46.8512C46.4678 46.2874 47.0071 45.8199 47.6256 45.4795L52.7836 42.6406L54.896 45.2131L52.5451 47.3863L58.197 56.8365L55.846 59.0097L47.6978 52.6948L44.8484 54.8201L42.2595 51.8733Z"
        fill="currentColor"
      />
      <circle cx="57.4786" cy="58.2454" r="3" fill="currentColor" />
    </NavGlyph>
  );
}
