// Het's TULIP research pipeline figure, redrawn in the site style (design/tokens.md › Figures).
// Every label, table value and equation is copied unchanged from the original figure; only the
// layout differs: a wide layout for desktop cards and a stacked one for tablets and phones.
// Colors come from the site's theme tokens through the .tp classes in global.css.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Mini math markup rendered as HTML inside a foreignObject, so fractions stack like the
 * original figure: \frac{a}{b}, x^{sup}_{sub} (stacked when both), \big( \big), \rm{..},
 * \bf{..}, \quad.
 */
const group = (src: string, open: number) => {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) return { inner: src.slice(open + 1, i), end: i + 1 };
  }
  throw new Error(`Unbalanced braces in ${src}`);
};

const mathHtml = (src: string): string => {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i);
    const cmd = /^\\(frac|rm|bf|big|quad)/.exec(rest);
    if (cmd) {
      i += cmd[0].length;
      if (cmd[1] === 'frac') {
        const num = group(src, i);
        const den = group(src, num.end);
        out += `<span class="fr"><span>${mathHtml(num.inner)}</span><span>${mathHtml(den.inner)}</span></span>`;
        i = den.end;
      } else if (cmd[1] === 'big') {
        out += `<span class="bp">${esc(src[i])}</span>`;
        i += 1;
      } else if (cmd[1] === 'quad') {
        out += '<span class="q"></span>';
      } else {
        const g = group(src, i);
        out += `<span class="${cmd[1]}">${mathHtml(g.inner)}</span>`;
        i = g.end;
      }
    } else if ((src[i] === '^' || src[i] === '_') && src[i + 1] === '{') {
      const first = group(src, i + 1);
      const other = src[i] === '^' ? '_' : '^';
      if (src[first.end] === other && src[first.end + 1] === '{') {
        const second = group(src, first.end + 1);
        const [sup, sub] = src[i] === '^' ? [first, second] : [second, first];
        out += `<span class="ss"><span>${mathHtml(sup.inner)}</span><span>${mathHtml(sub.inner)}</span></span>`;
        i = second.end;
      } else {
        const tag = src[i] === '^' ? 'sup' : 'sub';
        out += `<${tag}>${mathHtml(first.inner)}</${tag}>`;
        i = first.end;
      }
    } else {
      out += esc(src[i]);
      i += 1;
    }
  }
  return out;
};

const eq = (x: number, y: number, w: number, h: number, src: string, lead = '') =>
  `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="eq"><span class="eqi">${lead ? `<span class="lead">${esc(lead)}</span>` : ''}${mathHtml(src)}</span></div></foreignObject>`;

const B = 'B^{(i)}_{v,t}';
const EQ3_A = `s(${B}) = d^{(i)}_{v,t}a^{(i)}_{v,t}\\big(1 − \\frac{|c^{(i)}_{x,v,t} − 0.5|}{2}\\big)`;
const EQ3_B = `𝟙_{\\rm{valid}}(${B}), \\quad\\rm{(3)}`;
const EQ3 = `${EQ3_A} ${EQ3_B}`;
const KP = '\\bf{û}_{v,t,j} ∈ ℝ^{2},\\quad\\quad γ_{v,t,j} ∈ [0, 1].';
const DICT = '\\rm{dict(boxes, Keypoints-2d, confidences)}';
const ETA =
  'η_{t,j} = m_{t,j}γ̄_{t,j}\\frac{|𝒱_{t,j}|}{V} \\rm{exp}\\big(−\\frac{e^{2}_{t,j}}{2σ^{2}_{e}}\\big)';

interface Step {
  lines: string[];
  math?: string[];
  /** Small label before the first equation line (the original's "Then"). */
  lead?: string;
  /** Caps label beside the arrow that leads into this step. */
  cap?: string;
}

const LEFT: Step[] = [
  { lines: ['Grounding DINO (SwinT-OGC)', 'Prompt as “person”'] },
  { lines: ['Filter boxes (Geometry Based Rules-)'], math: [EQ3], lead: 'Then' },
  { lines: ['Padded patient crops (tracking)'] },
  { lines: ['Each cropped RGB, whole-body 2D - RTMW'] },
  { lines: ['Keypoints û and confidence γ'], math: [KP] },
  { lines: ['Map coordinates → full image'], math: [DICT] },
];

