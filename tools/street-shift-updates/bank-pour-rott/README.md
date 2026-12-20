# Street Shift: Central Bank, Pour Decisions and Rott N’ K9

This package carries the three building updates into the current Street Shift game. It includes readable model sources, the exact bundled assets, guarded integration scripts, a combined review candidate and validation results.

**Status: ready for the authoring/release handoff. The candidate is unsigned and is not a public release.** The existing production game remains on its verified release until the normal authoring, signing and promotion process completes.

## Changes

### Central Bank and Millstadt History Museum

The photo-based exterior replaces the previous simplified bank details: brick walls, white porch and colonnade, glass entrances, drive-through canopy, ATM housing, bank signs, bollards, curb and parking details. The model retains the existing south wing and the open drive-through footprint. Thirty-four fixture collision shapes replace the previous solid porch obstruction; the retained lot lamp moves clear of the driving route.

### Pour Decisions

The exterior follows the supplied photographs of the two-story brick building next to the gas station: cream gables, gray roof, windows, porch, outside stairs, signs and parking/service details. It replaces the two existing building shells and removes duplicate lot fixtures.

The enterable interior is an original premium spirits and cigar shop design requested for the game. It has dark wood displays, warm lighting, stocked bottle shelves, a cigar humidor, a sales counter and a furnished lounge. It is not presented as a survey of the real store’s interior. Keyboard, touch and gamepad interactions enter the shop and return to the outdoor player position. The host adapter respects the current game’s exclusive activities, radio console, medical media and responder audio behavior.

### Rott N’ K9

The package carries forward the latest saved game’s Rott N’ K9 model at footprint 1358. It registers that model with the current town, removes the superseded standalone sign and applies the narrowly guarded gravel correction for approach 52.

## Current-game baseline

The integration starts from the newer production game, rather than replacing it with an older saved game. Its district, dispatch, rescue, medical media and responder features remain in the candidate.

| Item | Exact input |
| --- | --- |
| Repository | `MillstadtEMS/millstadt-ems` |
| Inspected main commit | `6aeace1449ce229b5bf71e5c30afa23f37271d24` |
| Existing signed release | `dce4c9bf` |
| Public index SHA-256 | `1df991805351415e49b8bcee86b84cb84716e2fe69eae6b1568ba4d47e0ff8d9` |
| Public index bytes | 5,917,400 |
| District asset | `district-22755f43edfeb2e4.bin` |
| District SHA-256 | `22755f43edfeb2e44c129d8594755b0766f11f580f5781390a8b282526e1b455` |
| District bytes | 5,817,365 |
| Combined candidate SHA-256 | `500ae4e1288b455cc736c515af93501fd138a2cd6421c562c46484cbd72a83e6` |
| Combined candidate bytes | 6,674,582 |

`manifest.json` records the package files and their content hashes. The replay script rejects a different baseline or duplicate injection. If the production game changes, retrace and adapt the integration to that revision before releasing it.

## Reproduce the combined candidate

The combined candidate is already included. To reproduce it as a new sibling file, run from the repository root with Node.js available:

```bash
node tools/street-shift-updates/bank-pour-rott/replay.mjs \
  public/games/street-shift/index.html \
  tools/street-shift-updates/bank-pour-rott/candidate/replayed.html
```

Output stays in this review package’s `candidate` directory, and the script refuses to overwrite an existing file. It applies the bank and Rott updates first, then the Pour Decisions integration, and checks the resulting JavaScript syntax and exact candidate hash. The bundled assets are included, so this replay step does not require a package installation or network download.

The HTML candidate uses the existing district and other runtime assets through the game’s normal paths. It is a review build for the authoring workspace, not a standalone offline game. Use the authoring project’s supported preview and release process to examine and publish it.

## Validation and release handoff

See `validation/summary.json` for the recorded checks and their limits. These cover the compiled current-game integration, geometry, mapped clearance, entry/exit controls and the existing interior tests. They do not substitute for GPU rendering and device testing in a browser.

The public index, release manifest, service worker, trusted key, release workflows and unrelated public forms are outside this package’s changed paths. The district loader and its integrity checks remain unchanged in the candidate.

To finish publication, use the connected authoring workspace to integrate these sources, review the scene and controls, create the release through its existing signing process and run the existing Street Shift verification/promotion workflows. Verify the live game after that process succeeds. Do not substitute the unsigned candidate directly into the protected public release paths.

User-supplied reference photographs are not part of this repository package. The generated game geometry and procedural textures are included. Third-party notices are provided in `THIRD_PARTY_NOTICES.md` and `licenses/`.
