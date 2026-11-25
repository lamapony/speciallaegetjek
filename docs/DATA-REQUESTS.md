# Data requests (drafts, not sent)

Two datasets would make the tool more useful, but neither has an allowed source today (see `docs/DATA.md`, B and C).
These are the drafts a maintainer can send. Nothing here has been sent; the method page says so too.

## 1. Sundhedsdatastyrelsen: expected waits per hospital (Mit Sygehusvalg)

- To: Sundhedsdatastyrelsen (from 1 December 2026 Digital Sundhed Danmark), via the contact form on sundhedsdatabank.dk.
- Ask: is there, or could there be, a documented download (CSV, Excel or a documented API) of the expected waits shown
  in Mit Sygehusvalg (hospital or clinic × examination/treatment, weeks, update date), under the same terms as
  Sundhedsdatabanken's Excel files?
- Why: the tool would show expected waits per hospital next to the realised regional means, with date and source.
  We will not read the site's internal Ajax endpoints.

> Kære Sundhedsdatastyrelsen. Vi laver Speciallægetjek, et gratis og reklamefrit værktøj, der viser jeres
> offentliggjorte ventetider med dato og kilde. Findes der, eller kan der komme, en dokumenteret download af de
> forventede ventetider i Mit Sygehusvalg (sygehus eller klinik, undersøgelse eller behandling, uger, opdateringsdato)
> på samme vilkår som Excel-filerne i Sundhedsdatabanken? Vi henter ikke data fra sidens interne endpoints.

## 2. sundhed.dk: practising specialists' declared waits (Find behandler)

- To: sundhed.dk, via its contact page.
- Ask: is there a documented export of the "ventetid til en ikke-akut første konsultation" that practising specialists
  report in Find behandler, or written permission to reuse it? `robots.txt` disallows `/api/`, so we will not fetch it.

> Kære sundhed.dk. Vi laver Speciallægetjek, et gratis og reklamefrit værktøj med officielle ventetider. Findes der en
> dokumenteret eksport af de ventetider, som praktiserende speciallæger oplyser i Find behandler, eller kan vi få
> skriftlig tilladelse til at genbruge dem med sundhed.dk som kilde? Vi henter ikke data fra /api/.
