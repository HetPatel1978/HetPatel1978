// Hand-drawn SVG architecture diagrams for featured projects, keyed by project id.
// Each part is wrapped in a step (.st, --i = order) so it can draw in once on scroll.
// Labels only restate facts already on the project card; no metrics beyond the card's result.

const marker = (id: string) =>
  `<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" class="mk"/></marker></defs>`;

const box = (
  i: number,
  x: number,
  y: number,
  w: number,
  h: number,
  lines: string[],
  cls = 'bx',
) => {
  const tcls = cls === 'ac' ? ' class="on"' : '';
  const cy = y + h / 2 - ((lines.length - 1) * 16) / 2;
  const spans = lines
    .map((l, k) => `<tspan x="${x + w / 2}" dy="${k ? 16 : 0}">${l}</tspan>`)
    .join('');
  return `<g class="st" style="--i:${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${cls}"/><text x="${x + w / 2}" y="${cy}" text-anchor="middle" dominant-baseline="central"${tcls}>${spans}</text></g>`;
};

const arrow = (i: number, d: string, id: string, both = false) =>
  `<path d="${d}" pathLength="1" class="ln st draw" style="--i:${i}" marker-end="url(#${id})"${both ? ` marker-start="url(#${id})"` : ''}/>`;

const label = (i: number, x: number, y: number, t: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" class="cap st" style="--i:${i}" text-anchor="${anchor}">${t}</text>`;

// Wide layout (400 units) for tablets and desktops; narrow stacked layout (260 units) under
// 600px, so labels stay readable on phones instead of shrinking with the drawing.
const svg = (body: string) =>
  `<svg class="dg dg-w" viewBox="0 0 400 220" aria-hidden="true">${body}</svg>`;
const narrow = (h: number, body: string) =>
  `<svg class="dg dg-n" viewBox="0 0 260 ${h}" aria-hidden="true">${body}</svg>`;

const nhtsa = svg(`${marker('dg-m1')}
${label(0, 12, 30, 'SOURCE')}${label(1, 112, 30, 'UNITY CATALOG')}${label(2, 212, 30, 'EMBEDDINGS')}${label(3, 312, 30, 'REASONING')}
${box(0, 12, 40, 80, 50, ['NHTSA', 'complaints'])}
${arrow(1, 'M92 65H110', 'dg-m1')}
${box(1, 112, 40, 80, 50, ['Spark +', 'Delta Lake'])}
${arrow(2, 'M192 65H210', 'dg-m1')}
${box(2, 212, 40, 80, 50, ['Vector', 'Search'])}
${arrow(3, 'M294 65H310', 'dg-m1', true)}
${box(3, 312, 40, 80, 50, ['LangGraph', 'agent'], 'ac')}
${arrow(4, 'M352 90V146', 'dg-m1')}
${box(5, 232, 148, 160, 46, ['Emerging defect', 'signals'], 'ao')}
<g class="st" style="--i:4"><rect x="12" y="148" width="180" height="46" rx="8" class="dash"/><text x="102" y="171" text-anchor="middle" dominant-baseline="central">MLflow tracking</text></g>
${arrow(5, 'M102 148V92', 'dg-m1')}`);

const nhtsaNarrow = narrow(
  306,
  `${marker('dg-n1')}
<g class="st" style="--i:4"><rect x="140" y="8" width="110" height="42" rx="8" class="dash"/><text x="195" y="29" text-anchor="middle" dominant-baseline="central"><tspan x="195" dy="-8">MLflow</tspan><tspan x="195" dy="16">tracking</tspan></text></g>
${arrow(5, 'M246 50V76', 'dg-n1')}
${label(0, 10, 70, 'SOURCE')}${label(1, 140, 70, 'UNITY CATALOG')}
${box(0, 10, 78, 110, 48, ['NHTSA', 'complaints'])}
${arrow(1, 'M120 102H138', 'dg-n1')}
${box(1, 140, 78, 110, 48, ['Spark +', 'Delta Lake'])}
${arrow(2, 'M240 126V172', 'dg-n1')}
${label(3, 10, 166, 'REASONING')}${label(2, 140, 166, 'EMBEDDINGS')}
${box(2, 140, 174, 110, 48, ['Vector', 'Search'])}
${arrow(3, 'M122 198H138', 'dg-n1', true)}
${box(3, 10, 174, 110, 48, ['LangGraph', 'agent'], 'ac')}
${arrow(4, 'M65 222V250', 'dg-n1')}
${box(5, 10, 252, 240, 44, ['Emerging defect signals'], 'ao')}`,
);

const tulipNarrow = narrow(
  318,
  `${marker('dg-n2')}
${label(0, 10, 20, 'INPUT')}
${box(0, 10, 28, 240, 44, ['Single-camera video'])}
${arrow(1, 'M130 72V116', 'dg-n2')}
${label(1, 10, 110, 'MODEL')}
${box(1, 10, 118, 240, 44, ['3D motion analysis'], 'ac')}
${arrow(2, 'M130 162V206', 'dg-n2')}
${label(2, 10, 200, 'OUTPUT')}
${box(2, 10, 208, 240, 44, ['Motor assessment'], 'ao')}
${label(3, 130, 284, "PARKINSON'S DISEASE", 'middle')}${label(3, 130, 302, 'PAPER IN PREPARATION', 'middle')}`,
);

const tulip = svg(`${marker('dg-m2')}
${label(0, 12, 62, 'INPUT')}${label(1, 146, 62, 'MODEL')}${label(2, 280, 62, 'OUTPUT')}
${box(0, 12, 72, 112, 60, ['Single-camera', 'video'])}
${arrow(1, 'M124 102H144', 'dg-m2')}
${box(1, 146, 72, 112, 60, ['3D motion', 'analysis'], 'ac')}
${arrow(2, 'M258 102H278', 'dg-m2')}
${box(2, 280, 72, 108, 60, ['Motor', 'assessment'], 'ao')}
${label(3, 200, 170, "PARKINSON'S DISEASE · PAPER IN PREPARATION", 'middle')}`);

const ring = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  const x = (100 + 68 * Math.cos(a)).toFixed(1);
  const y = (104 + 68 * Math.sin(a)).toFixed(1);
  return `<g class="st" style="--i:${1 + i * 0.4}"><circle cx="${x}" cy="${y}" r="13" class="ac"/><text x="${x}" y="${y}" class="on sm" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
}).join('');

const tokenforge = svg(`${marker('dg-m3')}
<g class="st" style="--i:0"><circle cx="100" cy="104" r="68" class="orbit"/></g>
<g class="st" style="--i:0"><circle cx="100" cy="104" r="34" class="bx"/><text x="100" y="96" text-anchor="middle" dominant-baseline="central"><tspan x="100">SLM</tspan><tspan x="100" dy="16">kernel</tspan></text></g>
${ring}
${label(3, 100, 204, '6 AGENTS', 'middle')}
${box(4, 236, 22, 150, 46, ['Benchmark'])}
${arrow(4, 'M170 66L234 48', 'dg-m3')}
${label(4, 196, 44, 'REWRITE', 'middle')}
${arrow(5, 'M311 68V108', 'dg-m3')}
${label(5, 318, 92, 'RESULTS')}
${box(5, 236, 110, 150, 50, ['MongoDB Atlas', 'vector memory'])}
${arrow(6, 'M236 140L172 136', 'dg-m3')}
${label(6, 204, 158, 'PAST RUNS', 'middle')}
<text x="311" y="194" text-anchor="middle" class="acc big st" style="--i:7">≈7.8× faster</text>`);

// Narrow TokenForge: agents numbered clockwise from the right, so agent 2 (rewrite) and agent 3
// (reads past runs) sit at the bottom next to the boxes, as in the wide layout.
const ringNarrow = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i;
  const x = (130 + 64 * Math.cos(a)).toFixed(1);
  const y = (92 + 64 * Math.sin(a)).toFixed(1);
  return `<g class="st" style="--i:${1 + i * 0.4}"><circle cx="${x}" cy="${y}" r="13" class="ac"/><text x="${x}" y="${y}" class="on sm" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
}).join('');

