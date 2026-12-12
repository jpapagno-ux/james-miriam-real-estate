import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Page not found</p>
        <h1>That page is not here.</h1>
        <p className="lede">It may have moved, or the address may be mistyped.</p>
        <div className="actions">
          <Link href="/" className="button">
            Home
          </Link>
          <Link href="/tools/" className="button ghost">
            Tools of the Trade™
          </Link>
        </div>
      </div>
    </section>
  );
}
