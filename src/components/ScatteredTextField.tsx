import { useEffect, useMemo, useRef } from 'react';

interface ScatteredTextFieldProps {
  sourceText: string;
  seed: number;
  className?: string;
}

interface CharParticle {
  ch: string;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Shockwave {
  x: number;
  y: number;
  strength: number;
  radius: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateColumnLines(
  sourceText: string,
  seed: number,
  colIndex: number,
  maxCharsPerLine: number,
  lineCount: number,
): string[] {
  const rand = mulberry32(seed * 977 + colIndex * 131 + 17);
  const words = sourceText.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  let wordCursor = Math.floor(rand() * words.length);
  const lines: string[] = [];

  for (let i = 0; i < lineCount; i++) {
    // Occasional blank line (~12%)
    if (rand() < 0.12) {
      lines.push('');
      continue;
    }

    const targetLen = Math.max(
      12,
      Math.floor(maxCharsPerLine * (0.55 + rand() * 0.45)),
    );
    const indentSpaces = rand() < 0.36 ? Math.floor(rand() * 8) : 0;
    let raw = ' '.repeat(indentSpaces);

    while (raw.length < targetLen) {
      const w = words[wordCursor % words.length];
      wordCursor++;
      if (raw.length > indentSpaces && rand() < 0.14) {
        const gap = 6 + Math.floor(rand() * 13);
        raw += ' '.repeat(gap);
      } else if (raw.length > indentSpaces) {
        raw += ' ';
      }
      raw += w;
    }

    // Occasional truncation
    let clipped = raw.slice(0, targetLen);
    if (rand() < 0.15 && clipped.length > 10) {
      clipped = clipped.slice(0, Math.floor(clipped.length * (0.65 + rand() * 0.3)));
    }

    // 3.5% dropped characters (replaced with spaces like a damaged printout)
    let damaged = '';
    for (let c = 0; c < clipped.length; c++) {
      const ch = clipped[c];
      if (ch !== ' ' && rand() < 0.035) {
        damaged += ' ';
      } else {
        damaged += ch;
      }
    }

    lines.push(damaged);
  }

  return lines;
}

export function ScatteredTextField({
  sourceText,
  seed,
  className = '',
}: ScatteredTextFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const staticColumns = useMemo(() => {
    return [0, 1, 2, 3].map((col) =>
      generateColumnLines(sourceText, seed, col, 36, 48).join('\n'),
    );
  }, [sourceText, seed]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const staticGrid = container.querySelector('.scattered-static-grid') as HTMLElement | null;

    if (reducedMotion || !finePointer) {
      canvas.style.display = 'none';
      if (staticGrid) staticGrid.style.display = 'grid';
      return;
    }

    canvas.style.display = 'block';
    if (staticGrid) staticGrid.style.display = 'none';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: CharParticle[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isSleeping = true;
    let isVisible = true;

    const pointer = { x: -9999, y: -9999, active: false };
    const shockwaves: Shockwave[] = [];

    const FONT_SIZE = 13.26; // ~0.78rem at 17px root
    const LINE_HEIGHT = FONT_SIZE * 1.75;
    const SPRING = 0.05;
    const DAMPING = 0.84;
    const PUSH_RADIUS = 150;
    const PUSH_RADIUS_SQ = PUSH_RADIUS * PUSH_RADIUS;

    const buildParticles = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `400 ${FONT_SIZE}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = 'top';

      const cols = window.innerWidth <= 760 ? 2 : 4;
      const gap = 34; // 2rem at 17px root
      const colWidth = (width - gap * (cols - 1)) / cols;
      const charWidth = ctx.measureText('M').width || 8;
      const maxChars = Math.max(14, Math.floor(colWidth / charWidth));
      const lineCount = Math.ceil(height / LINE_HEIGHT) + 2;

      const nextParticles: CharParticle[] = [];
      for (let c = 0; c < cols; c++) {
        const colLeft = c * (colWidth + gap);
        const lines = generateColumnLines(sourceText, seed, c, maxChars, lineCount);
        for (let row = 0; row < lines.length; row++) {
          const line = lines[row];
          const y = row * LINE_HEIGHT + 8;
          if (y > height + LINE_HEIGHT) break;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === ' ') continue;
            const x = colLeft + i * charWidth;
            if (x > colLeft + colWidth) break;
            nextParticles.push({
              ch,
              homeX: x,
              homeY: y,
              x,
              y,
              vx: 0,
              vy: 0,
            });
          }
        }
      }

      particles = nextParticles;
      drawStatic();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `400 ${FONT_SIZE}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(241, 241, 238, 0.17)';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillText(p.ch, p.x, p.y);
      }
    };

    const wake = () => {
      if (!isVisible) return;
      if (isSleeping) {
        isSleeping = false;
        rafId = requestAnimationFrame(step);
      }
    };

    const step = () => {
      if (!isVisible) {
        isSleeping = true;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = `400 ${FONT_SIZE}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = 'top';

      // Decay active shockwaves
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        shockwaves[s].strength *= 0.86;
        shockwaves[s].radius += 14;
        if (shockwaves[s].strength < 0.08) {
          shockwaves.splice(s, 1);
        }
      }

      let anyMoving = shockwaves.length > 0;

      // Batch by color tier to minimize fillStyle swaps
      const tier0: CharParticle[] = [];
      const tier1: CharParticle[] = [];
      const tier2: CharParticle[] = [];
      const tier3: CharParticle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.01 && distSq < PUSH_RADIUS_SQ) {
            const dist = Math.sqrt(distSq);
            const proximity = 1 - dist / PUSH_RADIUS;
            const force = proximity * proximity * 9.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const dx = p.x - sw.x;
          const dy = p.y - sw.y;
          const rSq = sw.radius * sw.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0.01 && distSq < rSq) {
            const dist = Math.sqrt(distSq);
            const prox = 1 - dist / sw.radius;
            const force = prox * prox * sw.strength;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        const hx = p.homeX - p.x;
        const hy = p.homeY - p.y;
        p.vx = (p.vx + hx * SPRING) * DAMPING;
        p.vy = (p.vy + hy * SPRING) * DAMPING;
        p.x += p.vx;
        p.y += p.vy;

        const dispSq = (p.x - p.homeX) ** 2 + (p.y - p.homeY) ** 2;
        const velSq = p.vx * p.vx + p.vy * p.vy;

        if (dispSq > 0.04 || velSq > 0.01) {
          anyMoving = true;
        } else {
          p.x = p.homeX;
          p.y = p.homeY;
          p.vx = 0;
          p.vy = 0;
        }

        if (dispSq < 4) {
          tier0.push(p);
        } else if (dispSq < 120) {
          tier1.push(p);
        } else if (dispSq < 680) {
          tier2.push(p);
        } else {
          tier3.push(p);
        }
      }

      if (tier0.length) {
        ctx.fillStyle = 'rgba(241, 241, 238, 0.17)';
        for (let i = 0; i < tier0.length; i++) ctx.fillText(tier0[i].ch, tier0[i].x, tier0[i].y);
      }
      if (tier1.length) {
        ctx.fillStyle = 'rgba(241, 241, 238, 0.45)';
        for (let i = 0; i < tier1.length; i++) ctx.fillText(tier1[i].ch, tier1[i].x, tier1[i].y);
      }
      if (tier2.length) {
        ctx.fillStyle = 'rgba(0, 255, 31, 0.65)';
        for (let i = 0; i < tier2.length; i++) ctx.fillText(tier2[i].ch, tier2[i].x, tier2[i].y);
      }
      if (tier3.length) {
        ctx.fillStyle = '#00ff1f';
        for (let i = 0; i < tier3.length; i++) ctx.fillText(tier3[i].ch, tier3[i].x, tier3[i].y);
      }

      if (anyMoving) {
        rafId = requestAnimationFrame(step);
      } else {
        isSleeping = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      if (lx >= -PUSH_RADIUS && lx <= rect.width + PUSH_RADIUS && ly >= -PUSH_RADIUS && ly <= rect.height + PUSH_RADIUS) {
        pointer.x = lx;
        pointer.y = ly;
        pointer.active = true;
        wake();
      } else if (pointer.active) {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      if (!isVisible) return;
      const rect = container.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
        shockwaves.push({
          x: lx,
          y: ly,
          strength: 47.5, // 5x normal cursor force
          radius: 240,
        });
        wake();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (!isVisible) {
          cancelAnimationFrame(rafId);
          isSleeping = true;
        }
      },
      { threshold: 0 },
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      buildParticles();
    });
    ro.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('click', onClick, { passive: true });

    // Rebuild once fonts are ready
    buildParticles();
    document.fonts?.ready.then(() => {
      buildParticles();
    });

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
    };
  }, [sourceText, seed]);

  return (
    <div ref={containerRef} className={`scattered-field ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      <div className="scattered-static-grid" style={{ position: 'absolute', inset: 0, display: 'none' }}>
        {staticColumns.map((col, idx) => (
          <div key={idx}>{col}</div>
        ))}
      </div>
    </div>
  );
}
