import { useState } from "react";
import { RainbowIcon } from "./icons";

// The Rainbow Passage — the standard read-aloud script for voice work. It's
// phonetically balanced (varied vowels for resonance/weight, natural phrase
// endings for the register analysis), so it gives the analyzer consistent,
// comparable material take-to-take. Paragraph 1 is the usual ~30s read; the
// rest is here for a longer sample when you want one.
const PARAGRAPHS = [
  `When the sunlight strikes raindrops in the air, they act as a prism and form a rainbow. The rainbow is a division of white light into many beautiful colors. These take the shape of a long round arch, with its path high above, and its two ends apparently beyond the horizon. There is, according to legend, a boiling pot of gold at one end. People look, but no one ever finds it. When a man looks for something beyond his reach, his friends say he is looking for the pot of gold at the end of the rainbow.`,
  `Throughout the centuries people have explained the rainbow in various ways. Some have accepted it as a miracle without physical explanation. To the Hebrews it was a token that there would be no more universal floods. The Greeks used to imagine that it was a sign from the gods to foretell war or heavy rain. The Norsemen considered the rainbow as a bridge over which the gods passed from earth to their home in the sky.`,
  `Others have tried to explain the phenomenon physically. Aristotle thought that the rainbow was caused by reflection of the sun's rays by the rain. Since then physicists have found that it is not reflection, but refraction by the raindrops which causes the rainbows. Many complicated ideas about the rainbow have been formed. The difference in the rainbow depends considerably upon the size of the drops, and the width of the colored band increases as the size of the drops increases.`,
];

interface ReadingPassageProps {
  /** open on first paint — true before any recordings exist (you're about to record). */
  defaultOpen?: boolean;
}

export function ReadingPassage({ defaultOpen = false }: ReadingPassageProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [showAll, setShowAll] = useState(false);

  return (
    <section>
      <h2 className="section-title">
        <RainbowIcon /> Read-along
        <span style={{ fontSize: 12, fontWeight: 400, color: "var(--ink-soft)" }}>
          · the Rainbow Passage to record yourself reading
        </span>
        <button
          type="button"
          className="passage-toggle"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "hide ▴" : "show ▾"}
        </button>
      </h2>

      {open && (
        <div className="passage">
          <p className="passage-hint">
            🌈 read this aloud while you record — it's full of varied vowels and
            natural phrase endings, which gives the analyzer rich, comparable
            material every take. Paragraph one is a comfy ~30 seconds. 💕
          </p>

          <p className="passage-text">{PARAGRAPHS[0]}</p>

          {showAll &&
            PARAGRAPHS.slice(1).map((para, i) => (
              <p className="passage-text" key={i}>
                {para}
              </p>
            ))}

          <button
            type="button"
            className="passage-more"
            onClick={() => setShowAll((s) => !s)}
          >
            {showAll ? "just paragraph one ▴" : "show the full passage ▾"}
          </button>
        </div>
      )}
    </section>
  );
}
