# Protobuf Backup Codec in TypeScript

- **Date**: 2026-12-25
- **Status**: Accepted
- **Supersedes**: 2021-03-03-protobuf-backup-serialization.md

## Context

Neko users rely on compact `.tachibk` and `.proto.gz` backup files compatible across versions and Tachiyomi forks. The React Native rewrite must read backups created by the native Kotlin app and write backups that the native app can restore.

## Decision

Keep the exact protobuf wire format defined by the Kotlin `@ProtoNumber` annotations in `eu.kanade.tachiyomi.data.backup.models`. Define matching `.proto` contracts under `rn/src/data/backup/proto/` and encode or decode them in TypeScript using `@bufbuild/protobuf` with gzip compression.

Do not reuse, remove, or renumber any shipped field number, including deprecated Neko fields `900` and `902`.

## Alternatives Rejected

- **JSON-only backups**: Rejected because JSON breaks compatibility with existing `.tachibk` files and produces much larger archives.
- **New incompatible protobuf schema**: Rejected because users migrating from native Neko would lose restore support.

## Consequences

- **Positive**: Existing `.tachibk` and `.proto.gz` archives stay valid across the Kotlin and React Native apps.
- **Trade-offs**: Every backup field change requires updating both the `.proto` schema and wire-compatibility fixture tests.