const RIGHT: Step[] = [
  { lines: ['Confidence γ'] },
  { lines: ['Left/right swap check ★ (can turn off)'] },
  {
    lines: ['Weighted triangulation (Eq. 5) each joint, each frame → 3D'],
    cap: 'C1: Triangulation (Sec. IV-C1)',
  },
  { lines: ['Reliability η (Eq. 6)'], math: [ETA] },
  {
    lines: ['Pick reference camera (best body γ) →', 'SAM 3D Body → starting MHR pose'],
    cap: 'C2: MHR fit (Sec. IV-C2)',
  },
  { lines: ['Fit MHR to the 65 anchors (Eqs. 7–11)', 'weighted by η, one body shape β per clip'] },
];

/** A box with centered lines; `b:` prefix makes a line bold. */
const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  lines: string[],
  cls = 'bx',
  tcls = '',
  lh = 19,
) => {
  const cx = x + w / 2;
  const top = y + h / 2 - ((lines.length - 1) * lh) / 2;
  const spans = lines
    .map(
      (l, k) =>
        `<tspan x="${cx}" dy="${k ? lh : 0}"${l.startsWith('b:') ? ' class="b"' : ''}>${esc(l.replace(/^b:/, ''))}</tspan>`,
    )
    .join('');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="${cls}"/><text x="${cx}" y="${top}" text-anchor="middle" dominant-baseline="central"${tcls ? ` class="${tcls}"` : ''}>${spans}</text>`;
};

const arrow = (d: string, id: string) => `<path d="${d}" class="ln" marker-end="url(#${id})"/>`;
const cap = (x: number, y: number, t: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" class="cap" text-anchor="${anchor}" dominant-baseline="central">${esc(t)}</text>`;
const markerDef = (id: string) =>
  `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" class="mk"/></marker></defs>`;

/** A column of steps joined by arrows; returns the drawing and where it ends. */
const column = (
  steps: Step[],
  x: number,
  w: number,
  y0: number,
  id: string,
  o: { lh: number; mathLh: number; gap: number; centerCaps?: boolean },
) => {
  let y = y0;
  const gapFor = (s: Step | undefined) => (o.centerCaps && s?.cap ? 56 : o.gap);
  let out = '';
  steps.forEach((st, i) => {
    if (i > 0) {
      const g = gapFor(st);
      const cx = x + w / 2;
      if (o.centerCaps && st.cap) {
        // Narrow layout: the label sits on the connector, centered, so it never overflows.
        out += `<path d="M${cx} ${y - g}V${y - g + 12}" class="ln"/>`;
        out += cap(cx, y - g / 2, st.cap, 'middle');
        out += arrow(`M${cx} ${y - 16}V${y - 3}`, id);
      } else {
        out += arrow(`M${cx} ${y - g}V${y - 3}`, id);
        if (st.cap) out += cap(cx + 10, y - g / 2, st.cap);
      }
    }
    const mathN = st.math?.length ?? 0;
    const h = mathN
      ? 20 + st.lines.length * o.lh + mathN * o.mathLh + 12
      : Math.max(48, 26 + st.lines.length * o.lh);
    out += box(x, y, w, h, mathN ? [] : st.lines, 'bx', '', o.lh);
    if (mathN) {
      const cx = x + w / 2;
      out += `<text x="${cx}" y="${y + 20 + o.lh / 2}" text-anchor="middle" dominant-baseline="central">${st.lines
        .map((l, k) => `<tspan x="${cx}" dy="${k ? o.lh : 0}">${esc(l)}</tspan>`)
        .join('')}</text>`;
      st.math!.forEach((m, k) => {
        const my = y + 20 + st.lines.length * o.lh + 4 + k * o.mathLh;
        out += eq(x + 8, my, w - 16, o.mathLh, m, k === 0 ? st.lead : '');
      });
    }
    y += h + gapFor(steps[i + 1]);
  });
  return { out, end: y - gapFor(undefined) };
};

const table = (x: number, y: number, c0: number, c: number, rh: number) => {
  const w = c0 + 2 * c;
  const cell = (col: number, row: number, t: string, cls = '') =>
    `<text x="${col === 0 ? x + 16 : x + c0 + (col - 1) * c + c / 2}" y="${y + row * rh + rh / 2}" dominant-baseline="central" text-anchor="${col === 0 ? 'start' : 'middle'}"${cls ? ` class="${cls}"` : ''}>${t}</text>`;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${rh * 3}" rx="10" class="tbl"/>` +
    `<path d="M${x} ${y + rh}H${x + w}M${x} ${y + 2 * rh}H${x + w}M${x + c0} ${y}V${y + 3 * rh}M${x + c0 + c} ${y}V${y + 3 * rh}" class="grid"/>` +
    cell(1, 0, '2D', 'b') +
    cell(2, 0, '3D', 'b') +
    cell(0, 1, 'Classification') +
    cell(1, 1, '0.39', 'num') +
    cell(2, 1, '0.54', 'num') +
    cell(0, 2, 'Regression') +
    cell(1, 2, '0.40', 'num') +
    cell(2, 2, '0.58', 'num')
  );
};

