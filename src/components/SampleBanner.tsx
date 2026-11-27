/** Shown on every screen whenever the manifest marks the data as a sample fixture. */
export function SampleBanner({ sample }: { sample: boolean }) {
  if (!sample) return null;
  return (
    <div role="note" data-testid="sample-banner" className="bg-ink px-4 py-3 text-center text-base font-bold text-surface">
      Eksempeldata, ikke rigtige tal
    </div>
  );
}
