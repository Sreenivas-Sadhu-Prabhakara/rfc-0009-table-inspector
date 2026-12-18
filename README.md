# Three Table Inspector

Edit three small inventories and audit whether occupied HOST slots, LINK ownership records and USER aliases refer to the same connections; download a plain-text diagnostic report.

**Intended website:** [Open utility](https://sreenivas-sadhu-prabhakara.github.io/rfc-0009-table-inspector/) · [Source repository](https://github.com/Sreenivas-Sadhu-Prabhakara/rfc-0009-table-inspector)

Publication and live checks are handled by the daily runner; this build does not claim a live deployment.

## Community benefit

Find missing or contradictory records when the same connection is described in several tables. Audience: Programming learners, educators and maintainers learning cross-reference checks.

## Run and test

From this directory run `python3 -m http.server 8000`, then open `http://localhost:8000`.
ES modules need a local HTTP server; opening index.html directly as a file is unsupported.
No dependencies or build step. Run `node --test` with Node 22 or newer.
All assets use relative URLs for GitHub Pages. `.nojekyll` enables direct static serving.

After loading, all interactions and text exports work offline in the open tab. No service worker is installed, so offline reload is not promised. External reference links need a connection. Inputs stay in memory; download results before closing or refreshing. No tracking, persistence, uploads, messages or external runtime requests.

## Evidence and boundaries

[Official RFC 9](https://www.rfc-editor.org/rfc/rfc9.pdf) · [Metadata](https://www.rfc-editor.org/info/rfc9) · [Errata](https://www.rfc-editor.org/errata_search.php?rfc=9).

RFC 9 sections 4.1–4.3, PDF p. 12; section 5 steps (a)–(f), p. 13; Figure 5 p. 14 and Figure 4 p. 15.

Original readable pipe-delimited schema, not an RFC serialization or memory layout. One local host; remote-host labels are model strings, links 1–255 are application links, and control 0 is omitted. Pending entries reserve capacity by model choice. Optional allowance covers all other active links sharing the IMP; external state cannot be verified. Check syntax, duplicates, dangling references, missing reverse mappings, owner mismatches and the 64-link total. No checksum, hashing algorithm, login, wire codec or protocol reconstruction.

Original text schema, not RFC memory layout or wire encoding. One local host is modeled, using case-sensitive labels and application links 1–255. Link 0 is reserved and omitted. Pending entries consume a slot by model choice. The other-active allowance represents unseen usage sharing the same IMP. One USER mapping per LINK is a teaching constraint. Malformed rows are excluded from counts; no actual network state is verified.

Official status: UNKNOWN · Legacy stream. UNKNOWN is distinct from HISTORIC. This is a historical proposal, not a current standard. No formal successor listed in official metadata.

Entire cached transcript read and all 15 rendered PDF pages inspected. Text layer is badly garbled despite empty manifest ocr_pages; visual review recovers substantial typed text, but faint handwriting, margins and fine diagram labels remain uncertain. Figure 1 is sideways; all architecture, topology, sequence and table diagrams inspected. No complete transcription or wire protocol reconstruction claimed. SHA-256 is of the original downloaded PDF. Official status UNKNOWN is not HISTORIC. Preliminary 1969 proposal, not a current standard. Utilities use labelled modern capacity and cross-reference models; control-link occupancy, pending reservations and scheduling are explicit assumptions.

Reviewed at 2026-12-18T23:32:51.583980+00:00. Official errata search returned no matching entries. Original source SHA-256: `1bc590184e30651ce63d36a3d8de0c8b8a081b634cd9ec295b19ac755e1890bf`.

Source format: PDF. All 15 of 15 rendered pages and the entire cached transcript reviewed. Hash refers to the downloaded PDF, not extracted text.

## Example and teaching

The consistent example uses remote-a/12 and remote-b/12 as different connections. The broken example marks remote-a/25 occupied without a LINK record, and maps Carol to a link owned by Bob.

Load “Missing records & ownership”. Find the missing occupied slot, missing LINK record and conflicting owner. Repair all three inventories until they agree. Then add a duplicate alias and see why a repeated key deserves attention.

See [PROMOTION.md](./PROMOTION.md) for original share copy and a teaching exercise.

## Accessibility and contributions

Native labeled controls, keyboard navigation, visible focus indicators, text results alongside decorative visuals, and responsive layouts. Report issues with the input, expected behavior and source section. User text is inserted as text, never executed as HTML.

## Publication

The daily runner runs the tests before repository and GitHub Pages publication. `ci/test.yml` is an inactive optional Actions template; no `.github/workflows` file is shipped with the current credential.

Original code is MIT licensed. Referenced RFCs retain their own notices. This independent project is not affiliated with the RFC Editor or IETF.
