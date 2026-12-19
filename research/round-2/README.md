# Round 2: canon geometry and the package

Round 2 works through the top of round 1's backlog, using Jason's decisions. TNG takes the measured
canon violet, and TNG is the default geometry. Alert text reaches 4.5:1 on black, with the canon
reds kept for fills. The `pic`, `fc`, `nem` and `ld` themes stay.

## What changed

1. **Era geometry.** Each theme carries `arm`, `sidebar`, `r-out`, `r-in` and `gap` in units u.
   TNG has a sidebar of 10 arms and radii of 5 and 4 arms, from `spec/canon.md`. VOY and DS9
   take their measured ratios. `spec/anatomy.md` has the table.
2. **Elbows by backgrounds.** The elbow paints its arm, leg and fillet as three backgrounds. Round
   1's experiment found this construction at IoU 0.998 or better in every engine.
3. **Package.** `lcars-design-system/css` loads the roles and the components in two cascade
   layers. `dist/index.js` and `dist/index.d.ts` give typed tokens. `npm pack --dry-run` lists 34
   files at 57 kB. Nothing is published.
4. **Sizing.** `--u` is `clamp(0.0625rem, 0.025rem + 0.09cqi, 0.109375rem)`. It follows the
   reader's font size and the nearest container. Below 48rem the sidebar's blocks move into a strip
   under the top bar, so the docs no longer need a second copy of the nav.
5. **Components.** These are two-slot blocks, end caps that grow to fit their label, `.readout`,
   `.list`, `.input` and a closed frame. `spec/components.md` specifies each one, together with the
   button, meter and note.
6. **DS9 theme.** `research/canon/ds9.mjs` builds it from the sampled hues. The theme file and
   `spec/canon.md` state why its confidence is lower.
7. **FC.** It is unchanged. Memory Alpha has no Blu-ray captures of its LCARS screens, and TrekCore
   refuses scripted requests.

## The HUD proof, before and after

`research/experiments/proof/run.mjs` renders `examples/hud/index.html` and the docs guide at 390,
1024 and 1440 px. It runs axe in TNG, DS9 and VOY, and it reads the rendered elbow's ratios at
1440 px against the canon ranges. `results-round1.json` holds the same run on round 1's branch,
and `results.json` holds this round's.

![The HUD at 1440 and 390 px, round 1 beside round 2](hud-before-after.png)

| Check                            | Round 1                    | Round 2                        |
| -------------------------------- | -------------------------- | ------------------------------ |
| TNG elbow ratios inside canon    | 0 of 4                     | 4 of 4                         |
| VOY elbow ratios inside canon    | 2 of 4                     | 4 of 4                         |
| DS9 elbow ratios inside canon    | No theme                   | 2 of 3 measured                |
| HUD page-local CSS rules         | 12                         | 0                              |
| HUD labels hidden at 390 px      | 9                          | 0                              |
| Docs labels hidden at 390 px     | 11                         | 0                              |
| HUD axe, TNG, DS9 and VOY        | 1 moderate `region` each   | None                           |
| Docs axe `color-contrast`, TNG   | 10 nodes                   | 7 nodes                        |
| Docs axe `color-contrast`, VOY   | 11 nodes, incl. `#873421` text | 4 nodes                    |
| Docs axe `region`                | 2 nodes                    | None                           |

The TNG ratios are 10 sidebar per arm (canon 8.1 to 15), 5 outer radius per arm (4.6 to 6.6),
4 inner radius per arm (3.5 to 5.8) and 0.5 outer radius per sidebar (0.39 to 0.79). DS9's outer
radius is 0.6 arms, as measured. Its other measurement, 0.36 sidebars, disagrees with that, so the
rendered 0.24 sidebars falls below it.

The docs' remaining contrast nodes all predate this round:

- The pill's off state draws black on `#333333`, at 1.66:1.
- The pill's emphasis ink `#ffff99` on the TNG alert red is 3.65:1.
- The end caps of the `nem` and `pic` mini panels draw their ink on the frame color, at 4.38:1 and 3.97:1.

## Decisions for Jason

- **Pill off state.** The off pill's label is black on the unlit gray at 1.66:1, by design.
  Recommendation: keep it, and mark off pills `aria-disabled`, so the dim reads as a state rather
  than as text.
- **License.** The package has no license, so publishing it gives no one the right to use it.
  Recommendation: MIT for the code and tokens, stating that the LCARS name and look belong to
  Paramount.
- **FC frames.** Re-measuring `fc` needs Blu-ray captures that no script can fetch.
  Recommendation: drop five LCARS frames from the Blu-ray into `reference/frames/`, list them in
  `research/canon/frames.json`, and rerun the round 1 scripts.
