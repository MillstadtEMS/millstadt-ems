# Public game names

## Owner review for Scene Safe

Please mark each spelling **approve** or **keep private** in the private review file. All 20 names below are still private. The examples come from the game and the filter test, and do not identify actual players.

| Spellings for review | Current result with typed names enabled |
| --- | --- |
| Tom, Bill, Dave, Mary, Susan | The board uses an animal alias while staff review the spelling. |
| Jen, Kenny, Mylie, Gabby, Braeden, Kalista, Audrey | These crew names also wait for staff review. |
| Bob, Bobby, Jerry, Randy, Willie, Christian, Faith, Jade | The filter discards the name and uses an alias. Staff never see the spelling in the queue. |

Approving a blocked spelling requires a separate, narrowly scoped filter change and a rerun of the checks. Adding it to the approval file alone cannot override a block. No spelling in this table has been added to the approval file. When typed names are off, everyone uses an alias.

## Release decision

Keep typed names off until a person has read the names and aliases. The local demo uses 249 provisional examples, including Grandma, Pops and Sparky. No one has signed off on those examples or the larger candidate list. Production needs the separate privacy and counsel approvals, a reviewed list, `EMS_ARCADE_NAMES_REVIEWED=yes` and the staff switch. Leave the review flag unset during review. Keep the review CSV private and outside the public repository.

## What reviewers should look for

Read each name out loud, with and without punctuation. Consider slang, sound-alikes, official roles, names that read as statements next to another name and innocent names that have a second meaning. A flagged entry is a request to check context. It says nothing about a person with that name.

