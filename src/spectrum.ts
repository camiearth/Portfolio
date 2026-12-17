import ir from './data/pinene_ir.json';

// Fingerprint region of the IR spectrum of alpha-pinene, a molecule behind the
// smell of pine forests. Drawn from high to low wavenumber, as IR spectra are.
// Data: GFN2-xTB harmonic frequencies and intensities (src/data/pinene_ir.json).
export const RANGE = { from: 1800, to: 700 };
const HALF_WIDTH = 4.5; // Lorentzian half width, in cm-1
const SAMPLES = 1100;

const bands = ir.freq_cm1.map((wavenumber, i) => ({
  wavenumber,
  intensity: ir.intensity_km_mol[i],
}));

const absorbance = (x: number) =>
  bands.reduce(
    (sum, b) => sum + b.intensity / (1 + ((x - b.wavenumber) / HALF_WIDTH) ** 2),
    0
  );

const wavenumberAt = (t: number) => RANGE.from + (RANGE.to - RANGE.from) * t;

const curve = Array.from({ length: SAMPLES + 1 }, (_, i) => {
  const t = i / SAMPLES;
  return { t, y: absorbance(wavenumberAt(t)) };
});
const highest = Math.max(...curve.map((p) => p.y));

// Filled silhouette in a 1000 x 100 box, resting on its bottom edge.
export const treelinePath =
  'M0 100 ' +
  curve
    .map((p) => `L${(p.t * 1000).toFixed(1)} ${(100 - (p.y / highest) * 92 - 4).toFixed(2)}`)
    .join(' ') +
  ' L1000 100 Z';

// The peaks a visitor can read off the treeline: local maxima of the curve.
export const peaks = curve
  .filter((p, i) => i > 0 && i < SAMPLES && p.y > curve[i - 1].y && p.y >= curve[i + 1].y)
  .filter((p) => p.y / highest > 0.12)
  .map((p) => ({
    t: p.t,
    height: (p.y / highest) * 0.92 + 0.04,
    wavenumber: Math.round(wavenumberAt(p.t)),
  }));
