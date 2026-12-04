import Link from "next/link";
import { getDogs, getSoldDogs } from "../../lib/data.js";
import { getLang, copy } from "../../lib/copy.js";
import { DogCard } from "../../components/dog-card.jsx";
export const dynamic = "force-dynamic";
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/-/g, " ");
function months(dob) {
  return dob
    ? Math.floor((Date.now() - new Date(`${dob}T00:00:00Z`)) / 2629800000)
    : null;
}
export async function generateMetadata({ searchParams }) {
  const sp = await searchParams,
    filtered = Object.keys(sp || {}).some((k) => k !== "lang");
  return {
    title: "Explore Our Scottish Terriers",
    description: "Browse owner-published Scottish Terrier profiles, photos, availability, age, colour and listing details.",
    alternates: { canonical: "/dogs" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}
export default async function DogsPage({ searchParams }) {
  const sp = await searchParams,
    l = getLang(sp),
    d = copy[l];
  const [availableDogs, soldDogs] = await Promise.all([getDogs(), getSoldDogs()]);
  const allDogs = [...availableDogs, ...soldDogs];
  let rows = [...allDogs];
  const q = norm(sp.q || "").trim();
  if (q)
    rows = rows.filter((x) => norm(`${x.name} ${x.reference}`).includes(q));
  for (const k of ["status", "sex", "colour"])
    if (sp[k]) rows = rows.filter((x) => x[k] === sp[k]);
  if (sp.age)
    rows = rows.filter((x) => {
      const m = months(x.dob);
      return (
        m != null &&
        (sp.age === "puppy"
          ? m < 12
          : sp.age === "young"
            ? m >= 12 && m < 36
            : m >= 36)
      );
    });
  const min = Number(sp.min),
    max = Number(sp.max);
  if (sp.min || sp.max)
    rows = rows.filter(
      (x) =>
        x.price_cents != null &&
        (!sp.min || x.price_cents >= min * 100) &&
        (!sp.max || x.price_cents <= max * 100),
    );
  const sort = sp.sort || "newest";
  if (sort === "oldest") rows.reverse();
  if (sort === "lowest")
    rows.sort(
      (a, b) => (a.price_cents ?? Infinity) - (b.price_cents ?? Infinity),
    );
  if (sort === "highest")
    rows.sort(
      (a, b) => (b.price_cents ?? -Infinity) - (a.price_cents ?? -Infinity),
    );
  if (sort === "youngest")
    rows.sort((a, b) => (b.dob || "").localeCompare(a.dob || ""));
  if (sort === "oldest-dogs")
    rows.sort((a, b) => (a.dob || "").localeCompare(b.dob || ""));
  const page = Math.max(1, Number(sp.page || 1)),
    size = 12,
    pages = Math.ceil(rows.length / size),
    visible = rows.slice((page - 1) * size, page * size);
  const colors = [
      ...new Set(
        allDogs
          .map((x) => x.colour)
          .filter(Boolean),
      ),
    ],
    active = Object.entries(sp).filter(
      ([k, v]) => k !== "lang" && k !== "page" && k !== "sort" && v,
    );
  return (
    <>
      <section className="dogs-intro">
        <div className="dogs-intro-copy">
          <p className="eyebrow">SCOTTISH TERRIER COMPANY · THE CATALOGUE</p>
          <h1>{d.titleDogs}</h1>
          <p>{d.descDogs}</p>
        </div>
        <div className="dogs-intro-note">
          <span className="dogs-intro-spark" aria-hidden="true">✳</span>
          <p>A considered collection devoted to one remarkable breed.</p>
        </div>
      </section>
      <section className="catalogue">
        <form className="filters" method="get" action="/dogs">
          <input type="hidden" name="lang" value={l} />
          <div className="filters-heading">
            <div>
              <p className="eyebrow">FIND YOUR COMPANION</p>
              <h2>Refine your search</h2>
            </div>
            <Link href={`/dogs?lang=${l}`} className="clear-filters">{d.clear}</Link>
          </div>
          <label className="filter-search">
            {d.search}
            <input
              name="q"
              defaultValue={sp.q || ""}
              placeholder="Try a name or listing reference"
            />
          </label>
          <label className="filter-field">
            {d.status}
            <select name="status" defaultValue={sp.status || ""}>
              <option value="">{l === "fr" ? "Tous" : "All"}</option>
              {["Available", "Reserved", "Upcoming", "Sold"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="filter-field">
            {d.sex}
            <select name="sex" defaultValue={sp.sex || ""}>
              <option value="">{l === "fr" ? "Tous" : "All"}</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </label>
          <label className="filter-field">
            Age
            <select name="age" defaultValue={sp.age || ""}>
              <option value="">All ages</option>
              <option value="puppy">Puppies under 12 months</option>
              <option value="young">
                Young dogs 12 months to under 3 years
              </option>
              <option value="adult">Adults 3 years and over</option>
            </select>
          </label>
          <label className="filter-field">
            {d.colour}
            <select name="colour" defaultValue={sp.colour || ""}>
              <option value="">{l === "fr" ? "Tous" : "All"}</option>
              {colors.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <fieldset className="price-fields">
            <legend>Price range</legend>
            <label>From
              <input name="min" type="number" min="0" step="1" defaultValue={sp.min || ""} />
            </label>
            <label>To
              <input name="max" type="number" min="0" step="1" defaultValue={sp.max || ""} />
            </label>
          </fieldset>
          <label className="filter-field">
            Sort
            <select name="sort" defaultValue={sort}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest listings</option>
              <option value="lowest">Lowest price</option>
              <option value="highest">Highest price</option>
              <option value="youngest">Youngest</option>
              <option value="oldest-dogs">Oldest dogs</option>
            </select>
          </label>
          <button className="button filter-submit">{d.apply}</button>
        </form>
        {active.length > 0 && (
          <div className="filter-chips" aria-label="Active filters">
            {active.map(([k, v]) => (
              <span className="filter-chip" key={k}>
                {k}: {v}{" "}
                <Link
                  href={`/dogs?${new URLSearchParams(Object.fromEntries(Object.entries(sp).filter(([key]) => key !== k))).toString()}`}
                  aria-label={`Remove ${k} filter`}
                >
                  ×
                </Link>
              </span>
            ))}
          </div>
        )}
        {(sp.min || sp.max) && (
          <p className="muted">
            Price filters exclude listings marked “Price on request”.
          </p>
        )}
        <div className="results-heading">
          <div>
            <p className="eyebrow">SCOTTISH TERRIERS</p>
            <p className="result-count"><strong>{rows.length}</strong> {l === "fr" ? "chiens listés" : "Scottish Terriers listed"}</p>
          </div>
          <span className="results-mark" aria-hidden="true">STC</span>
        </div>
        {visible.length ? (
          <div className="dog-grid">
            {visible.map((x) => (
              <DogCard key={x.id} dog={x} lang={l} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{d.none}</h2>
            <Link className="button" href={`/waitlist?lang=${l}`}>
              {d.wait}
            </Link>
          </div>
        )}
        {pages > 1 && (
          <nav className="pagination" aria-label="Pagination">
            {page > 1 && (
              <Link
                href={`/dogs?${new URLSearchParams({ ...sp, page: String(page - 1) }).toString()}`}
              >
                ← {d.previous}
              </Link>
            )}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages && (
              <Link
                href={`/dogs?${new URLSearchParams({ ...sp, page: String(page + 1) }).toString()}`}
              >
                {d.next} →
              </Link>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