const tokenforgeNarrow = narrow(
  370,
  `${marker('dg-n3')}
<g class="st" style="--i:0"><circle cx="130" cy="92" r="64" class="orbit"/></g>
<g class="st" style="--i:0"><circle cx="130" cy="92" r="32" class="bx"/><text x="130" y="84" text-anchor="middle" dominant-baseline="central"><tspan x="130">SLM</tspan><tspan x="130" dy="16">kernel</tspan></text></g>
${ringNarrow}
${label(3, 10, 20, '6 AGENTS')}
${arrow(4, 'M168 158L186 194', 'dg-n3')}
${label(4, 196, 178, 'REWRITE')}
${box(4, 90, 196, 160, 44, ['Benchmark'])}
${arrow(5, 'M170 240V274', 'dg-n3')}
${label(5, 178, 262, 'RESULTS')}
${box(5, 90, 276, 160, 50, ['MongoDB Atlas', 'vector memory'])}
${arrow(6, 'M90 301H30V147H83', 'dg-n3')}
${label(6, 36, 182, 'PAST RUNS')}
<text x="170" y="356" text-anchor="middle" class="acc big st" style="--i:7">≈7.8× faster</text>`,
);

// ── Research page: one diagram per paper, drawn from the paper's own method section and
// redrawn in the site style (no figures copied). Wide layouts are 860 units, narrow 260. ──
const wide = (h: number, body: string) =>
  `<svg class="dg dg-w dg-r" viewBox="0 0 860 ${h}" aria-hidden="true">${body}</svg>`;

