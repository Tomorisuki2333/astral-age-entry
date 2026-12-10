# PROMPTS.md — how the scenes and shots were generated

Everything visual in this entry was generated for it: four scene paintings
(`scenes/`), each animated into a ten-second shot (`clips/`). The character
is original — a young star-mage with long silver-white hair, a deep indigo
hooded cloak embroidered with gold constellations, and a staff topped with a
glowing crescent-moon crystal. No real people, no borrowed footage, art,
music, logos or characters.

The soundtrack is not generated: `make-video.mjs` synthesizes it from
scratch, note by note. The same program assembles the four shots into
`video.mp4` and extracts `keyframes.jpg` from the finished video with the
exact ffmpeg commands the bounty specifies.

## Scene paintings

Shared style direction for all four: "1980s New Age airbrush fantasy
painting, vertical 9:16 portrait composition, luminous nebula colors,
chrome and crystal, soft dreamy glow, painterly detail, no text, no words,
no letters. Original character, original artwork."

1. **scene-1-opening.webp** — violet, magenta and teal. The star-mage stands
   on a shore of glowing crystal shards at the edge of an alien sea, seen
   from behind at a distance, epic scale. A huge ringed planet dominates the
   sky, a bright comet streaks across a pink and violet nebula, her cloak
   billows in a cosmic wind, stars reflect in the still water at her feet.
2. **scene-2-temple.webp** — teal, gold and violet. Floating crystal temple
   islands drift in a starry sky, waterfalls pour from their edges and
   dissolve into starlight. The star-mage crosses a narrow bridge of light
   between two islands, small against the vast temples. Twin moons, a ringed
   planet behind thin clouds.
3. **scene-3-whale.webp** — deep blue, silver and magenta. A colossal whale
   made of stars and nebula light swims through luminous clouds above a
   crystal cliff. The star-mage stands on the cliff edge reaching one hand
   up toward it as motes of light drift between them. A huge ringed planet
   fills the upper sky.
4. **scene-4-finale.webp** — rose, gold and violet. Close portrait, hood
   down, silver hair floating weightlessly, amber eyes reflecting a galaxy.
   She holds a small glowing sun between her cupped palms, its warm light
   illuminating her face from below. Dawn nebula sky, ringed planet, falling
   stars. Serene, wonder-filled expression.

## Animated shots

Each painting was animated as image-to-video, vertical 9:16, with the
direction "dreamy 1980s New Age space magic fantasy video shot, painterly,
luminous, serene and epic", plus:

1. **clip-1-opening.mp4** — very slow cinematic push-in toward the hooded
   star-mage; cloak and silver hair billow gently, the comet streaks slowly
   across the nebula, stars twinkle, crystal shore and still water shimmer,
   clouds drift.
2. **clip-2-temple.mp4** — slow drifting camera forward between the floating
   crystal temple islands; waterfalls of light pour and dissolve into
   falling stars, clouds swirl around the twin moons, the star-mage glides
   across the bridge of light.
3. **clip-3-whale.mp4** — the star-whale swims slowly through luminous
   clouds, tail sweeping gently, golden motes drift down toward the
   star-mage reaching up from the crystal cliff; very slow push-in.
4. **clip-4-finale.mp4** — very slow push-in on her face; hair floats
   weightlessly, the small sun pulses and swirls between her palms, crystal
   shards drift, falling stars streak through the dawn nebula, a gentle
   serene smile.

## Assembly

`node make-video.mjs` (Node 18+, ffmpeg/ffprobe) synthesizes the soundtrack,
upscales each shot to 1080x1920, crossfades them in story order into a
37-second `video.mp4` (H.264 + AAC), and extracts `keyframes.jpg`.
