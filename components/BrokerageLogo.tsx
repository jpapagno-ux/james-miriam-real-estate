// The Brown Harris Stevens logo, from the artwork James supplied, shown in the colour of
// the text around it: navy on light backgrounds, ivory on dark ones.
// PENDING: Brown Harris Stevens approval of the recolouring, and a vector file to replace
// this raster one (decision log, LOGO-01).
export function BrokerageLogo({ className = "" }: { className?: string }) {
  return <span className={`bhs-mark ${className}`.trim()} role="img" aria-label="Brown Harris Stevens" />;
}
