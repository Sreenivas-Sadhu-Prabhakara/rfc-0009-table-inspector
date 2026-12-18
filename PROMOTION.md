# Sharing kit — Three Table Inspector

Prepared copy only. Wait for the runner to confirm the website is live before sharing.

## One-sentence benefit

Find missing or contradictory records when the same connection is described in several tables.

## Short share post

Three Table Inspector: Find missing or contradictory records when the same connection is described in several tables. A free browser tool inspired by RFC 9, with explicit historical limits and no tracking. https://sreenivas-sadhu-prabhakara.github.io/rfc-0009-table-inspector/

## Longer community post

A small idea from RFC 9 can still help us learn. RFC 9 organizes host software around three tables: a HOST bitmap says which link numbers are occupied, LINK records describe connections, and USER records connect a person’s local names to network identifiers. These overlapping views make cross-reference checks useful. We built Three Table Inspector so you can explore this idea directly: Edit three small inventories and audit whether occupied HOST slots, LINK ownership records and USER aliases refer to the same connections; download a plain-text diagnostic report. The consistent example uses remote-a/12 and remote-b/12 as different connections. The broken example marks remote-a/25 occupied without a LINK record, and maps Carol to a link owned by Bob. Original text schema, not RFC memory layout or wire encoding. One local host is modeled, using case-sensitive labels and application links 1–255. Link 0 is reserved and omitted. Pending entries consume a slot by model choice. The other-active allowance represents unseen usage sharing the same IMP. One USER mapping per LINK is a teaching constraint. Malformed rows are excluded from counts; no actual network state is verified. Official status is UNKNOWN (Legacy); this is an original educational interpretation, not current standards guidance. Inputs stay in your browser and the loaded tool works offline.

Try it after publication: https://sreenivas-sadhu-prabhakara.github.io/rfc-0009-table-inspector/
Source: https://github.com/Sreenivas-Sadhu-Prabhakara/rfc-0009-table-inspector
Official document: https://www.rfc-editor.org/rfc/rfc9.pdf
Errata: https://www.rfc-editor.org/errata_search.php?rfc=9

## Teaching exercise

Load “Missing records & ownership”. Find the missing occupied slot, missing LINK record and conflicting owner. Repair all three inventories until they agree. Then add a duplicate alias and see why a repeated key deserves attention.

Ask participants to distinguish source evidence from assumptions. Explain why the output is useful and what it cannot establish.

## Sharing notes

Suitable for programming learners, educators and maintainers learning cross-reference checks. Invite corrections with the relevant source section and a reproducible input. Share only in communities where this is welcome. No outreach has been sent; no social services are connected to this utility.
