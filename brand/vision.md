# Vision

> Status: draft v0.1 (Phase 1). Source of truth for what the brand means.
> Everything visual or written should be traceable back to this file.

## The 5-second read

**An engineer who shines with his own light, and makes that light worth following.**

Candidate taglines (pick one, or none, it can stay implicit):

- *Own light.*
- *Source, not reflection.*
- *Light, by origin.*

## The myth (internal, never explained literally)

The brand is built on a private story. It shapes every image and every sentence,
but it is **implied, not told**. No manifesto page, no "the Moon is a lie" copy.

**The Moon** is borrowed light. It shines only by reflecting others. It stands for
conformity: the promise that you can fit in if you shine like everyone else. It is
beautiful on the surface and rough underneath. It is also change and death: every
Moon eclipses, and its dark side, disguised as light, eventually shows.

**The Sun** is what the Moon's death reveals. It shines by itself, it is warm, and
its light lets other bodies shine.

**David's role** is a soldier of the Sun: he shows the Moon's hidden face, the
suffocation of comparing borrowed light with native light, and his work is light
over the night.

> *Melancholy in the simple, joy in the complex.*
> The easy, copied path dims you. Depth (systems, architecture, hard problems)
> is where the joy is.

## Audience (in priority order)

1. **Recruiters and hiring teams**: must leave knowing what David builds and how he thinks.
2. **Dev and open source community**: must find something worth reading, using or contributing to.
3. **AI companies**: must see someone fluent in building with and around models and agents.
4. **Students**: must see a path they could walk with their own light.

The myth must never get in the way of audience 1. Dark aesthetic, clear message.

## Values

1. **Own light (authenticity).** David's own brilliance comes first and is shown
   without false modesty. Original work over imitation.
2. **Light that spreads (generosity).** His light is shown *so that it inspires*
   others who want to shine with their own. Not "I help you shine", but
   "this is what shining by yourself looks like, and you can too".
3. **Depth (joy in the complex).** He goes where the problem is hard and stays
   until it is understood.

Priority rule: **his light first, inspiration as its consequence.**

## Differentiators (draft, to confirm)

Not projects. Projects are *proof*; differentiators are the traits that projects demonstrate,
so the brand outlives any single one of them.

| Trait | What it means | Proof today (replaceable) |
|---|---|---|
| Systems thinker | Architecture, DDD, designs that hold under complexity | DroneSwarm, mystash (DDD + hexagonal), Syntra |
| Builds with agents | Agentic engineering, AI as a working material | Eclipse (formerly Aigis), DroneSwarm (multi-agent coordination) |
| Lights up communities | Organizes, teaches, makes others start | SalmorejoTech 2027 (30+ volunteers), Free Software Lab workshops |
| Solves real problems | Passion for projects that fix something in real life, across domains: systems, robotics, AI agents, whatever the problem needs | DroneSwarm, Eclipse, next: an AI-flown drone that talks |

## Aesthetic direction

- **Black, white and one red.** No other color.
  - **Eclipse red `#6B1F17`** (sampled from the reference *Aletune, Scars on the Network*).
    A Moon in total eclipse turns red: the moment the borrowed light dies and the
    truth shows. Use it sparingly, for details (marks, links, small labels, strokes),
    never as a large area. On white it contrasts well (usable for small text);
    on black it barely reads, so avoid it there.
  - **One guest.** A project with its own brand may bring one colour of it into its own piece,
    and nowhere else. Today only Techie does: its red marks the most urgent star of its galaxy
    (`tokens.json` → `guest`).
- **Light by default, dark where it is cold.** Most of the site lives in the day:
  wide white/light spaces (the Sun, own light), black line art on top, red in the
  details. Large dark spaces are reserved for sections with a colder connotation
  (the night, the Moon's hidden face, introspective or melancholic pieces), where
  white becomes the sharp, bright detail.
- **Abstract line art.** Thin strokes, stippling, hatching. Forms of the Moon
  (dotted, reflected, textured) and the Sun (radiating, emitted, sharp).
- **Machine and human.** References mix organic figures with mechanical detail:
  the engineer's craft as part of the self.
- **Interface as ornament.** Small mono labels, dates, data bars, grids (Vercel,
  Japanese editorial layouts). Precision against emptiness.
- **Textured day.** Light surfaces carry a quiet texture: paper grain everywhere,
  manga screentone fading from one corner (on the web it swells under the pointer and settles back), faint ink strokes behind the hero art.
  Section titles stand alone, with no texture beside them. Texture never crosses text.
- **Orbit (the one pointer motion).** On the web, the hero eclipse leans toward the
  cursor and the light escapes on the other side. A small moon orbits the cursor; when
  the cursor rests it closes into a tiny eclipse with the red rim on the escaping edge.
  Each hero, page head and section head has a dock right after its title (after the label in the hero): touch
  it with the moon and the moon stays there; pass over it again to pick it up. The moon
  remembers where it was left across pages. Off with reduced motion and on touch. It
  never hides the cursor and never covers text (over text it shrinks to a dot). Apart from the
  screentone, the liquid edges and the night of the Work list, no other cursor effects. Values in `tokens.json` → `motion`.
- **Liquid edges.** Where a white band meets a black one, the edge is the surface of a liquid. When
  the pointer crosses it, the colour it leaves swells after it into the next band and settles
  back; the red rule bends with it. It never reaches words or buttons, and it is off with
  reduced motion. On touch it answers the scroll. Values in `tokens.json` → `motion.wave`.
- **Night soaks the list.** On the Work page, everything from the line that opens the list to the project
  under the pointer turns black, and stays black on the way down. On the way up the black sticks to
  the rows it leaves and peels off in patches. Words change colour where the edge crosses them, and the
  screentone goes on in white. With reduced motion it changes in one step. On touch it answers the
  scroll. Values in `tokens.json` → `motion.soak`.
- **Everything answers.** Whatever can be pressed moves softly under the pointer. A block that
  leads somewhere is a link from edge to edge: a small moon slides in from the left and the
  title makes room for it. Buttons fill like an eclipse, a disk that enters by the side the
  pointer came from and leaves by the side it goes out. One speed and one curve for all of it:
  `tokens.json` → `motion.hover`. A block that leads nowhere never pretends to be a link.
- **The work shows itself.** Prefer a working piece of a project (the DroneSwarm simulation,
  Techie's galaxy, mystash's commits) to a drawing about it. Never a mock-up presented as the real thing.
- **Chosen direction: D2, Source × Eclipse.** Vercel-like grid and Geist type,
  Instrument Serif italic for one key phrase, eclipse mark with a red rim.
  Values live in `brand/tokens.json`; marks in `brand/assets/`.
- **Primary web reference:** vercel.com (grid, clean sans + mono, restraint; its light mode is the closer match now).
  Secondary for type mixing and space: yeezy.com, dontoliver.com, northgarden.com/work,
  showstudio.com.

## Things the brand is not

Guru, corporate, emo, edgy for its own sake, ironic by default, self-pitying.
