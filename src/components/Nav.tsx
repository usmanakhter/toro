import Link from "next/link";

export function Nav() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <span className="brand-mark" aria-hidden>
          ◆
        </span>
        TORO
      </Link>
      <nav className="site-nav">
        <Link href="/">Discover</Link>
        <Link href="/organize">Organize</Link>
      </nav>
    </header>
  );
}