const MEDIAPIPE = [
  'b:Media pipe (Only Parts), No Padding,',
  'b:Confidence score as R',
  '(with Linear Regression)',
];

function wideLayout(): string {
  const id = 'tp-a';
  let g = markerDef(id);
  // Branch 1: the TULIP paper (prior work) and what it reports.
  g += `<text x="20" y="252" class="title"><tspan x="20">Parkinson’s</tspan><tspan x="20" dy="34">disease</tspan></text>`;
  g += arrow('M170 258L196 196', id) + arrow('M170 282L196 362', id);
  g += box(200, 150, 180, 90, ['b:TULIP Paper', 'b:CVPR'], 'prior');
  g += `<path d="M380 195H405V100H426" class="ln" marker-end="url(#${id})"/>`;
  g += arrow('M405 195V226H426', id);
  g += table(430, 40, 230, 100, 40);
  g += box(430, 180, 430, 92, MEDIAPIPE, 'prior');
  g += `<path d="M872 40q12 0 12 12v88q0 14 12 14q-12 0-12 14v90q0 14-12 14" class="brace"/>`;
  g += `<text x="910" y="146" class="note"><tspan x="910">It is a completely</tspan><tspan x="910" dy="26">different mechanism</tspan></text>`;
  // Branch 2: our research.
  g += box(200, 320, 180, 100, ['Original', 'Research (ours)'], 'ao', 'acc');
  g += arrow('M380 370H402', id);
  g += box(410, 320, 280, 100, ['b:Participant-specific', 'b:2D body observations'], 'stage');
  g += arrow('M690 370H712', id);
  g += box(
    720,
    320,
    245,
    100,
    ['b:Multi-view Teacher:', 'Pseudo-3D Motion', 'Supervision'],
    'ac',
    'on',
  );
  g += arrow('M965 370H987', id);
  g += box(995, 320, 165, 100, ['b:Monocular Student', 'b:3D Estimation'], 'stage');
  const o = { lh: 19, mathLh: 58, gap: 30 };
  const y0 = 476;
  g += arrow(`M550 420V444H290V${y0 - 3}`, id);
  g += arrow(`M842 420V444H875V${y0 - 3}`, id);
  const left = column(LEFT, 20, 540, y0, id, o);
  const right = column(RIGHT, 600, 550, y0, id, o);
  const h = Math.max(left.end, right.end) + 20;
  return `<svg class="tp tp-w" viewBox="0 0 1170 ${h}" aria-hidden="true">${g}${left.out}${right.out}</svg>`;
}

