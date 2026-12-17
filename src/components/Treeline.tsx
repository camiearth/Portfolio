import React, { useState } from 'react';
import { peaks, treelinePath } from '../spectrum';

function Treeline() {
  const [peak, setPeak] = useState<(typeof peaks)[number] | null>(null);

  const readPeak = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const t = (event.clientX - box.left) / box.width;
    setPeak(peaks.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)));
  };

  return (
    <div className="treeline">
      <div
        className="treeline-plot"
        onPointerMove={readPeak}
        onPointerDown={readPeak}
        onPointerLeave={() => setPeak(null)}
      >
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          role="img"
          aria-label="The infrared spectrum of alpha-pinene, drawn as a line of trees"
        >
          <path d={treelinePath} />
        </svg>
        {peak && (
          <span
            className="treeline-peak"
            style={{ left: `${peak.t * 100}%`, bottom: `${peak.height * 100}%` }}
          >
            {peak.wavenumber} cm⁻¹
          </span>
        )}
      </div>
    </div>
  );
}

export default Treeline;
