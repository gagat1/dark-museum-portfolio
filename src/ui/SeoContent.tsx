import { portfolio } from '../data/portfolio'

/** Real HTML text of the whole portfolio for screen readers & crawlers while the 3D view is shown. */
export function SeoContent() {
  const { profile, zones, works } = portfolio
  return (
    <div className="sr-only">
      <h1>
        {profile.name} — {profile.role}
      </h1>
      <p>{profile.tagline}</p>
      {zones.map((z) => (
        <section key={z.id}>
          <h2>{z.name}</h2>
          <p>{z.description}</p>
          <ul>
            {works
              .filter((w) => w.zoneId === z.id)
              .map((w) => (
                <li key={w.id}>
                  <a href={`#/${w.zoneId}/${w.id}`}>
                    {w.title} ({w.year}) — {w.role}
                  </a>
                  <p>{w.description}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p>
        Contact: <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
    </div>
  )
}
