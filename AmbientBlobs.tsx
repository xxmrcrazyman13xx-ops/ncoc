interface AmbientBlobsProps {
  variant?: 'hero' | 'light' | 'band';
}

export function AmbientBlobs({ variant = 'light' }: AmbientBlobsProps) {
  if (variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none z-[1]"
      >
        <span
          className="ambient-blob ambient-drift-a -top-20 -left-16 w-72 h-72"
          style={{ background: 'var(--occ-blob-1)' }}
        />
        <span
          className="ambient-blob ambient-drift-b top-1/4 -right-20 w-80 h-80"
          style={{ background: 'var(--occ-blob-2)' }}
        />
        <span
          className="ambient-blob ambient-drift-c -bottom-24 left-1/3 w-72 h-72"
          style={{ background: 'var(--occ-blob-1)' }}
        />
      </div>
    );
  }

  if (variant === 'band') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none z-0"
      >
        <span
          className="ambient-blob ambient-drift-b -top-20 left-[8%] w-80 h-80"
          style={{ background: 'var(--occ-blob-1)' }}
        />
        <span
          className="ambient-blob ambient-drift-a bottom-0 right-[6%] w-96 h-96"
          style={{ background: 'var(--occ-blob-2)' }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-0"
    >
      <span
        className="ambient-blob ambient-drift-a top-10 -left-24 w-72 h-72"
        style={{ background: 'var(--occ-blob-1)' }}
      />
      <span
        className="ambient-blob ambient-drift-c bottom-8 -right-24 w-80 h-80"
        style={{ background: 'var(--occ-blob-2)' }}
      />
    </div>
  );
}
