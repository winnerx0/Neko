# React Native Platform Migration

- **Date**: 2026-12-25
- **Status**: Accepted
- **Supersedes**: 2016-06-14-injekt-dependency-injection.md, 2022-09-15-sandwich-kotlin-result-network-errors.md, 2025-08-15-coil3-image-loading.md, 2025-11-11-navigation3-type-safe-routing.md, 2026-04-21-room-database-persistence.md, 2026-12-24-viewmodel-domain-controller-decomposition.md

## Context

Neko is currently an Android-only Kotlin and Jetpack Compose application across `:app`, `:core`, `:constants`, and `:baselineprofile`. Rewriting Neko in React Native (TypeScript, New Architecture, Hermes) enables a unified TypeScript architecture and future cross-platform support. The rewrite spans 923 main Kotlin files, 240 test files, Room schema v46, 6 trackers, 9 merged sources, and Android-specific native integrations.

## Decision

Rewrite Neko inside `rn/` as a Bare React Native TypeScript application while keeping the legacy Android Gradle project intact until feature parity is verified.

1. **Dependency injection**: Replace Injekt with a typed `ServiceContainer` factory and explicit parameter defaults for unit tests.
2. **Error pipeline**: Replace Sandwich and `kotlin-result` with `neverthrow` `Result<T, AppError>` and typed HTTP error mappers.
3. **Persistence**: Replace Room with SQLite (`@op-engineering/op-sqlite` and `drizzle-orm`) mirroring all 13 tables in `app/schemas/org.nekomanga.data.database.AppDatabase/46.json`. Store preferences in `react-native-mmkv` and credentials in platform secure storage.
4. **Navigation**: Replace AndroidX Navigation 3 with React Navigation v7 using typed route definitions and adaptive bottom/side navigation.
5. **Images and native integrations**: Use React Native image loading paired with custom Kotlin TurboModules for OkHttp/DoH/TLS, `ComixDescrambler`, tall-image decoding, SAF storage, WorkManager foreground services, WebView challenge solving, biometrics, S-Pen actions, and self-update support.
6. **State decomposition**: Keep modular domain controller boundaries using focused Zustand stores and hooks with immutable state slices.

The legacy Android modules remain under the superseded ADR rules until cutover completes.

## Alternatives Rejected

- **Single-commit in-place rewrite**: Rejected because it breaks builds and removes reference code before parity tests pass.
- **Standard Expo Go workflow**: Rejected because Neko requires custom native TurboModules for OkHttp, image descrambling, SAF storage, and foreground sync services.

## Consequences

- **Positive**: Both apps build independently during migration. TypeScript tests, linting, and typechecks run fast on standard runners. Existing Room schemas and ADRs remain preserved for reference.
- **Trade-offs**: The repository temporarily holds two toolchains (Gradle and npm/Metro). Platform-specific features still require Kotlin TurboModules and Android CI builds.
