# Architecture Decision Records (ADRs)

This folder stores software design decisions for Neko and the reasons for each decision.

## Rules

1. **Design-Specific Only**: Record software design decisions (DI, database, serialization, networking, navigation, image loading, UI structure). Do not write ADRs for git rules, team process, bug fixes, or small features.
2. **Filename and Date (`yyyy-mm-dd`)**: Name each file `yyyy-mm-dd-<short-slug>.md` (for example, `2025-11-11-navigation3-type-safe-routing.md`). Add a `Date: yyyy-mm-dd` header that matches the date the decision took effect.
3. **Never Delete**: Do not delete an ADR. When a decision changes, create a new dated ADR and set the old ADR status to `Superseded by <newer-adr-filename>`.
4. **Newer Overrides Older**: When two ADRs conflict, follow the newer ADR.

## Index

| Date | Status | Title |
| :--- | :--- | :--- |
| — | Template | [ADR Template](template.md) |
| 2016-06-14 | Superseded | [Dependency Injection with Injekt and Constructor Defaults](2016-06-14-injekt-dependency-injection.md) |
| 2021-03-03 | Superseded | [Protobuf Backup Serialization and Wire Compatibility](2021-03-03-protobuf-backup-serialization.md) |
| 2022-09-15 | Superseded | [Typed Network Error Pipeline with Sandwich and kotlin-result](2022-09-15-sandwich-kotlin-result-network-errors.md) |
| 2025-08-15 | Superseded | [Image Loading with Coil 3](2025-08-15-coil3-image-loading.md) |
| 2025-11-11 | Superseded | [Type-Safe App Navigation with AndroidX Navigation 3](2025-11-11-navigation3-type-safe-routing.md) |
| 2026-04-21 | Superseded | [Local Persistence with AndroidX Room and Exported Schemas](2026-04-21-room-database-persistence.md) |
| 2026-12-24 | Superseded | [ViewModel Domain Controller Decomposition](2026-12-24-viewmodel-domain-controller-decomposition.md) |
| 2026-12-25 | Accepted | [React Native Platform Migration](2026-12-25-react-native-platform-migration.md) |
| 2026-12-25 | Accepted | [Protobuf Backup Codec in TypeScript](2026-12-25-protobuf-backup-typescript-codec.md) |