interface Step {
  label: string;
  text: string;
  cls?: string;
}

// Narrow stack: caps label, a full-width box, an arrow down to the next step.
const stack = (id: string, steps: Step[], foot: string[] = []) => {
  const pitch = 80;
  let body = marker(id);
  steps.forEach((st, i) => {
    const y = 18 + i * pitch;
    body += label(i, 10, y, st.label) + box(i, 10, y + 8, 240, 42, [st.text], st.cls);
    if (i < steps.length - 1) body += arrow(i + 1, `M130 ${y + 50}V${y + pitch + 6}`, id);
  });
  const end = 18 + (steps.length - 1) * pitch + 50;
  foot.forEach((t, k) => {
    body += label(steps.length, 130, end + 30 + k * 18, t, 'middle');
  });
  return narrow(end + (foot.length ? 30 + foot.length * 18 : 12), body);
};

// A row of equal boxes left to right, with a caps label above each.
const row = (id: string, y: number, x0: number, w: number, gap: number, steps: Step[]) =>
  steps
    .map((st, i) => {
      const x = x0 + i * (w + gap);
      const lines = st.text.split('|');
      return (
        label(i, x, y - 10, st.label) +
        box(i, x, y, w, 60, lines, st.cls) +
        (i < steps.length - 1 ? arrow(i + 1, `M${x + w} ${y + 30}H${x + w + gap - 2}`, id) : '')
      );
    })
    .join('');

