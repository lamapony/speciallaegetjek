# Speciallægetjek: product brief

**For whom.** An adult in Denmark (often 40+, often on a phone, sometimes worried) who has been, or expects to be,
referred for treatment, or who helps a parent or child through it.

**The one job.** "How long do people where I live wait for this treatment, compared with the rest of the country,
and where do I look next?" Answered with official figures only, each with its date and a link to the publisher.

**What it shows today.** Sundhedsdatastyrelsen's realised mean waiting time for hospital treatment, by the patient's
home region, for 10 treatment groups, latest quarter plus history. See `docs/DATA.md`.

**What it refuses to do.**
- No medical advice, no "you should go to X". Links to official pages (borger.dk, Mit Sygehusvalg, sundhed.dk) instead.
- No numbers that the publisher did not publish: no estimates, no "expected wait for you", no zero for a missing cell.
- No scraping: waits per hospital and per practising specialist stay out until an allowed source exists.
- No ads, affiliate links, forms, accounts, cookies, analytics or third-party requests. The tool takes a treatment and a
  region, nothing else. On the home tool both stay in the browser (URL hash only); following a link to a treatment or
  region page is an ordinary request for a public static page, and the method page says so.
- No alarm colours or rankings that shame a region; long waits are shown in the same calm colour as short ones.

**Studio family.** Same family as Lønspænd (calm, official data, phone first), own accent (spruce) and own wordmark.
