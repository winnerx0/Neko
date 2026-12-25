/**
 * TypeScript interface specifications for custom native TurboModules.
 * Concrete Kotlin implementations live under rn/android/ and are built by CI.
 */
export interface StorageNativeModule {
  pickDownloadDirectory(): Promise<string | null>;
  listChapterFiles(chapterPath: string): Promise<readonly string[]>;
  deletePath(path: string): Promise<boolean>;
  writeFile(path: string, base64Contents: string): Promise<boolean>;
}

export interface ImageDecoderNativeModule {
  getImageDimensions(
    uri: string,
  ): Promise<{ readonly width: number; readonly height: number }>;
  descrambleComixTile(
    sourceUri: string,
    headers: Record<string, string>,
  ): Promise<string>;
}

export interface NetworkNativeModule {
  configureDoh(providerId: number): Promise<void>;
  getCookies(url: string): Promise<string>;
  clearCookies(): Promise<void>;
}

export interface BackgroundSyncNativeModule {
  enqueueJob(jobName: string, payloadJson: string): Promise<string>;
  cancelJob(jobName: string): Promise<void>;
}

export interface WebViewChallengeNativeModule {
  solveChallenge(url: string, userAgent: string): Promise<string>;
}

export interface AppUpdaterNativeModule {
  downloadAndPromptInstall(apkUrl: string): Promise<void>;
}

export interface CrashHandlerNativeModule {
  recordError(message: string, stack: string): void;
  setUserKey(key: string, value: string): void;
}

export interface HardwareInputNativeModule {
  setVolumeKeyNavigationEnabled(enabled: boolean): void;
  setSPenActionsEnabled(enabled: boolean): void;
}

export interface NotificationNativeModule {
  showIncognitoNotification(enabled: boolean): void;
  showSessionExpiredNotification(): void;
  cancelAllProgress(): void;
}
