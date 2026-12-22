export const CSS = `
.chan-root { position:relative; display:flex; justify-content:center; align-items:flex-end; margin-left:0; padding:2px 0 4px; line-height:0; pointer-events:none; transition:margin-left .28s ease; }
/* Room for the gauge only while it is shown, so the resting row keeps no hole. */
.chan-root[data-phase="work"], .chan-root[data-phase="wait"] { margin-left:30px; }
.chan-hit { display:block; margin:0; padding:0; border:0; border-radius:12px; background:none; line-height:0; cursor:pointer; pointer-events:auto; }
.chan-hit:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.chan-art { display:block; overflow:visible; }

/* Palettes: one outfit per session, so two tabs are told apart at a glance. */
.chan-root {
  --chan-h0:#2A3572; --chan-h1:#3C4B92; --chan-h2:#5A75D0; --chan-h3:#A2C4FF;
  --chan-b0:#232C5E; --chan-b1:#3A4A8C;
  --chan-d0:#232C56; --chan-d1:#3A4780;
}
[data-outfit="abyss"] {
  --chan-h0:#17303C; --chan-h1:#1F5568; --chan-h2:#2E93A8; --chan-h3:#9FE6E8;
  --chan-b0:#14303C; --chan-b1:#245366;
  --chan-d0:#182B3A; --chan-d1:#24475C;
}
[data-outfit="ice"] {
  --chan-h0:#2A4A74; --chan-h1:#4C7FB0; --chan-h2:#93C9EA; --chan-h3:#EAF7FF;
  --chan-b0:#25405E; --chan-b1:#4A7BA6;
  --chan-d0:#23384F; --chan-d1:#46688A;
}
[data-outfit="sakura"] {
  --chan-h0:#43263F; --chan-h1:#6E3A63; --chan-h2:#B5708F; --chan-h3:#FFD5E2;
  --chan-b0:#3A2036; --chan-b1:#63375A;
  --chan-d0:#33202F; --chan-d1:#523347;
}
.chan-h0 { stop-color:var(--chan-h0); }
.chan-h1 { stop-color:var(--chan-h1); }
.chan-h2 { stop-color:var(--chan-h2); }
.chan-h3 { stop-color:var(--chan-h3); }
.chan-b0 { stop-color:var(--chan-b0); }
.chan-b1 { stop-color:var(--chan-b1); }
.chan-d0 { stop-color:var(--chan-d0); }
.chan-d1 { stop-color:var(--chan-d1); }
.chan-ink { stroke:var(--chan-h0); }

/* Depth gauge, tucked against her left side while the turn dives. */
.chan-depth {
  position:absolute; right:calc(100% + 7px); bottom:12px;
  display:flex; flex-direction:row-reverse; align-items:flex-end; gap:7px;
  opacity:0; transition:opacity .3s linear; pointer-events:none;
}
[data-phase="work"] .chan-depth,
[data-phase="wait"] .chan-depth { opacity:1; }
.chan-depth-track {
  position:relative; width:5px; height:52px; border-radius:3px; overflow:hidden;
  background:var(--dsw-alias-bg-layer-2);
  border:1px solid var(--dsw-alias-border-l1);
}
.chan-depth-fill {
  position:absolute; left:0; right:0; bottom:0;
  background:linear-gradient(to top, #6E96F5, #BFD8FF);
  transition:height .9s linear;
}
.chan-depth-tick { position:absolute; left:-1px; right:-1px; height:1px; background:rgba(255,255,255,.22); }
.chan-depth-text {
  font:600 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  color:var(--dsw-alias-label-secondary); padding-bottom:1px; white-space:nowrap;
}

/* Small notice chip, to the right of the character so the dock never reflows. */
.chan-chip {
  position:absolute; left:calc(50% + 52px); bottom:18px; max-width:min(200px, 40vw);
  padding:3px 9px; border-radius:999px;
  font:500 11px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif;
  color:var(--dsw-alias-label-secondary);
  background:var(--dsw-alias-bg-layer-2);
  border:1px solid var(--dsw-alias-border-l1);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  animation:chan-fade-in .18s ease-out both;
}

@media (max-width: 520px) { .chan-depth { display:none; } }

/* Faces: every expression is drawn, the phase picks which one is visible. */
.chan-eyes-open, .chan-eyes-closed, .chan-eyes-happy,
.chan-mouth-smile, .chan-mouth-sing { opacity:0; transition:opacity .16s linear; }
[data-phase="sleep"] .chan-eyes-closed,
[data-phase="wake"] .chan-eyes-open,
[data-phase="work"] .chan-eyes-open,
[data-phase="wait"] .chan-eyes-open,
[data-phase="cheer"] .chan-eyes-happy { opacity:1; }
[data-phase="sleep"] .chan-mouth-smile,
[data-phase="wake"] .chan-mouth-smile,
[data-phase="work"] .chan-mouth-smile,
[data-phase="wait"] .chan-mouth-smile,
[data-phase="cheer"] .chan-mouth-sing { opacity:1; }
[data-pet="on"] .chan-eyes-open { opacity:0; }
[data-pet="on"] .chan-eyes-happy { opacity:1; }
[data-pet="on"] .chan-mouth-smile { opacity:0; }
[data-pet="on"] .chan-mouth-sing { opacity:1; }

/* Body motion, one pose per phase. */
[data-phase="sleep"] .chan-body { animation:chan-breathe 3.6s ease-in-out infinite; }
[data-phase="wake"] .chan-body { animation:chan-hop .62s cubic-bezier(.3,.1,.3,1); }
[data-phase="work"] .chan-body { animation:chan-float 2.8s ease-in-out infinite; }
[data-phase="wait"] .chan-body { animation:chan-bob .9s ease-in-out infinite; }
[data-phase="cheer"] .chan-body { animation:chan-bob .55s ease-in-out infinite; }
[data-pet="on"] .chan-body { animation:chan-pop .68s cubic-bezier(.3,.1,.3,1); }

/* Fin tail and hair follow the mood. */
[data-phase="sleep"] .chan-tail { animation:chan-tail 4.4s ease-in-out infinite; }
[data-phase="work"] .chan-tail { animation:chan-tail 1.15s ease-in-out infinite; }
[data-phase="wait"] .chan-tail { animation:chan-tail 2.1s ease-in-out infinite; }
[data-phase="cheer"] .chan-tail { animation:chan-tail .7s ease-in-out infinite; }
[data-phase="work"] .chan-hairback { animation:chan-sway 4.6s ease-in-out infinite; }
[data-phase="cheer"] .chan-hairback { animation:chan-sway 1.6s ease-in-out infinite; }

/* Effects: each group belongs to a phase. */
.chan-z { fill:none; stroke:#A9BBFF; stroke-width:2.8; stroke-linecap:round; stroke-linejoin:round; }
.chan-bubble { fill:#FFFFFF; fill-opacity:.26; stroke:#E3EDFF; stroke-width:1.1; }
.chan-zzz, .chan-bubbles, .chan-notes, .chan-q, .chan-sparkles { opacity:0; transition:opacity .2s linear; }
[data-phase="sleep"] .chan-zzz { opacity:1; }
[data-phase="sleep"] .chan-z { animation:chan-drift 2.8s ease-in-out infinite; }
[data-phase="sleep"] .chan-z2 { animation-delay:.9s; }
[data-phase="sleep"] .chan-z3 { animation-delay:1.8s; }
[data-phase="work"] .chan-bubbles { opacity:1; }
[data-phase="work"] .chan-bubble { animation:chan-rise 2.6s ease-in-out infinite; }
[data-phase="work"] .chan-b2 { animation-delay:.75s; }
[data-phase="work"] .chan-b3 { animation-delay:1.5s; }
[data-phase="work"] .chan-notes,
[data-phase="cheer"] .chan-notes { opacity:1; }
[data-phase="work"] .chan-note,
[data-phase="cheer"] .chan-note { animation:chan-note 2.4s ease-in-out infinite; }
[data-phase="work"] .chan-note-b,
[data-phase="cheer"] .chan-note-b { animation-delay:.85s; }
[data-phase="wait"] .chan-q { opacity:1; animation:chan-q 1.5s ease-in-out infinite; }
[data-phase="cheer"] .chan-sparkles,
[data-pet="on"] .chan-sparkles { opacity:1; }
[data-phase="cheer"] .chan-sparkle,
[data-pet="on"] .chan-sparkle { animation:chan-sparkle 1.25s ease-in-out infinite; }
[data-phase="cheer"] .chan-sparkle-b { animation-delay:.3s; }
[data-phase="cheer"] .chan-sparkle-c { animation-delay:.6s; }
[data-phase="cheer"] .chan-sparkle-d { animation-delay:.9s; }

/* Hands: only the celebration moves them. */
[data-phase="cheer"] .chan-hand-l { animation:chan-clap-l .56s ease-in-out infinite; }
[data-phase="cheer"] .chan-hand-r { animation:chan-clap-r .56s ease-in-out infinite; }
.chan-hand-r { transition:opacity .18s linear; }
.chan-hand-up { opacity:0; transition:opacity .18s linear; }
[data-phase="wait"] .chan-hand-r { opacity:0; }
[data-phase="wait"] .chan-hand-up { opacity:1; }

@keyframes chan-breathe {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(1.5px); }
}
@keyframes chan-hop {
  0%   { transform:translateY(0); }
  30%  { transform:translateY(-5px); }
  64%  { transform:translateY(.6px); }
  100% { transform:translateY(0); }
}
@keyframes chan-float {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(-2.4px); }
}
@keyframes chan-bob {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(-1.5px); }
}
@keyframes chan-pop {
  0%   { transform:translateY(0); }
  22%  { transform:translateY(-7px); }
  44%  { transform:translateY(0); }
  62%  { transform:translateY(-2.6px); }
  82%  { transform:translateY(0); }
  100% { transform:translateY(0); }
}
@keyframes chan-sway {
  0%, 100% { transform:translateX(0); }
  50%      { transform:translateX(1.5px); }
}
@keyframes chan-tail {
  0%, 100% { transform:translateX(0); }
  50%      { transform:translateX(2.4px); }
}
@keyframes chan-drift {
  0%   { opacity:0; transform:translate(0, 5px); }
  30%  { opacity:1; }
  70%  { opacity:.8; }
  100% { opacity:0; transform:translate(4px, -8px); }
}
@keyframes chan-rise {
  0%   { opacity:0; transform:translate(0, 4px); }
  30%  { opacity:1; }
  75%  { opacity:.9; }
  100% { opacity:0; transform:translate(2px, -14px); }
}
@keyframes chan-note {
  0%   { opacity:0; transform:translate(0, 3px); }
  22%  { opacity:1; }
  62%  { opacity:1; transform:translate(2px, -5px); }
  100% { opacity:0; transform:translate(3px, -10px); }
}
@keyframes chan-q {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(-2.2px); }
}
@keyframes chan-sparkle {
  0%, 100% { opacity:0; transform:translate(0, 1.5px); }
  45%, 60% { opacity:1; transform:translate(0, -1.5px); }
}
@keyframes chan-clap-l {
  0%, 100%   { transform:translate(0, 0); }
  45%, 55%   { transform:translate(5.5px, -1px); }
}
@keyframes chan-clap-r {
  0%, 100%   { transform:translate(0, 0); }
  45%, 55%   { transform:translate(-5.5px, -1px); }
}
@keyframes chan-fade-in {
  from { opacity:0; transform:translateY(2px); }
  to   { opacity:1; transform:translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .chan-body, .chan-tail, .chan-hairback, .chan-z, .chan-bubble, .chan-note,
  .chan-q, .chan-sparkle, .chan-hand-l, .chan-hand-r, .chan-chip,
  .chan-depth-fill { animation:none; transition:none; }
  .chan-bubble, .chan-note, .chan-sparkle { opacity:0; }
}
`
