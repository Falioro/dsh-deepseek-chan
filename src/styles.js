export const CSS = `
.chan-root { position:relative; display:flex; justify-content:center; align-items:flex-end; margin-left:0; padding:2px 0 4px; line-height:0; pointer-events:none; transition:margin-left .28s ease; }
/* Room for the gauge only while it is shown, so the resting row keeps no hole. */
.chan-root[data-phase="work"], .chan-root[data-phase="wait"] { margin-left:30px; }
.chan-hit { position:relative; display:block; margin:0; padding:0; border:0; border-radius:12px; background:none; line-height:0; cursor:grab; pointer-events:auto; touch-action:none; }
.chan-hit:active { cursor:grabbing; }
.chan-root[data-dragging="on"] .chan-hit { cursor:grabbing; opacity:0.25; }
.chan-root[data-dragging="on"] .chan-body { animation:chan-float 1.2s ease-in-out infinite; }
.chan-root[data-landing="normal"] .chan-body { animation:chan-land .42s cubic-bezier(.22,1,.36,1); }
.chan-root[data-landing="heavy"] .chan-body { animation:chan-heavy-land .56s cubic-bezier(.22,1,.36,1); }

/* Floating overlay positions & snap zone guides during left-click drag. */
.chan-overlay-layer { position:fixed; inset:0; pointer-events:none; z-index:40; }
.chan-floating { position:fixed; pointer-events:none; z-index:42; transition:left .22s cubic-bezier(.2,.8,.2,1), top .22s cubic-bezier(.2,.8,.2,1); }
.chan-floating[data-dragging="on"] { transition:none; z-index:50; filter:drop-shadow(0 12px 24px rgba(0,0,0,.48)); }
.chan-drop-zone {
  position:fixed; border-radius:16px;
  border:2px dashed rgba(114, 196, 250, .55);
  background:rgba(61, 144, 230, .09);
  display:flex; align-items:flex-end; justify-content:center; padding-bottom:8px;
  font:600 11px/1.2 system-ui, -apple-system, "Segoe UI", sans-serif;
  color:#A6DFFF; pointer-events:none; white-space:nowrap;
  transition:border-color .14s ease, background .14s ease, box-shadow .14s ease;
}
.chan-drop-zone[data-home="on"] { border-color:rgba(255, 213, 74, .65); background:rgba(255, 213, 74, .07); color:#FFE48A; }
.chan-drop-zone[data-hover="on"] {
  border-style:solid; border-color:var(--dsw-alias-brand-primary, #72C4FA);
  background:rgba(61, 144, 230, .22);
  box-shadow:0 0 24px rgba(77, 155, 255, .3);
}
.chan-dock-anchor { display:inline-block; width:0; height:0; overflow:hidden; pointer-events:none; }
.chan-hit:focus-visible { outline:2px solid var(--dsw-alias-brand-primary, #4D6BFE); outline-offset:2px; }
.chan-art { display:block; overflow:visible; }

/* Subtle sound-armed indicator dot (hidden when muted so resting silhouette stays pure). */
.chan-sound-dot {
  position:absolute; right:3px; bottom:3px; width:6px; height:6px; border-radius:50%;
  background:var(--chan-bow1); border:1px solid var(--chan-ink);
  opacity:0; transition:opacity .2s linear; pointer-events:none;
}
.chan-root[data-sound="on"] .chan-sound-dot { opacity:0.92; }

/* Palettes: one fully cohesive outfit per session (navy 40%, others 20%). */
.chan-root {
  --chan-ink:#1C2544;
  --chan-h0:#284685; --chan-h1:#3E6EBE; --chan-h2:#57A2E6; --chan-h3:#8DD8FB;
  --chan-h-hi:#8FC8FF;
  --chan-fin0:#263E74; --chan-fin1:#416AB2; --chan-belly:#CFE6F7;
  --chan-tail0:#2A437A; --chan-tail1:#4D7EC7;
  --chan-dress0:#1D284B; --chan-dress1:#2F4174; --chan-trim:#DEB872;
  --chan-bow0:#3E8CE2; --chan-bow1:#72C4FA; --chan-bow-dark:#2457A0;
  --chan-eye0:#172B59; --chan-eye1:#3D74D9; --chan-eye2:#A6DFFF;
  --chan-mark:#2E5BC8; --chan-frill-shade:#CDDDF2; --chan-glow:#4D7BFF; --chan-glow-op:0.18;
  --chan-z:#7FA3F5; --chan-note:#4D82EB;
  --chan-bubble-stroke:#8BB8FA; --chan-bubble-fill:#FFFFFF;
}
.chan-root[data-outfit="abyss"] {
  --chan-ink:#122932;
  --chan-h0:#16404D; --chan-h1:#216E80; --chan-h2:#36A8B8; --chan-h3:#96EEEC;
  --chan-h-hi:#8EE8EE;
  --chan-fin0:#163B48; --chan-fin1:#277082; --chan-belly:#C8EEF0;
  --chan-tail0:#184250; --chan-tail1:#2E8898;
  --chan-dress0:#132A35; --chan-dress1:#224656; --chan-trim:#DCC686;
  --chan-bow0:#2596A8; --chan-bow1:#6EE0E6; --chan-bow-dark:#186472;
  --chan-eye0:#123442; --chan-eye1:#2A8EA3; --chan-eye2:#ACF4F0;
  --chan-mark:#1F788A; --chan-frill-shade:#C7E3E6; --chan-glow:#2EB5C4;
  --chan-z:#5CC4CE; --chan-note:#2FA2B2;
  --chan-bubble-stroke:#7EDEE3;
}
.chan-root[data-outfit="ice"] {
  --chan-ink:#243854;
  --chan-h0:#3D628C; --chan-h1:#6495C7; --chan-h2:#98C6EB; --chan-h3:#E3F4FF;
  --chan-h-hi:#D8EEFF;
  --chan-fin0:#3A5E87; --chan-fin1:#6C9CCC; --chan-belly:#EAF5FD;
  --chan-tail0:#416894; --chan-tail1:#7CB0DE;
  --chan-dress0:#243957; --chan-dress1:#3E5E88; --chan-trim:#CBD9EC;
  --chan-bow0:#5E9AD6; --chan-bow1:#A0D4FC; --chan-bow-dark:#3B6FA6;
  --chan-eye0:#1F3D66; --chan-eye1:#5492D4; --chan-eye2:#D0EEFF;
  --chan-mark:#4A81BA; --chan-frill-shade:#D3E3F5; --chan-glow:#8AC4FA;
  --chan-z:#87B9EC; --chan-note:#5D98D4;
  --chan-bubble-stroke:#A7D5FA;
}
.chan-root[data-outfit="sakura"] {
  --chan-ink:#381F36;
  --chan-h0:#5C2F57; --chan-h1:#904D7D; --chan-h2:#CC7FA7; --chan-h3:#FFD8E8;
  --chan-h-hi:#FCC6DE;
  --chan-fin0:#552C52; --chan-fin1:#955582; --chan-belly:#FCE5EF;
  --chan-tail0:#61335C; --chan-tail1:#B46894;
  --chan-dress0:#382036; --chan-dress1:#5C3455; --chan-trim:#E9C486;
  --chan-bow0:#CE6496; --chan-bow1:#FFAED2; --chan-bow-dark:#913A66;
  --chan-eye0:#421E40; --chan-eye1:#AA5486; --chan-eye2:#FFD4E8;
  --chan-mark:#994A78; --chan-frill-shade:#EDD3DF; --chan-glow:#E882B4;
  --chan-z:#D487B2; --chan-note:#C45D91;
  --chan-bubble-stroke:#F2A8C9;
}

/* Circadian tide lighting: gentle ambient halo tint without timers. */
.chan-root[data-tide="dawn"] { --chan-glow:#F5B39A; --chan-glow-op:0.19; }
.chan-root[data-tide="dusk"] { --chan-glow:#E89DB0; --chan-glow-op:0.2; }
.chan-root[data-tide="night"] { --chan-glow-op:0.22; }

/* Pelagic depth zones: subtle bioluminescent progression on longer turns. */
.chan-root[data-zone="twilight"] { --chan-glow-op:0.24; }
.chan-root[data-zone="midnight"] { --chan-glow-op:0.29; }
.chan-root[data-zone="abyss"] { --chan-glow-op:0.34; }
.chan-root[data-zone="midnight"] .chan-bubble,
.chan-root[data-zone="abyss"] .chan-bubble { stroke-width:1.45; }
.chan-root[data-zone="abyss"] .chan-depth-track { box-shadow:0 0 8px var(--chan-glow); }

.chan-ink { stroke:var(--chan-ink); }
.chan-ink-fill { fill:var(--chan-ink); }
.chan-h0 { stop-color:var(--chan-h0); }
.chan-h1 { stop-color:var(--chan-h1); }
.chan-h2 { stop-color:var(--chan-h2); }
.chan-h3 { stop-color:var(--chan-h3); }
.chan-h-hi { fill:var(--chan-h-hi); }
.chan-fin0 { stop-color:var(--chan-fin0); }
.chan-fin1 { stop-color:var(--chan-fin1); }
.chan-belly { fill:var(--chan-belly); }
.chan-belly-stroke { stroke:var(--chan-belly); }
.chan-tail0 { stop-color:var(--chan-tail0); }
.chan-tail1 { stop-color:var(--chan-tail1); }
.chan-dress0 { stop-color:var(--chan-dress0); }
.chan-dress1 { stop-color:var(--chan-dress1); }
.chan-trim { stroke:var(--chan-trim); }
.chan-trim-fill { fill:var(--chan-trim); }
.chan-bow0 { fill:var(--chan-bow0); }
.chan-bow1 { fill:var(--chan-bow1); }
.chan-bow-dark { fill:var(--chan-bow-dark); }
.chan-q-stroke { stroke:var(--chan-bow0); }
.chan-eye0 { stop-color:var(--chan-eye0); }
.chan-eye1 { stop-color:var(--chan-eye1); }
.chan-eye2 { stop-color:var(--chan-eye2); }
.chan-mark { fill:var(--chan-mark); stroke:var(--chan-mark); }
.chan-frill-shade { fill:var(--chan-frill-shade); }
.chan-glow-stop { stop-color:var(--chan-glow); }
.chan-glow-center { stop-opacity:var(--chan-glow-op); }

/* Ambient detail pins (hidden unless their data flag is active). */
.chan-unread-dot { fill:var(--chan-bow1); opacity:0; pointer-events:none; transition:opacity .2s linear; }
.chan-root[data-unread="on"] .chan-unread-dot { opacity:0.9; animation:chan-pulse 2.2s ease-in-out infinite; }
.chan-bond-pin { opacity:0; transition:opacity .25s linear; }
.chan-root[data-bond="gold"] .chan-bond-pin { opacity:1; }
.chan-stall-drop { opacity:0; transition:opacity .3s linear; }
.chan-root[data-stall="on"] .chan-stall-drop { opacity:1; animation:chan-stall 2.8s ease-in-out infinite; }
.chan-root[data-stall="on"] .chan-depth-track { animation:chan-stall-glow 2.8s ease-in-out infinite; }

/* Blush intensity increases on rapid pet combos. */
.chan-blush { opacity:0.76; transition:opacity .18s linear; }
.chan-root[data-pet-tier="2"] .chan-blush,
.chan-root[data-pet-tier="3"] .chan-blush { opacity:0.96; }

/* Depth gauge: anchored to the character center so both shrink-wrapped and full-width docks work. */
.chan-depth {
  position:absolute; right:calc(50% + 55px); bottom:12px;
  display:flex; flex-direction:row-reverse; align-items:flex-end; gap:7px;
  opacity:0; transition:opacity .3s linear; pointer-events:none;
}
.chan-root[data-phase="work"] .chan-depth,
.chan-root[data-phase="wait"] .chan-depth,
.chan-root[data-phase="cheer"][data-recap="on"] .chan-depth { opacity:1; }
.chan-depth-track {
  position:relative; width:5px; height:52px; border-radius:3px; overflow:hidden;
  background:var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16));
  border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
}
.chan-depth-fill {
  position:absolute; left:0; right:0; bottom:0;
  background:linear-gradient(to top, var(--chan-bow0), var(--chan-h3));
  transition:height .9s linear;
}
.chan-depth-tick { position:absolute; left:-1px; right:-1px; height:1px; background:var(--dsw-alias-border-l1, rgba(128,128,128,.35)); }
.chan-depth-text {
  font:600 10.5px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  color:var(--dsw-alias-label-secondary, #8E96B0); padding-bottom:1px; white-space:nowrap;
}

/* Status chip (always mounted for aria-live="polite"; collapses when empty). */
.chan-chip {
  position:absolute; left:calc(50% + 52px); bottom:18px; max-width:min(190px, 38vw);
  padding:3px 9px; border-radius:999px;
  font:500 11px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif;
  color:var(--dsw-alias-label-secondary, #8E96B0);
  background:var(--dsw-alias-bg-layer-2, rgba(32,36,52,.9));
  border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  animation:chan-fade-in .18s ease-out both;
}
.chan-chip:empty { display:none; }

@media (max-width: 520px) {
  .chan-depth { display:none; }
  .chan-root[data-phase="work"], .chan-root[data-phase="wait"] { margin-left:0; }
  .chan-chip { left:50%; bottom:calc(100% + 2px); transform:translateX(-50%); max-width:min(210px, 85vw); }
}

/* Faces: every expression is drawn, the phase picks which one is visible. */
.chan-eyes-open, .chan-eyes-eat, .chan-eyes-closed, .chan-eyes-cheer, .chan-eyes-happy,
.chan-brows-calm, .chan-brows-wait, .chan-blush-eat,
.chan-mouth-smile, .chan-mouth-sleep, .chan-mouth-sing, .chan-mouth-pet,
.chan-mouth-eat {
  opacity:0; transition:opacity .16s linear;
}
.chan-root[data-phase="sleep"] .chan-eyes-closed,
.chan-root[data-phase="doze"] .chan-eyes-closed,
.chan-root[data-phase="wake"] .chan-eyes-open,
.chan-root[data-phase="work"] .chan-eyes-open,
.chan-root[data-phase="wait"] .chan-eyes-open,
.chan-root[data-phase="cheer"] .chan-eyes-cheer { opacity:1; }
.chan-root[data-phase="wake"] .chan-brows-calm,
.chan-root[data-phase="work"] .chan-brows-calm,
.chan-root[data-phase="wait"] .chan-brows-wait { opacity:1; }
.chan-root[data-phase="sleep"] .chan-mouth-sleep,
.chan-root[data-phase="doze"] .chan-mouth-sleep,
.chan-root[data-phase="wake"] .chan-mouth-smile,
.chan-root[data-phase="work"] .chan-mouth-smile,
.chan-root[data-phase="wait"] .chan-mouth-smile,
.chan-root[data-phase="cheer"] .chan-mouth-sing { opacity:1; }

/* Organic pure-CSS eye blink during work/wait (paused when petting). */
.chan-root[data-phase="work"][data-pet="off"] .chan-eyes-open,
.chan-root[data-phase="wait"][data-pet="off"] .chan-eyes-open { animation:chan-blink-open 7.3s steps(1, end) infinite; }
.chan-root[data-phase="work"][data-pet="off"] .chan-eyes-closed,
.chan-root[data-phase="wait"][data-pet="off"] .chan-eyes-closed { animation:chan-blink-closed 7.3s steps(1, end) infinite; }

.chan-root[data-pet="on"] .chan-eyes-open,
.chan-root[data-pet="on"] .chan-eyes-closed,
.chan-root[data-pet="on"] .chan-eyes-cheer,
.chan-root[data-pet="on"] .chan-brows-calm,
.chan-root[data-pet="on"] .chan-brows-wait,
.chan-root[data-pet="on"] .chan-mouth-smile,
.chan-root[data-pet="on"] .chan-mouth-sleep,
.chan-root[data-pet="on"] .chan-mouth-sing { opacity:0; animation:none; }
.chan-root[data-pet="on"] .chan-eyes-happy,
.chan-root[data-pet="on"] .chan-mouth-pet { opacity:1; }
/* Tickled tier (5+ rapid clicks): > < eyes! */
.chan-root[data-pet="on"][data-pet-tier="3"] .chan-eyes-happy { opacity:0; }
.chan-root[data-pet="on"][data-pet-tier="3"] .chan-eyes-cheer { opacity:1; }

/* Rice bowl gag at 100 m: comedically giant 10x open mouth! */
.chan-rice-btn {
  position:absolute; left:calc(50% + 48px); bottom:16px;
  padding:2px; border:0; border-radius:10px; background:none; line-height:0;
  cursor:pointer; pointer-events:auto;
  animation:chan-rice-bob 1.15s ease-in-out infinite;
  transition:transform .28s cubic-bezier(.25,.9,.35,1.2), opacity .2s linear;
}
.chan-rice-btn:focus-visible { outline:2px solid var(--dsw-alias-brand-primary, #4D6BFE); outline-offset:2px; }
.chan-rice-svg { display:block; overflow:visible; filter:drop-shadow(0 2px 5px rgba(0,0,0,.35)); }
.chan-steam { stroke:var(--chan-bubble-stroke); opacity:0.82; animation:chan-steam 1.8s ease-in-out infinite; }
.chan-steam-2 { animation-delay:.45s; }
.chan-steam-3 { animation-delay:.9s; }
.chan-root[data-eat="on"] .chan-rice-btn {
  animation:none; transform:translate(-67px, 14px); pointer-events:none;
}
.chan-root[data-eat="on"] .chan-eyes-open,
.chan-root[data-eat="on"] .chan-eyes-closed,
.chan-root[data-eat="on"] .chan-eyes-happy,
.chan-root[data-eat="on"] .chan-eyes-cheer,
.chan-root[data-eat="on"] .chan-blush,
.chan-root[data-eat="on"] .chan-brows-wait,
.chan-root[data-eat="on"] .chan-mouth-smile,
.chan-root[data-eat="on"] .chan-mouth-sleep,
.chan-root[data-eat="on"] .chan-mouth-sing,
.chan-root[data-eat="on"] .chan-mouth-pet { opacity:0 !important; animation:none !important; }
.chan-root[data-eat="on"] .chan-eyes-eat,
.chan-root[data-eat="on"] .chan-blush-eat,
.chan-root[data-eat="on"] .chan-brows-calm,
.chan-root[data-eat="on"] .chan-mouth-eat { opacity:1 !important; animation:none !important; }
.chan-root[data-eat="on"] .chan-body { animation:chan-eat-chomp .42s ease-in-out infinite; }
.chan-root[data-eat="on"] .chan-tail { animation:chan-tail .38s ease-in-out infinite; }
.chan-root[data-eat="on"] .chan-sparkles,
.chan-root[data-eat="on"] .chan-hearts,
.chan-root[data-eat="on"] .chan-rice-grains { opacity:1; }
.chan-root[data-eat="on"] .chan-sparkle { animation:chan-sparkle .9s ease-in-out infinite; }
.chan-root[data-eat="on"] .chan-heart { animation:chan-heart .7s ease-out infinite; }
.chan-grain { fill:#FFFFFF; stroke:var(--chan-ink); stroke-width:0.9; }
.chan-rice-grains, .chan-poof-bubbles, .chan-burp-jet { opacity:0; pointer-events:none; }
.chan-root[data-eat="on"] .chan-g1 { animation:chan-grain-l .62s ease-out infinite; }
.chan-root[data-eat="on"] .chan-g2 { animation:chan-grain-r .62s ease-out .12s infinite; }
.chan-root[data-eat="on"] .chan-g3 { animation:chan-grain-ul .58s ease-out .22s infinite; }
.chan-root[data-eat="on"] .chan-g4 { animation:chan-grain-ur .58s ease-out .06s infinite; }
.chan-root[data-eat="on"] .chan-g5 { animation:chan-grain-up .54s ease-out .16s infinite; }
.chan-root[data-rice="offered"] .chan-chip { bottom:58px; }
@media (max-width: 520px) {
  .chan-rice-btn { left:calc(50% + 38px); bottom:10px; }
}

/* Big Fat Fish mode (3 rice bowls fed in session): zero scale(), pure chunky SVG layers! */
.chan-shadow-fat, .chan-fat-belly, .chan-fat-cheeks { opacity:0; transition:opacity .26s ease; pointer-events:none; }
.chan-root[data-fat="on"] .chan-shadow-norm { opacity:0; }
.chan-root[data-fat="on"] .chan-shadow-fat { opacity:0.24; }
.chan-root[data-fat="on"] .chan-skirt,
.chan-root[data-fat="on"] .chan-apron,
.chan-root[data-fat="on"] .chan-bodice,
.chan-root[data-fat="on"] .chan-blush { opacity:0; }
.chan-root[data-fat="on"] .chan-fat-belly,
.chan-root[data-fat="on"] .chan-fat-cheeks { opacity:1; }
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-eyes-open,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-eyes-cheer,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-brows-calm,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-brows-wait,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-mouth-smile,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-mouth-sleep,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-mouth-sing { opacity:0; animation:none; }
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-eyes-happy,
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-mouth-pet { opacity:1; }
.chan-root[data-fat="on"][data-pet="off"][data-eat="off"] .chan-body { animation:chan-fat-breathe 4.4s ease-in-out infinite; }
.chan-root[data-fat="on"][data-pet="off"] .chan-tail { animation:chan-tail 6.1s ease-in-out infinite; }
.chan-root[data-fat="on"][data-pet="on"] .chan-body { animation:chan-fat-jiggle .56s ease-in-out; }

/* Stage transition bursts: Big Fat Fish BOING inflate & bubble-sigh deflate. */
.chan-poof, .chan-burp-b { fill:var(--chan-bubble-fill); fill-opacity:.65; stroke:var(--chan-bubble-stroke); stroke-width:1.25; }
.chan-root[data-fx="inflate"] .chan-body { animation:chan-inflate-boing .65s cubic-bezier(.22,1,.36,1) !important; }
.chan-root[data-fx="inflate"] .chan-poof-bubbles { opacity:1; }
.chan-root[data-fx="inflate"] .chan-p1 { animation:chan-poof-l .62s ease-out both; }
.chan-root[data-fx="inflate"] .chan-p2 { animation:chan-poof-r .62s ease-out both; }
.chan-root[data-fx="inflate"] .chan-p3 { animation:chan-poof-dl .62s ease-out .05s both; }
.chan-root[data-fx="inflate"] .chan-p4 { animation:chan-poof-dr .62s ease-out .05s both; }
.chan-root[data-fx="inflate"] .chan-p5 { animation:chan-poof-ul .62s ease-out .08s both; }
.chan-root[data-fx="inflate"] .chan-p6 { animation:chan-poof-ur .62s ease-out .08s both; }
.chan-root[data-fx="deflate"] .chan-body { animation:chan-deflate-hop .62s cubic-bezier(.22,1,.36,1) !important; }
.chan-root[data-fx="deflate"] .chan-burp-jet { opacity:1; }
.chan-root[data-fx="deflate"] .chan-bj1 { animation:chan-burp-rise .58s ease-out both; }
.chan-root[data-fx="deflate"] .chan-bj2 { animation:chan-burp-rise .62s ease-out .07s both; }
.chan-root[data-fx="deflate"] .chan-bj3 { animation:chan-burp-rise .64s ease-out .14s both; }

/* Body motion, prime-ratio durations so loops rarely sync robotically. */
.chan-root[data-phase="sleep"] .chan-body { animation:chan-breathe 3.7s ease-in-out infinite; }
.chan-root[data-phase="doze"] .chan-body { animation:chan-doze-settle .62s ease-out both; }
.chan-root[data-phase="wake"] .chan-body { animation:chan-hop .62s cubic-bezier(.3,.1,.3,1); }
.chan-root[data-phase="work"] .chan-body { animation:chan-float 3.1s ease-in-out infinite; }
.chan-root[data-phase="wait"] .chan-body { animation:chan-bob .9s ease-in-out infinite; }
.chan-root[data-phase="cheer"] .chan-body { animation:chan-bob .56s ease-in-out infinite; }
.chan-root[data-phase="cheer"][data-cheer="big"] .chan-body { animation:chan-bob .4s ease-in-out infinite; }
.chan-root[data-pet="on"][data-pet-alt="a"] .chan-body { animation:chan-pop-a .72s cubic-bezier(.3,.1,.3,1); }
.chan-root[data-pet="on"][data-pet-alt="b"] .chan-body { animation:chan-pop-b .72s cubic-bezier(.3,.1,.3,1); }
.chan-root[data-pet="on"][data-pet-tier="3"][data-pet-alt="a"] .chan-body { animation:chan-wiggle-a .72s ease-in-out; }
.chan-root[data-pet="on"][data-pet-tier="3"][data-pet-alt="b"] .chan-body { animation:chan-wiggle-b .72s ease-in-out; }

/* Fin tail and hair follow the mood. */
.chan-root[data-phase="sleep"] .chan-tail { animation:chan-tail 5.3s ease-in-out infinite; }
.chan-root[data-phase="doze"] .chan-tail { animation:chan-tail 3.2s ease-in-out infinite; }
.chan-root[data-phase="work"] .chan-tail { animation:chan-tail 1.3s ease-in-out infinite; }
.chan-root[data-phase="wait"] .chan-tail { animation:chan-tail 2.1s ease-in-out infinite; }
.chan-root[data-phase="cheer"] .chan-tail { animation:chan-tail .7s ease-in-out infinite; }
.chan-root[data-phase="cheer"][data-cheer="big"] .chan-tail,
.chan-root[data-pet="on"][data-pet-tier="2"] .chan-tail,
.chan-root[data-pet="on"][data-pet-tier="3"] .chan-tail { animation:chan-tail .45s ease-in-out infinite; }
.chan-root[data-phase="work"] .chan-hairback { animation:chan-sway 4.7s ease-in-out infinite; }
.chan-root[data-phase="cheer"] .chan-hairback { animation:chan-sway 1.4s ease-in-out infinite; }

/* Effects: each group belongs to a phase. */
.chan-z { fill:none; stroke:var(--chan-z); stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }
.chan-bubble { fill:var(--chan-bubble-fill); fill-opacity:.48; stroke:var(--chan-bubble-stroke); stroke-width:1.25; }
.chan-spout-drop { fill:var(--chan-bubble-fill); fill-opacity:.65; stroke:var(--chan-bubble-stroke); stroke-width:1; }
.chan-note-fill { fill:var(--chan-note); }
.chan-note-stroke { fill:none; stroke:var(--chan-note); stroke-width:1.7; stroke-linecap:round; }
.chan-spout, .chan-zzz, .chan-bubbles, .chan-notes, .chan-q, .chan-sparkles, .chan-hearts { opacity:0; transition:opacity .2s linear; }
.chan-root[data-phase="wake"] .chan-spout { opacity:1; }
.chan-root[data-phase="wake"] .chan-spout-drop { animation:chan-spout .62s ease-out both; }
.chan-root[data-phase="wake"] .chan-sd2 { animation-delay:.06s; }
.chan-root[data-phase="wake"] .chan-sd3 { animation-delay:.12s; }
.chan-root[data-phase="sleep"] .chan-zzz { opacity:1; }
.chan-root[data-phase="sleep"] .chan-z { animation:chan-drift 2.9s ease-in-out infinite; }
.chan-root[data-phase="sleep"] .chan-z2 { animation-delay:.95s; }
.chan-root[data-phase="sleep"] .chan-z3 { animation-delay:1.9s; }
.chan-root[data-phase="work"] .chan-bubbles { opacity:1; }
.chan-root[data-phase="work"] .chan-bubble { animation:chan-rise 2.9s ease-in-out infinite; }
.chan-root[data-phase="work"] .chan-b2 { animation-delay:.85s; }
.chan-root[data-phase="work"] .chan-b3 { animation-delay:1.7s; }
.chan-root[data-phase="work"] .chan-notes,
.chan-root[data-phase="cheer"] .chan-notes { opacity:1; }
.chan-root[data-phase="work"] .chan-note,
.chan-root[data-phase="cheer"] .chan-note { animation:chan-note 3.7s ease-in-out infinite; }
.chan-root[data-phase="work"] .chan-note-b,
.chan-root[data-phase="cheer"] .chan-note-b { animation-delay:1.25s; }
.chan-root[data-phase="wait"] .chan-q { opacity:1; animation:chan-q-in .24s cubic-bezier(.22,1,.36,1) both, chan-q 1.5s ease-in-out .24s infinite; }
.chan-root[data-phase="cheer"] .chan-sparkles,
.chan-root[data-pet="on"] .chan-sparkles { opacity:1; }
.chan-root[data-phase="cheer"] .chan-sparkle,
.chan-root[data-pet="on"] .chan-sparkle { animation:chan-sparkle 1.25s ease-in-out infinite; }
.chan-root[data-phase="cheer"] .chan-sparkle-b,
.chan-root[data-pet="on"] .chan-sparkle-b { animation-delay:.3s; }
.chan-root[data-phase="cheer"] .chan-sparkle-c,
.chan-root[data-pet="on"] .chan-sparkle-c { animation-delay:.6s; }
.chan-root[data-phase="cheer"] .chan-sparkle-d,
.chan-root[data-pet="on"] .chan-sparkle-d { animation-delay:.9s; }
.chan-root[data-pet="on"] .chan-hearts { opacity:1; }
.chan-root[data-pet="on"] .chan-heart { animation:chan-heart .72s ease-out infinite; }
.chan-root[data-pet="on"] .chan-heart-b { animation-delay:.16s; }

/* Hands: resting in sleep/wake/work, raised arm slides up in wait, raised cheering arms in cheer. */
.chan-arm-r, .chan-arms-rest, .chan-arms-cheer { transition:opacity .18s linear; }
.chan-hand-up { opacity:0; transform:translateY(6px); transition:opacity .18s linear, transform .24s cubic-bezier(.22,1,.36,1); }
.chan-arms-cheer { opacity:0; }
.chan-root[data-phase="wait"] .chan-arm-r { opacity:0; }
.chan-root[data-phase="wait"] .chan-hand-up { opacity:1; transform:translateY(0); }
.chan-root[data-phase="cheer"] .chan-arms-rest { opacity:0; }
.chan-root[data-phase="cheer"] .chan-arms-cheer { opacity:1; }
.chan-root[data-phase="cheer"] .chan-hand-l { animation:chan-clap-l .56s ease-in-out infinite; }
.chan-root[data-phase="cheer"] .chan-hand-r { animation:chan-clap-r .56s ease-in-out infinite; }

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
@keyframes chan-pop-a {
  0%   { transform:translateY(0); }
  22%  { transform:translateY(-7px); }
  44%  { transform:translateY(0); }
  62%  { transform:translateY(-2.6px); }
  82%  { transform:translateY(0); }
  100% { transform:translateY(0); }
}
@keyframes chan-pop-b {
  0%   { transform:translateY(0); }
  22%  { transform:translateY(-7px); }
  44%  { transform:translateY(0); }
  62%  { transform:translateY(-2.6px); }
  82%  { transform:translateY(0); }
  100% { transform:translateY(0); }
}
@keyframes chan-wiggle-a {
  0%, 100% { transform:translate(0, 0); }
  20%      { transform:translate(-2px, -4px); }
  45%      { transform:translate(2px, -2px); }
  70%      { transform:translate(-1.5px, -1px); }
}
@keyframes chan-wiggle-b {
  0%, 100% { transform:translate(0, 0); }
  20%      { transform:translate(-2px, -4px); }
  45%      { transform:translate(2px, -2px); }
  70%      { transform:translate(-1.5px, -1px); }
}
@keyframes chan-sway {
  0%, 100% { transform:translateX(0); }
  50%      { transform:translateX(1.5px); }
}
@keyframes chan-tail {
  0%, 100% { transform:translateX(0); }
  50%      { transform:translateX(2.4px); }
}
@keyframes chan-spout {
  0%   { opacity:0; transform:translateY(4px); }
  30%  { opacity:1; transform:translateY(-3px); }
  100% { opacity:0; transform:translateY(-10px); }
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
@keyframes chan-q-in {
  from { opacity:0; transform:translateY(6px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes chan-q {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(-2.2px); }
}
@keyframes chan-sparkle {
  0%, 100% { opacity:0; transform:translate(0, 1.5px); }
  45%, 60% { opacity:1; transform:translate(0, -1.5px); }
}
@keyframes chan-heart {
  0%   { opacity:0; transform:translateY(3px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translateY(-8px); }
}
@keyframes chan-clap-l {
  0%, 100%   { transform:translate(0, 0); }
  45%, 55%   { transform:translate(2.2px, -3.2px); }
}
@keyframes chan-clap-r {
  0%, 100%   { transform:translate(0, 0); }
  45%, 55%   { transform:translate(-2.2px, -3.2px); }
}
@keyframes chan-blink-open {
  0%, 94%   { opacity:1; }
  95%, 97%  { opacity:0; }
  98%, 100% { opacity:1; }
}
@keyframes chan-blink-closed {
  0%, 94%   { opacity:0; }
  95%, 97%  { opacity:1; }
  98%, 100% { opacity:0; }
}
@keyframes chan-pulse {
  0%, 100% { opacity:0.35; }
  50%      { opacity:0.95; }
}
@keyframes chan-stall {
  0%, 100% { opacity:0.55; transform:translateY(0); }
  50%      { opacity:0.95; transform:translateY(1.8px); }
}
@keyframes chan-stall-glow {
  0%, 100% { opacity:0.8; }
  50%      { opacity:1; }
}
@keyframes chan-fade-in {
  from { opacity:0; transform:translateY(2px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes chan-rice-bob {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(-3.5px); }
}
@keyframes chan-steam {
  0%   { opacity:0; transform:translateY(2px); }
  35%  { opacity:0.85; }
  100% { opacity:0; transform:translateY(-4.5px); }
}
@keyframes chan-eat-chomp {
  0%   { transform:translateY(0); }
  28%  { transform:translateY(-5.2px); }
  62%  { transform:translateY(1.2px); }
  100% { transform:translateY(0); }
}
@keyframes chan-doze-settle {
  0%   { transform:translateY(-2.2px); }
  58%  { transform:translateY(2.2px); }
  100% { transform:translateY(0); }
}
@keyframes chan-inflate-boing {
  0%   { transform:translateY(0); }
  25%  { transform:translateY(-5.5px); }
  52%  { transform:translateY(4.5px); }
  78%  { transform:translateY(-1.6px); }
  100% { transform:translateY(0); }
}
@keyframes chan-deflate-hop {
  0%   { transform:translateY(2px); }
  40%  { transform:translateY(-5px); }
  75%  { transform:translateY(.8px); }
  100% { transform:translateY(0); }
}
@keyframes chan-grain-l {
  0%   { opacity:0; transform:translate(8px, 6px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translate(-10px, -10px); }
}
@keyframes chan-grain-r {
  0%   { opacity:0; transform:translate(-8px, 6px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translate(10px, -10px); }
}
@keyframes chan-grain-ul {
  0%   { opacity:0; transform:translate(4px, 8px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translate(-6px, -14px); }
}
@keyframes chan-grain-ur {
  0%   { opacity:0; transform:translate(-4px, 8px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translate(6px, -14px); }
}
@keyframes chan-grain-up {
  0%   { opacity:0; transform:translateY(8px); }
  25%  { opacity:1; }
  100% { opacity:0; transform:translateY(-15px); }
}
@keyframes chan-poof-l  { 0% { opacity:.95; transform:translate(8px, 0); } 100% { opacity:0; transform:translate(-12px, -4px); } }
@keyframes chan-poof-r  { 0% { opacity:.95; transform:translate(-8px, 0); } 100% { opacity:0; transform:translate(12px, -4px); } }
@keyframes chan-poof-dl { 0% { opacity:.95; transform:translate(6px, -4px); } 100% { opacity:0; transform:translate(-10px, 6px); } }
@keyframes chan-poof-dr { 0% { opacity:.95; transform:translate(-6px, -4px); } 100% { opacity:0; transform:translate(10px, 6px); } }
@keyframes chan-poof-ul { 0% { opacity:.95; transform:translate(4px, 4px); } 100% { opacity:0; transform:translate(-8px, -10px); } }
@keyframes chan-poof-ur { 0% { opacity:.95; transform:translate(-4px, 4px); } 100% { opacity:0; transform:translate(8px, -10px); } }
@keyframes chan-burp-rise {
  0%   { opacity:0; transform:translate(-4px, 6px); }
  30%  { opacity:.95; }
  100% { opacity:0; transform:translate(8px, -14px); }
}
@keyframes chan-fat-breathe {
  0%, 100% { transform:translateY(0); }
  50%      { transform:translateY(2.4px); }
}
@keyframes chan-fat-jiggle {
  0%, 100% { transform:translate(0, 0); }
  25%      { transform:translate(-2px, 1.5px); }
  50%      { transform:translate(2px, -2px); }
  75%      { transform:translate(-1px, 1px); }
}
@keyframes chan-land {
  0%   { transform:translateY(-8px); }
  55%  { transform:translateY(2px); }
  80%  { transform:translateY(-1.5px); }
  100% { transform:translateY(0); }
}
@keyframes chan-heavy-land {
  0%   { transform:translateY(-10px); }
  38%  { transform:translateY(6px); }
  62%  { transform:translateY(-2.5px); }
  82%  { transform:translateY(1.2px); }
  100% { transform:translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .chan-root, .chan-depth, .chan-sound-dot, .chan-blush,
  .chan-eyes-open, .chan-eyes-eat, .chan-eyes-closed, .chan-eyes-cheer, .chan-eyes-happy,
  .chan-brows-calm, .chan-brows-wait, .chan-blush-eat,
  .chan-mouth-smile, .chan-mouth-sleep, .chan-mouth-sing, .chan-mouth-pet, .chan-mouth-eat,
  .chan-zzz, .chan-bubbles, .chan-notes, .chan-q, .chan-sparkles, .chan-hearts,
  .chan-spout, .chan-stall-drop, .chan-unread-dot, .chan-bond-pin,
  .chan-rice-btn, .chan-steam, .chan-fat-belly, .chan-fat-cheeks, .chan-shadow-fat, .chan-shadow-norm,
  .chan-rice-grains, .chan-grain, .chan-poof-bubbles, .chan-poof, .chan-burp-jet, .chan-burp-b,
  .chan-floating, .chan-drop-zone,
  .chan-arm-r, .chan-arms-rest, .chan-arms-cheer, .chan-hand-up,
  .chan-body, .chan-tail, .chan-hairback, .chan-z, .chan-bubble, .chan-note,
  .chan-q, .chan-sparkle, .chan-heart, .chan-hand-l, .chan-hand-r, .chan-chip,
  .chan-depth-fill { animation:none !important; transition:none !important; }
  /* Calm Tide parity: keep one static signifier visible per active state. */
  .chan-z2, .chan-z3, .chan-b1, .chan-b3, .chan-note,
  .chan-sparkle-a, .chan-sparkle-c, .chan-sparkle-d, .chan-heart-b, .chan-spout,
  .chan-rice-grains, .chan-poof-bubbles, .chan-burp-jet { opacity:0 !important; }
  .chan-root[data-phase="sleep"] .chan-z1,
  .chan-root[data-phase="work"] .chan-b2,
  .chan-root[data-phase="cheer"] .chan-sparkle-b,
  .chan-root[data-pet="on"] .chan-heart-a { opacity:0.85 !important; }
}
`
