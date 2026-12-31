import { useMemo } from 'react';

interface EmberParticle {
  id: number;
  left: string;
  delay: string;
  duration: string;
  size: number;
}

export function EmberBackdrop({ count = 42 }: { count?: number }) {
  const particles = useMemo<EmberParticle[]>(() => {
    return Array.from({ length: count }, (_, idx) => {
      // Deterministic pseudo-random distribution so hydration/renders stay stable
      const seed1 = ((idx * 37 + 13) % 100) + ((idx % 7) * 0.13);
      const seed2 = ((idx * 53 + 29) % 90) / 10;
      const seed3 = 7 + ((idx * 19) % 5);
      return {
        id: idx,
        left: `${Math.min(99, seed1).toFixed(2)}%`,
        delay: `-${seed2.toFixed(2)}s`,
        duration: `${seed3}s`,
        size: idx % 5 === 0 ? 3 : 2,
      };
    });
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="animate-ember absolute bottom-[-8px] rounded-full bg-[#ff6666] shadow-[0_0_6px_#ff0000]"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
