# First reading session · P1

Baseline 20d2a9b. Chromium, 320, 390 and 1440 CSS pixels, English and French.
Mounted HomeEntrances and the recap component with the real icons and copy,
a 16px page inset, mocked locale stores and chapter 400 page data. This
isolates the entry controls from the global layout. No production traffic,
device timings or real-user conversion rates were measured.

| Task | Observation | Acceptance criterion |
| --- | --- | --- |
| Find the recap from the home grid | No anchor overflow in the six samples | Keep labels and icons inside the grid |
| Resume at 400 without a story | Default story begins at 407. The form submits 406 in all six samples | Show an available story and keep 400 |
| Change story on touch | First story link measured 32px tall | Minimum target height 44px |
| Respect a saved limit | Loader inspection shows all story labels regardless of limit | Filter before serialization and preserve the chapter in links |
| Resume before the first storyline | Empty recap with no short overview | Offer a timed overview from the first documented voyage chapter |

Run tests/reading-entry.spec.ts against the built app to cover the first
story change with the real data and global styles. The chapter and touch
assertions intentionally describe the P2 target.