- The private review CSV contains 21,974 rows. Its 71 `EXCLUDE` rows identify every initial removal. Fifteen exceed twelve letters and 56 hit policy checks. This includes Adolph, Isis, Tequila, Unknown, Bud, My, Little and Love. Broad block lists can also catch ordinary names, including Bob, Christian and Jade. They receive a generated label like any other withheld spelling.
- There are 21,903 undecided rows, including 1,868 matches to a lowercase system dictionary. A dozen context checks come first. I withheld Karen, Molly and Peter from the provisional examples because of possible second meanings.
- I tested the initial idea of allowing raw SSA candidates against [Noah Veltman’s California DMV application collection](https://github.com/veltman/ca-license-plates). Ten refused strings appeared in that candidate set. They were BUD, DIEZEL, EBONE, GUNNAR, INDICA, NASIM, RAMONE, SAMAH, VIJAY and VUK. Some are ordinary names. BUD is now excluded and the other nine are marked for review. None were in the provisional display list.
- Of 9,436 distinct refused strings in this check, zero were auto-approved, 52 were dropped and 9,384 required review. This is a historical comparison, never a guarantee. Re-run after editing the list. Use the CSV named `applications.csv`, SHA-256 `7ba1edcc1002fd25362e6fe0e10284fae64b637ca6483a6dda90557573be085f`. Select status N, keep only the plate column, remove spaces, retain ASCII letters only, deduplicate without changing case and export one string per line. Never import the applicant notes.

## Reviewing and adding names

Open the private CSV. Change every REVIEW decision to APPROVE or EXCLUDE. No bulk approval. Keep the header and three comma-separated columns in UTF-8. Use simple notes without commas. Keep one row per spelling. Additional reviewed names can be appended as rows. Use unaccented lowercase letters, plus an optional internal hyphen or apostrophe. The board preserves accents and shows capitals. The import rejects duplicate spellings, incomplete decisions and any attempt to approve a blocked entry. Run from the repository root after review and inspect the resulting diff.

```sh
node --import tsx scripts/build-arcade-names.ts --publish-reviewed /private/reviewed.csv
node --import tsx --test scripts/test-arcade-names.ts
```

The import replaces `lib/ems-arcade/names/approved.json` in the local checkout. It does not deploy or enable posting. For a later change, edit the private CSV and rerun the import. This file stores only SHA-256 fingerprints of exact normalized spellings. Keep the reviewed source in private storage. For a single live submission use the staff queue at `/admin/game-scores`. A staff approval covers that exact uppercase spelling. Validation still runs on every read.

## Where the data came from

The source is Social Security’s [US national baby-name series](https://www.ssa.gov/oact/babynames/limits.html). Its download refused the automated request. I used the [national files mirrored here](https://github.com/moisesvasquez/us-baby-names/tree/cb77ee0ea179f13a419f62dbc5862a4d5745b9ac/data/raw). All 146 annual Git blob hashes matched a [second copy](https://github.com/michaelruelas/the-michael-collective/tree/3c8ec0ac504789ce7f1ef06150f95f84a111191e/resources) after changing LF line endings to CRLF. This checks agreement between copies. I could not directly compare the official ZIP.

The builder combines counts across sexes and uses the most recent ten annual files, 2016–2025, for the 20,000 most common spellings. It breaks ties alphabetically and adds all names with at least 1,000 recorded births since 1940. That gave 21,969 distinct SSA candidates plus five additional spellings from the provisional list. Lowercase entries in the Mac’s Webster word list help prioritize ordinary words. They do not grant approval.

To regenerate candidates, use a directory containing the extracted national yobYYYY.txt files. The last two text files are optional. They mark matches to the private refused-plate sample and add extra starter nicknames, one per line, for review. This command only creates a review file.

```sh
node --import tsx scripts/build-arcade-names.ts /private/ssa /usr/share/dict/web2 /private/review.csv /private/refused.txt /private/starter.txt
```

## Shared server policy

All public games should import `checkName` from `@/lib/ems-arcade/names` in their server handlers. Pass the game slug as the second argument to `validShape` and `checkName` on write, then to `checkName` on read. The route game accepts typed letters only. The two earlier games also allow one internal hyphen or apostrophe. Never send the lists to a browser. A dropped result contains no display string or key. Never log raw requests.

- `index.ts` validates shape, capitalizes and checks each candidate. Only an exact approved spelling after canonical accent folding or a strictly enumerated animal alias qualifies immediately. New punctuation needs its own review. Non-Latin names can enter review when they fit the letter rule. Scripts requiring additional combining marks that cannot compose may need an alias. All 64 friendly word pairs and 576 one-digit variants are tested.
- `policy.ts` loads whole-word fingerprints from `reserved.json` and checks the joined word plus each side of a separator. It folds case, accents and repeated letters for blocking. It does not perform substring matching on roles. Keep Stafford and Clemson available.
- `blocked.json` contains 1,992 SHA-256 fingerprints of 2,050 normalized keys. Fingerprints keep a raw word list out of public source. They do not keep short words secret. The generator tests 20,865 spelling variants, including all internal hyphen positions. The full verification uses private source data, and the ordinary test suite exercises representative guards offline.
- To add an exclusion, append a private line-delimited source file to both commands below. Keep all raw files outside the repository. Recheck the review CSV and approved list after any changes. Keep human approval in place even when the block list grows.

Sources are David Sojevic’s [English list](https://github.com/dsojevic/profanity-list/blob/c27924319aa9bd6f917e3782b4f4b6604a50b652/en.txt), SHA-256 `2eebcd97d34e45972b86f5631bc6d970aaed580cd9def3ce1ae4ee58e031a2c6`, and Titus Wormer’s [profanities](https://github.com/words/profanities), [version 3.0.1](https://registry.npmjs.org/profanities/-/profanities-3.0.1.tgz). Extract package/index.js as english.js, SHA-256 `7aacb86cf5108147a644be02f76176d233b5ace0808e8e93794328a0b7044048`. The script reads the quoted lines as data. Nothing needs to be installed or executed from those sources.

```sh
node --import tsx scripts/build-arcade-blocks.ts /private/english.js /private/en.txt
node --import tsx scripts/build-arcade-blocks.ts --verify /private/english.js /private/en.txt
node --import tsx --test scripts/test-arcade-names.ts
```

## Upstream notices


```text
MIT License

Copyright (c) 2021 David Sojevic

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

```text
(The MIT License)

Copyright (c) 2014 Titus Wormer <mailto:tituswormer@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

```
