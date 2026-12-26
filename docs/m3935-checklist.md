# M3935 in Employee Lounge

The **Inventory** menu places **M3935 walkthrough** and **M3935 par checklist** directly below **State / System Inventory**. An active Lounge employee with a username, first and last name, and completed password setup can explore `/inventory/m3935/viewer/index.html` or count at `/inventory/m3935/index.html`. The shared inventory password alone grants no access. Only Lounge administrators can open Reviews. The checklist back link returns to `/inventory`.

## Find equipment from an inspection

In **State / System Inventory**, choose a category. Select an item name or **Locate in M3935** to open its walkthrough entry in a new tab. The section guide opens the Illinois or SWIL list. Return to the original tab to continue the inspection. **Notes** remains a separate control on phones and desktops. Existing count fields still save when you leave them.

This site uses one shared State / System form. The named M3935 links always refer to that unit. The site matches each seeded category and complete item name to the source ID. It also checks the Illinois or SWIL designation when present. A changed or ambiguous entry opens an unmatched view. Restricted items have no storage directions. Use the location guide for orientation. Verify stock and readiness on the vehicle.

No reseed is required. Do not run the state seed to install this feature, because it clears existing state items. The lookup reads the existing definitions without modifying them. Links carry no counts, notes or credentials.

## Private hosting

Use the reviewed M3935 folder. The installer expects checklist, viewer, source/data and verification/SHA256SUMS.txt. The client bundles contain executable JavaScript. Inspect source and assets before preparing a release. Keep all materials out of public directories, source control and deployment build inputs.

Use a fresh private directory with Node 24 and the project dependencies. For the website, prepare the compact pack on a trusted workstation.

```sh
export M3935_CHECKLIST_DIR=/absolute/path/to/new-private-pack
node --import tsx scripts/install-m3935.ts /path/to/M3935/checklist --web
node --import tsx scripts/publish-m3935.ts "$M3935_CHECKLIST_DIR"
```

Preparation checks the signed-off hashes before rendering WebP previews from approved PNGs. PNG resource names remain stable across the full and compact versions. The response MIME type identifies the actual encoding. Three inline crops move to individual images. The browser fetches only required files. Retain the original project separately to verify fine print.

The publication command above runs a local preflight, prints the release checksum and makes no database connection. Test first. For an approved deployment, supply the target DATABASE_URL through the private environment. Check database identity and storage capacity before publishing.

```sh
node --import tsx scripts/publish-m3935.ts "$M3935_CHECKLIST_DIR" --publish "$APPROVED_SHA256"
```

The first upload creates the tables and index from lib/inventory/m3935.sql if missing. It requires an existing Employee Lounge schema. The application needs read access to the four tables, insert access for history and templates, and use of the identity sequence. Grant the publication role access to create new releases and change the active pointer. Keep the same database for the publisher and the website. On a serverless deployment leave M3935_CHECKLIST_DIR unset and omit any private-checklists/m3935 mount. No private photo needs to be committed.

Publication validates every uploaded object's SHA-256 and access category on the server before switching the active pointer. An interrupted upload may be retried. A different active release stops publication. For updates, review the current bundle ID from lounge_m3935_live and supply it as the final argument after the approved SHA-256. Preserve older releases for rollback. To roll back, republish the previous reviewed pack with the current bundle ID as the final argument. A saved checklist version locks its template hash. Assign a new version for changed checklist templates.

The website requires an active named employee session before every inventory resource read. The checklist only serves images referenced by its own records. The walkthrough serves approved images including separate shelf and medication study details. Private file hashes are verified on read. Only Lounge administrators can open submitted reviews. The locator uses the same employee session at `/inventory/m3935/locator`. An absent installation hides both menu items.

## Optional private Node mount

For a filesystem deployment use the same preparation command without `--web` to preserve original PNG pixels. Alternatively `--compact` prepares smaller PNG previews. Apply lib/inventory/m3935.sql with a migration role. Configure the Node server's M3935_CHECKLIST_DIR to a read-only, canonical absolute path pointing to the prepared directory. A local pack overrides database mode. Keep the same version on every instance and keep it out of the build context.

## Verification

Use a test-only installation of @electric-sql/pglite and jsdom, or point M3935_TEST_PGLITE to the PGlite package and TEN_EIGHT_JSDOM to jsdom's lib/api.js. Prepare a `--web` pack and keep M3935_CHECKLIST_DIR set for the tests below.

```sh
node --import tsx --test scripts/test-m3935*.mjs
node_modules/.bin/next typegen
node_modules/.bin/tsc --noEmit
```

The tests use fictional employees and in-memory PostgreSQL. They cover 97 Illinois and 64 SWIL links, phone and desktop controls, access restrictions, file corruption, revision conflicts, submissions, review and the hosted release lifecycle. After deployment verify an employee session, both menu links, location navigation, return to unchanged counts and denial from a signed-out browser. Submit test data only in a staging database.