const isroSteps: Step[] = [
  { label: 'INPUT', text: 'Newspaper sections|scanned notebooks' },
  { label: 'SEGMENT', text: 'Section|segmentation' },
  { label: 'READ', text: 'Transformer|OCR' },
  { label: 'EXTRACT', text: 'Transformer NLP|extraction', cls: 'ac' },
  { label: 'OUTPUT', text: 'Key|information', cls: 'ao' },
];
const isro = wide(
  196,
  `${marker('dg-r1')}
<g class="st" style="--i:0"><rect x="6" y="14" width="848" height="172" rx="12" class="dash"/></g>
${label(0, 24, 42, 'ON-PREMISE NETWORK · NO DOCUMENT LEAVES IT')}
${row(
  'dg-r1',
  86,
  24,
  150,
  18,
  isroSteps.map((st, i) => (i === 0 ? { ...st, text: 'Newspapers,|notebooks' } : st)),
)}`,
);
const isroNarrow = stack(
  'dg-rn1',
  isroSteps
    .map((st) => ({ ...st, text: st.text.replace('|', ' ') }))
    .map((st, i) => (i === 0 ? { ...st, text: 'Newspapers, notebooks' } : st)),
  ['ON-PREMISE NETWORK', 'NO DOCUMENT LEAVES IT'],
);

const retrievalSteps: Step[] = [
  { label: 'QUERY', text: 'Query|image' },
  { label: 'PREPROCESS', text: 'Split RGB|channels' },
  { label: 'FEATURES', text: 'ResNet-50|features' },
  { label: 'REDUCE', text: 'PCA / LDA|reduction' },
  { label: 'CLASSIFY', text: 'SVM (RBF)|predicts label', cls: 'ac' },
  { label: 'RETRIEVE', text: 'Top 5 nearest|images', cls: 'ao' },
];
const thumbs = (x: number, y: number, size: number, gap: number) =>
  `<g class="st" style="--i:6">${Array.from(
    { length: 5 },
    (_, i) =>
      `<rect x="${x + i * (size + gap)}" y="${y}" width="${size}" height="${size}" rx="3" class="ao"/>`,
  ).join('')}</g>`;
const retrieval = wide(
  176,
  `${marker('dg-r2')}
${row('dg-r2', 34, 4, 126, 20, retrievalSteps)}
${thumbs(746, 108, 14, 5)}
${label(7, 430, 162, 'TRAINED AND TESTED ON CIFAR-10', 'middle')}`,
);
const retrievalNarrow = stack(
  'dg-rn2',
  retrievalSteps.map((st) => ({ ...st, text: st.text.replace('|', ' ') })),
  ['TRAINED AND TESTED ON CIFAR-10'],
);

const dnaWrite: Step[] = [
  { label: 'DATA', text: 'Binary|data' },
  { label: 'ENCODE', text: 'Transformer encoding|bits → A, C, G, T' },
  { label: 'STORE', text: 'DNA synthesis|and storage' },
  { label: 'NOISE', text: 'Substitutions, insertions,|deletions', cls: 'dash' },
];
const dnaRead: Step[] = [
  { label: 'RETRIEVE', text: 'Recovered|data', cls: 'ao' },
  { label: 'INDEX', text: 'k-mer vector index|(FAISS)' },
  { label: 'CORRECT', text: 'Neural error|correction', cls: 'ac' },
  { label: 'READ', text: 'Sequencing|(noisy reads)' },
];
// Two rows of four: the top row runs left to right, turns down, and the bottom row
// (given left to right) runs back right to left. Same frame as the DNA figure.
const loop = (id: string, top: Step[], bottom: Step[]) =>
  wide(
    236,
    `${marker(id)}
${row(id, 34, 4, 196, 22, top)}
${arrow(5, 'M758 94V150', id)}
${bottom
  .map((st, i) => {
    const x = 4 + i * 218;
    return label(8 - i, x, 146, st.label) + box(8 - i, x, 156, 196, 60, st.text.split('|'), st.cls);
  })
  .join('')}
${[0, 1, 2].map((i) => arrow(9 - i, `M${4 + (i + 1) * 218} 186H${4 + i * 218 + 198}`, id)).join('')}`,
  );
const dna = loop('dg-r3', dnaWrite, dnaRead);
const dnaNarrow = stack('dg-rn3', [
  ...dnaWrite
    .map((st) => ({ ...st, text: st.text.replace('|', ' ') }))
    .map((st, i) =>
      i === 1
        ? { ...st, text: 'Transformer encoding' }
        : i === 3
          ? { ...st, text: 'Noise: sub., ins., del.' }
          : st,
    ),
  ...[...dnaRead].reverse().map((st) => ({ ...st, text: st.text.replace('|', ' ') })),
]);

