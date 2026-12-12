# Elevate study data architecture

Approved product direction: local-first studying, optional connectivity, automatic smart merge by default, manual review and selective reset.

## Records
Use stable material/version/lesson/question IDs. Each operation has a unique ID, originating device ID, logical revision and timestamp. Store local changes durably before attempting network sync. Separate reading sessions, bookmarks, highlights, recall attempts, STQ attempts, URQ attempts and preferences. Never store passwords. Scope local and remote records by profile.

## Merge
Union independent records and immutable attempts by ID; never double-count a question toward completion. Preserve source device and attempt history. Derive mastery from ordered attempts under the active reset generation. Concurrent edits to the same annotation require review; deletions are explicit tombstones, not missing records. Offer smart merge, manual review by device/category/item, and offline-only mode. Review exclusions must be recorded so rejected changes do not repeatedly reappear. Keep device-specific preferences optional.

## Reset
Retake creates a new attempt. Reset mastery starts a new mastery generation without deleting historical attempts. Reset selected progress creates a scoped reset marker (material, lesson, category). Stale offline operations from an earlier generation must not silently restore reset progress; offer explicit recovery/review. Preserve unselected categories. Require confirmation and offer a backup before destructive operations. Recovery creates new operations rather than rolling back shared history.

## Resume
Store independent reading sessions per device, including stable passage anchor and last activity. Offer latest available session and recent alternatives. Offline devices can only display locally known sessions until reconnecting.

## Acceptance tests
- Independent offline and online attempts merge without duplicates.
- Bookmarks/highlights from two devices combine; manual selection preserves only chosen changes.
- Conflicting edits and delete/edit conflicts are reviewable.
- Reset on one device cannot be undone by stale offline sync.
- Retake preserves history; mastery reset preserves history but clears active mastery.
- Reopening offline preserves local changes and resume position.
- Account isolation, backup/recovery, and interrupted sync are tested.
- Public lab uses fictional study content only.

This is a design specification, not an implemented or verified sync engine.
