export function Logo({ onClick }: { onClick?: () => void }) {
  const content = <>
    <img src="/mistage-beauty-logo.png" alt="Mistage Beauty" />
    <small>NAIL TECH · INCOME TRACKER</small>
  </>;

  return onClick
    ? <button type="button" className="brand brand-button" onClick={onClick} aria-label="Ir al dashboard">{content}</button>
    : <div className="brand">{content}</div>;
}
