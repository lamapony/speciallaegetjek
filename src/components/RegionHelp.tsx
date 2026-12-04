import { Fragment } from "react";
import { MUNICIPALITIES } from "@/lib/constants";
import { DATA } from "@/lib/data";

type Slug = keyof typeof MUNICIPALITIES.value;

/**
 * "Din region" asks for a region, but a reader knows her town: Hanne in Aalborg (TASKS.md T1) may not know it is Region
 * Nordjylland, and a border municipality (Odsherred, Hedensted, Mariagerfjord) is a guess for anyone. A closed native
 * disclosure lists the 98 municipalities under their region, from Danmarks Statistik (constants.ts). Closed it costs
 * one 44 px line; opening it is the reader's own act, so nothing moves under the finger (funnel pass 23.11.2026).
 * `ref` lets home's tool close it once a region is chosen: open, it holds 98 names between the select and the answer.
 *
 * Treatment and region pages carry the same list under the result note (funnel pass 24.11.2026 g): a search or a
 * shared link lands there, not on home, and those pages named only regions, so a reader from Hedensted on Region
 * Syddanmark's page could not tell it is not hers, and a search with her town found no page with its name. There
 * `links` makes each region name open the same treatment's page for that region, and `current` puts the page's own
 * region first, in bold and without a link.
 *
 * On home, `onPick` makes each region name pick that region in the tool directly (funnel pass 25.11.2026 n), closing
 * the list so the reader does not have to scroll up to the select after finding her town 400 to 612 px down the list.
 * When a region is already chosen (`current`), it sits first in bold without a button, as on region pages. Before
 * hydration and without JavaScript (`onPick` omitted), the names stay plain bold text so no dead buttons appear.
 */
export function RegionHelp({
  ref,
  links,
  onPick,
  current,
  className = "mt-1",
}: {
  ref?: React.Ref<HTMLDetailsElement>;
  links?: Partial<Record<string, string>>;
  onPick?: (region: string) => void;
  current?: string;
  className?: string;
}) {
  const known = DATA.regions.filter((r): r is typeof r & { slug: Slug } => r.slug in MUNICIPALITIES.value);
  const regions = current ? [...known.filter((r) => r.slug === current), ...known.filter((r) => r.slug !== current)] : known;
  return (
    <details ref={ref} className={className} data-testid="region-help">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden text-sm text-spruce underline underline-offset-[0.18em] hover:decoration-2">
        Hvilken region hører min kommune til?
      </summary>
      <div className="mt-1 max-w-measure space-y-2 text-base">
        {regions.map((r) => {
          const href = r.slug === current ? undefined : links?.[r.slug];
          const pick = r.slug === current ? undefined : onPick;
          return (
            <p key={r.slug} data-region={r.slug} {...(r.slug === current ? { "data-current": "" } : {})}>
              {href ? (
                <><a href={href}>{r.name}</a>:</>
              ) : pick ? (
                <>
                  <button
                    type="button"
                    onClick={() => pick(r.slug)}
                    aria-label={`Vælg ${r.name}`}
                    className="relative inline cursor-pointer text-left text-spruce underline decoration-1 underline-offset-[0.18em] hover:decoration-2 after:absolute after:inset-x-0 after:-top-1 after:-bottom-5 after:content-['']"
                  >
                    {r.name}
                  </button>:
                </>
              ) : (
                <span className="font-bold">{r.name}:</span>
              )}{" "}
              {/* A name never splits at its hyphen (Ringkøbing-Skjern), as dates and quarters do not (round 3). */}
              {MUNICIPALITIES.value[r.slug].map((m, i, all) => (
                <Fragment key={m}>
                  <span className="keep">{m}</span>
                  {i < all.length - 1 ? ", " : "."}
                </Fragment>
              ))}
            </p>
          );
        })}
        <p className="text-sm text-muted">
          Kommunerne efter <a href={MUNICIPALITIES.sourceUrl} rel="noopener noreferrer">Danmarks Statistik</a>. Tallene
          gælder den region, patienten bor i.
        </p>
      </div>
    </details>
  );
}
