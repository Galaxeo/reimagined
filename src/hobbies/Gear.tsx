import "../App.css";

export type GearItem = { label: string; value: string; href?: string };

// a short "current gear" list for a hobby page; hidden while the list is empty
export default function Gear({ items }: { items: GearItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="gear">
      <p className="featuredWorksHeader">current gear</p>
      <dl className="gearList">
        {items.map(({ label, value, href }) => (
          <div key={label} className="gearRow">
            <dt>{label}</dt>
            <dd>
              {href ? (
                <a href={href} target="_blank" rel="noreferrer noopener">
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