function narrowLayout(): string {
  const id = 'tp-an';
  const x = 20;
  const w = 300;
  const o = { lh: 18, mathLh: 50, gap: 30, centerCaps: true };
  let g = markerDef(id);
  let y = 34;
  g += `<text x="170" y="${y}" class="title" text-anchor="middle">Parkinson’s disease</text>`;
  y += 30;
  g += arrow(`M170 ${y}V${y + 24}`, id);
  y += 28;
  g += box(x, y, w, 56, ['b:TULIP Paper', 'b:CVPR'], 'prior');
  y += 56;
  g += arrow(`M170 ${y}V${y + 24}`, id);
  y += 28;
  g += table(x, y, 140, 80, 34);
  y += 102 + 12;
  g += box(x, y, w, 80, MEDIAPIPE, 'prior', '', 18);
  y += 80 + 22;
  g += `<text x="170" y="${y}" class="note" text-anchor="middle">It is a completely different mechanism</text>`;
  y += 34;
  g += box(x, y, w, 48, ['Original Research (ours)'], 'ao', 'acc');
  y += 48;
  g += arrow(`M170 ${y}V${y + 26}`, id);
  y += 30;
  g += box(x, y, w, 60, ['b:Participant-specific', 'b:2D body observations'], 'stage', '', 18);
  y += 60;
  g += arrow(`M170 ${y}V${y + 26}`, id);
  y += 30;
  const narrowLeft = LEFT.map((st) => {
    if (st.math?.[0] === EQ3)
      return { ...st, lines: ['Filter boxes (Geometry Based', 'Rules-)'], math: [EQ3_A, EQ3_B] };
    if (st.lines[0].startsWith('Each cropped'))
      return { ...st, lines: ['Each cropped RGB, whole-', 'body 2D - RTMW'] };
    return st;
  });
  const left = column(narrowLeft, x, w, y, id, o);
  g += left.out;
  y = left.end;
  g += arrow(`M170 ${y}V${y + 26}`, id);
  y += 30;
  g += box(
    x,
    y,
    w,
    72,
    ['b:Multi-view Teacher:', 'Pseudo-3D Motion', 'Supervision'],
    'ac',
    'on',
    18,
  );
  y += 72;
  g += arrow(`M170 ${y}V${y + 26}`, id);
  y += 30;
  const narrowRight = RIGHT.map((st) => {
    if (st.lines[0].startsWith('Left/right'))
      return { ...st, lines: ['Left/right swap check ★', '(can turn off)'] };
    if (st.lines[0].startsWith('Weighted'))
      return { ...st, lines: ['Weighted triangulation (Eq. 5)', 'each joint, each frame → 3D'] };
    if (st.lines[0].startsWith('Pick'))
      return {
        ...st,
        lines: ['Pick reference camera', '(best body γ) → SAM 3D Body', '→ starting MHR pose'],
      };
    if (st.lines[0].startsWith('Fit'))
      return {
        ...st,
        lines: [
          'Fit MHR to the 65 anchors',
          '(Eqs. 7–11) weighted by η,',
          'one body shape β per clip',
        ],
      };
    return st;
  });
  const right = column(narrowRight, x, w, y, id, o);
  g += right.out;
  y = right.end;
  g += arrow(`M170 ${y}V${y + 26}`, id);
  y += 30;
  g += box(x, y, w, 60, ['b:Monocular Student', 'b:3D Estimation'], 'stage', '', 18);
  y += 60 + 16;
  return `<svg class="tp tp-n" viewBox="0 0 340 ${y}" aria-hidden="true">${g}</svg>`;
}

export const tulipPipeline = {
  svg: wideLayout() + narrowLayout(),
  alt: 'Parkinson’s disease work in two branches. The TULIP paper (CVPR) uses MediaPipe on body parts with no padding and a confidence score with linear regression, a completely different mechanism; its table reports classification 0.39 (2D) and 0.54 (3D), regression 0.40 (2D) and 0.58 (3D). Our research builds participant-specific 2D body observations (Grounding DINO person boxes, geometry-based filtering with score equation 3, padded patient crops, whole-body 2D keypoints with RTMW, keypoints and confidence mapped back to the full image), then a multi-view teacher for pseudo-3D motion supervision (confidence, optional left/right swap check, weighted triangulation per joint and frame, reliability eta from equation 6, a reference camera with SAM 3D Body as the starting MHR pose, and an MHR fit to 65 anchors weighted by eta with one body shape per clip), which supervises a monocular student for 3D estimation.',
};
