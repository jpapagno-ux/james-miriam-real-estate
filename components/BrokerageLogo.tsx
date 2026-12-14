// The Brown Harris Stevens stacked wordmark, from the artwork supplied with DA-01.
// It is shown in the two supplied colours only: charcoal on light backgrounds and white on
// dark ones. The shape comes from the supplied charcoal file and is never stretched.
// PENDING: brokerage approval of the white version, and official vector artwork (DA-01 §3).
export function BrokerageLogo({ className = "" }: { className?: string }) {
  return <span className={`bhs-mark ${className}`.trim()} role="img" aria-label="Brown Harris Stevens" />;
}
