# District 39 Rescue Shift

Open `/games/emergency-response-39#rescue-shift`, or pick Rescue Shift in Dispatch or Pause. The launcher loads a separate illustrated mode. Returning reloads the signed driving game, so finish an active drive first. The rescue mode does not modify the signed 3D game, its save data, its publication workflow or native packages.

## Gameplay

- The dispatch bag samples game residences without replacement. Fire growth, report delay, search and relief timers are fictional. Residents can always reach safety. The tower and air medical calls also support a safe stand-down.
- The host can request ARCH during a rescue. Fire prepares the landing zone, EMS works the care sequence, and the flight crew accepts the handoff after landing. The optional airway game pauses scene time.
- Touch buttons, keyboard arrows and Enter, or a standard gamepad D-pad and A select actions. Use A, B, X and Y during rhythm prompts. The relaxed setting removes the recognition timer and timing penalty.
- Local Area Network supports a host and three guest devices in a shared call. Pair one guest at a time over direct WebRTC data channels. Read the in-game guide before sharing temporary codes. It uses no signaling service, relay or public matchmaking. Devices must be able to reach one another. No claim of physical-device compatibility is implied by the software tests.
- Crisis feedback is non-graphic. All patients remain safe. A game score or an anatomy answer cannot establish tube placement. The separate NG scenario is a fictional hospital order. This is entertainment and is unsuitable for clinical instruction, assessment or patient care.

## Checks

Run from the repository root with Node 22 or newer. The browser checks use Python Playwright and its installed Chromium. To select another Chromium executable set the CHROMIUM environment variable.

```sh
node --test scripts/district39-rescue/test-*.mjs
python scripts/district39-rescue/test-airway-view.py
python scripts/district39-rescue/test-shift.py
```

The browser game replay uses emulated touch, keyboard, a scripted gamepad and an accelerated scene clock. Also check the top-level launcher, return path, real devices and different networks when qualifying a platform.

## Data and references

The residence catalog is a snapshot of classified District 39 game coordinates from the 593e617c release. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. It has broad street labels, no house numbers or real occupants. Regenerate the catalog with pack-rescue-homes.mjs against a new classified map export, then update the count and source assertions in test-rescue-world.mjs. Scene art and timings are fictional.

The scope, tube and manikin views use original Canvas illustrations. No photographs, video, audio recordings, patient details or third-party game assets are bundled.

- [Western University, laryngeal anatomy review](https://www.schulich.uwo.ca/otolaryngology/education/undergraduate/Clerkship%20Cases/Clerkship%20Skills%20Modules/Hoarseness%20Module.pdf)
- [American Heart Association, adult advanced life support](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support)
- [NHS England, initial NG placement checks](https://www.england.nhs.uk/wp-content/uploads/2016/07/Resource_set_-_Initial_placement_checks_for_NG_tubes_1.pdf)

For a repeatable software replay across browser pages, run the two commands below. The fixture is scoped to the tests and is absent from the playable files. To test direct WebRTC in a browser that exposes local candidates, omit D39_MOCK_LAN in the first command.

```sh
D39_MOCK_LAN=1 python scripts/district39-rescue/test-rescue-lan.py
python scripts/district39-rescue/test-rescue-lan-integration.py
```

## Cases, movies and protocol library

In Rescue Shift, select Airway lab. The 20 fictional patient profiles have stylet, bougie, nasal and rescue branches. The DEV directory replays 160 outcomes through the same case engine. A repeat attempt can recover after a missed cue. The rescue variants are game challenges, not instructions for performing a procedure.

The medication movie uses a chosen simulation volume or a matching simulated dose and label strength. A confirmation inside the signed game must be recorded in the chart to open its movie. The 13 drill choices and 60 indexed medication pages serve different purposes. Page numbers and chart actions are not doses. Two index conflicts remain flagged. No guideline concentrations are inferred.

The protocol library uses the March 2026 index in the game. Its continuous reader needs the corresponding original 702-page PDF. It can reuse a verified copy from the same browser or open a copy selected on the device. Saving is optional and local. The PDF, private clinical footage and patient data are not included in this release. Content is for fictional gameplay only.
