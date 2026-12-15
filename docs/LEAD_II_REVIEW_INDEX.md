# Lead II reviewer index

**Draft: awaiting clinical review** · 14 December 2026 · Fictional adult simulation

All **170 index positions** are mapped to **144 topics** across 120 source URLs. The 142 adult topics have study prompts. Only 75 have a lesson, exercise or call covering the named skill. **No clinical approvals are recorded.** This training simulator cannot guide patient care or replace local protocol.

## Coverage by topic

Search any code in **ECG A–Z**. Codes joined by a slash share one topic. Select a letter to open the [evidence register](LEAD_II_AZ.md) at the primary code. Each row there gives the topic name, source, evidence required, activity IDs, tests and review status.

| Status | Topics | Positions | Available to learners |
|---|---:|---:|---|
| Practice | 75 | 92 | A lesson, exercise or call addresses the skill. Several topics can share an activity. |
| Explore | 7 | 7 | A monitor illustration is available for comparison. |
| Partial | 14 | 14 | Related practice covers only part of the question. Keep unsupported distinctions out of scoring. |
| Defer | 46 | 55 | Evidence recall only. Dedicated cases still need supporting material and review. |
| Exclude | 2 | 2 | Katz–Wachtel phenomenon and pediatric ECG are outside the adult scope. |
| **Total** | **144** | **170** | **142 pending review, 2 excluded** |

| Register | Practice | Explore | Partial | Defer | Exclude |
|---|---|---|---|---|---|
| [A](LEAD_II_AZ.md#a) | A01, A03/S15, A06, A07, A08, A09, A10/P12, A11/E02, A13, A14, A15, A16, A17, A18, A19, A20, A21 | A02 | A12 | A04/Y01, A05 | — |
| [B](LEAD_II_AZ.md#b) | B01/F01/V07, B04, B05 | — | B08 | B02/H01, B03, B06, B07, B09 | — |
| [C](LEAD_II_AZ.md#c) | — | — | — | C01, C02, C03/D06, C04/H05, C05/R02, C06/P15, C07 | — |
| [D](LEAD_II_AZ.md#d) | D01, D02, D04, D05 | — | — | D03 | — |
| [E](LEAD_II_AZ.md#e) | E01, E06/J04, E07/V03 | — | — | E03, E04, E05 | — |
| [F](LEAD_II_AZ.md#f) | F02 | — | — | — | — |
| [H](LEAD_II_AZ.md#h) | H02, H03, H06, H07 | — | H09 | H04, H08, H10 | — |
| [I](LEAD_II_AZ.md#i) | I01/Q01 | — | — | I02, I03/R11 | — |
| [J](LEAD_II_AZ.md#j) | J01, J03/P13 | J05 | — | J02 | — |
| [K](LEAD_II_AZ.md#k) | — | — | K02 | K03 | K01 |
| [L](LEAD_II_AZ.md#l) | L01/S18, L03, L05, L06, L07, L08/S01, L12, L15 | — | L02, L09, L10 | L04, L11/V02, L13, L14 | — |
| [M](LEAD_II_AZ.md#m) | M02/S02/T03, M03 | — | M04 | M01, M05 | — |
| [N](LEAD_II_AZ.md#n) | — | — | N01 | — | — |
| [O](LEAD_II_AZ.md#o) | — | O02 | — | O01 | — |
| [P](LEAD_II_AZ.md#p) | P02, P08, P10/S20, P11, P14/V06 | P01 | P03, P06 | P05, P07, P09, P16 | P04 |
| [Q](LEAD_II_AZ.md#q) | — | — | Q02 | Q03/S03, Q04 | — |
| [R](LEAD_II_AZ.md#r) | R04, R05, R07/S21, R08/V10 | — | — | R01, R03, R06, R09, R10 | — |
| [S](LEAD_II_AZ.md#s) | S04, S06, S07, S08, S09, S10, S12, S13, S14, S16, S17, S23 | S05, S11 | — | S19, S22 | — |
| [T](LEAD_II_AZ.md#t) | T02, T06 | — | T04, T05 | T01 | — |
| [V](LEAD_II_AZ.md#v) | V01, V04, V08, V09, V11 | V05 | — | — | — |
| [W](LEAD_II_AZ.md#w) | W01, W02 | — | — | — | — |

The [guide data](../lib/lounge/games/lead-ii/topics.ts) links 84 cards to unranked practice. S06 has a Learn strip and a separate adult call. The guide omits scored call links to avoid revealing answers. PEA and asystole are [additional monitor examples](LEAD_II_AZ.md#how-to-use-this-register) outside the 170 positions. The [inventory checks](../scripts/lead-ii/inventory.ts) compare the codes, source destinations, evidence and activity references with the register.

## Review by activity

The counts below describe teaching materials. They overlap the topic map and should be counted separately.

| Open the review sheet | Scope | What to verify with the answer hidden |
|---|---|---|
| [Monitor, calls and Rhythm Lab](LEAD_II_CLINICAL_REVIEW.md) | 81 settings, 13 calls, 29 timed targets, 31 Lab exercises | Check displayed observations, alternative answers and feedback. Compare all four AVNRT examples with and without the additional EP report. |
| [Strip workshop](LEAD_II_MEASUREMENT.md) and [Axis and voltage](LEAD_II_AXIS.md) | 15 measurement strips and 11 axis examples | Repeat measurements on the displayed grid and check accepted tolerances. |
| [Diagnostic desk](LEAD_II_DESK.md), [Rhythm conference](LEAD_II_CONFERENCE.md) and [Field rounds](LEAD_II_FIELD.md) | 24 diagnostic cases, 24 recordings or comparisons and 11 field encounters | Compare the first strip with additional observations and verify when the answer can change. |
| [Guess the Vessel](LEAD_II_VESSELS.md) | 15 cases linked from 13 topics | Judge the visible territory and vessel choices before revealing the fictional angiogram. Check uncertain alternatives. |
| [Drug response](LEAD_II_DRUG_ROUNDS.md) and [medication model](LEAD_II_DRUGS.md) | 8 paired comparisons | Review both patient histories, onset, interruptions and residual effects. Distinguish scripted examples from predictions. |
| [Sim Lab](LEAD_II_SIM_LAB.md), [vascular access and support](LEAD_II_SUPPORT.md) and [shock response](LEAD_II_SHOCKS.md) | 6 unranked EMS and ED cases | Compare the live chart with the handoff after a change in therapy. Test incomplete attempts, outdated observations and interruptions. |

## Decisions still open

- **Clinical reviewers** should record the evidence visible to the learner, defensible alternatives and any needed revisions before comparing the key. Use the [review sheet](LEAD_II_CLINICAL_REVIEW.md) to record build, date, credentials, decision, exceptions and approved scope. Request an electrophysiologist for mechanism and localization questions. Keep new activities unranked pending qualified review.
- **Agency leadership and medical direction** still need to confirm local device settings, medication and access rules, orders, transport destinations and alert workflows. No local protocol is assumed.
- **Course owners** can prioritize the 14 incomplete and 46 deferred topics using the missing evidence in the register. Keep the two pediatric exclusions outside this adult course. Record physical-device and accessibility checks separately in the [device checklist](LEAD_II_DEVICE_CHECK.md).