const tulipTop: Step[] = [
  { label: 'DETECT', text: 'Grounding DINO|“person” prompt' },
  { label: 'FILTER', text: 'Filter boxes|geometry-based rules' },
  { label: '2D POSE', text: 'RTMW whole-body|2D keypoints' },
  { label: 'TEACHER', text: 'Multi-view teacher|weighted triangulation' },
];
const tulipBottom: Step[] = [
  { label: 'OUTPUT', text: '3D|estimation', cls: 'ao' },
  { label: 'STUDENT', text: 'Monocular student|one RGB video', cls: 'ac' },
  { label: 'FIT', text: 'MHR body-model|fit' },
  { label: 'WEIGHT', text: 'Per-joint|reliability' },
];
const tulipResearch = loop('dg-r4', tulipTop, tulipBottom);
// Phones: the caps label carries part of the meaning, so long boxes get a shorter line.
const tulipShort: Record<string, string> = {
  FILTER: 'Geometry-based box filter',
  TEACHER: 'Weighted triangulation',
  STUDENT: 'Monocular student',
};
const tulipResearchNarrow = stack(
  'dg-rn4',
  [...tulipTop, ...[...tulipBottom].reverse()].map((st) => ({
    ...st,
    text: tulipShort[st.label] ?? st.text.replace('|', ' '),
  })),
);

export interface Diagram {
  svg: string;
  /** Text alternative for the whole figure. */
  alt: string;
}

export const diagrams: Record<string, Diagram> = {
  'nhtsa-defect-signal-agent': {
    svg: nhtsa + nhtsaNarrow,
    alt: 'Architecture: NHTSA complaints flow through Spark and Delta Lake into Vector Search, which a LangGraph agent queries to flag emerging defect signals. MLflow tracks the pipeline.',
  },
  'tulip-monocular-pipeline': {
    svg: tulip + tulipNarrow,
    alt: 'Flow: a single-camera video goes into a 3D motion analysis model, which produces a motor assessment for Parkinson’s disease.',
  },
  // Research page: the main flow of Het's TULIP pipeline at the same scale as the other papers.
  'monocular-3d-parkinsons': {
    svg: tulipResearch + tulipResearchNarrow,
    alt: 'Pipeline: Grounding DINO detects the person, geometry-based rules filter the boxes, and RTMW gives whole-body 2D keypoints. A multi-view teacher triangulates each joint with weights, scores per-joint reliability and fits the MHR body model; that supervision trains a monocular student that gives 3D estimation from one RGB video.',
  },
  tokenforge: {
    svg: tokenforge + tokenforgeNarrow,
    alt: 'Loop: six agents rewrite a small language model kernel, a benchmark scores each rewrite, and results go to MongoDB Atlas vector memory that the agents consult on later runs.',
  },
  'isro-ocr-nlp': {
    svg: isro + isroNarrow,
    alt: 'Pipeline, all inside the on-premise network: newspaper sections and scanned notebooks are segmented, read with transformer OCR, and transformer NLP extracts the key information.',
  },
  'image-retrieval-cnn': {
    svg: retrieval + retrievalNarrow,
    alt: 'Pipeline: a query image is split into RGB channels, ResNet-50 extracts features, PCA or LDA reduces them, an SVM with an RBF kernel predicts the label, and the five nearest images are returned. Trained and tested on CIFAR-10.',
  },
  'dna-data-storage': {
    svg: dna + dnaNarrow,
    alt: 'Write path: binary data is transformer-encoded into A, C, G, T, synthesized and stored as DNA, where substitutions, insertions and deletions occur. Read path: sequencing gives noisy reads, a neural model corrects errors, and a k-mer vector index (FAISS) retrieves the recovered data.',
  },
};
