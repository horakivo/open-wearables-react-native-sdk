import { NativeModule, requireNativeModule } from "expo-modules-core";
import {
  Endpoints,
  HealthDataType,
  OpenWearablesModuleEvents,
  HealthDataProvider,
  OWLogLevel,
  StoredCredentials,
  SyncStatus,
  WorkoutRouteAccess,
} from "./OpenWearables.types";

declare class OpenWearablesModule extends NativeModule<OpenWearablesModuleEvents> {
  // MARK: - Configure
  /** Throws when an endpoint is not an absolute http(s) URL. */
  configure(endpoints: Endpoints): void;

  // MARK: - Auth
  signIn(
    userId: string,
    accessToken: string | null,
    refreshToken: string | null,
    apiKey: string | null
  ): Promise<void>;
  signOut(): Promise<void>;
  updateTokens(accessToken: string, refreshToken: string | null): void;
  restoreSession(): string | null;
  isSessionValid(): boolean;

  // MARK: - HealthKit Authorization
  requestAuthorization(types: HealthDataType[]): Promise<boolean>;

  // MARK: - Sync
  setSyncInterval(minutes: number): void;
  startBackgroundSync(syncDaysBack: number | null): Promise<boolean>;
  stopBackgroundSync(): Promise<void>;
  syncNow(): Promise<void>;
  isSyncActive(): boolean;
  getSyncStatus(): SyncStatus;
  resumeSync(): Promise<boolean>;
  resetAnchors(): void;
  getStoredCredentials(): StoredCredentials;

  // MARK: - Per-type sync
  /** Stops syncing these types and keeps what was already sent. Survives restarts; cleared on sign-out. */
  pauseTypes(types: HealthDataType[]): Promise<void>;
  /** Syncs these types again from where they stopped, or reads their whole history when that's no longer possible. */
  resumeTypes(types: HealthDataType[]): Promise<void>;
  getPausedTypes(): HealthDataType[];
  /** Reads these types' whole history again and uploads it. Resolves once scheduled, not when finished. */
  resyncTypes(types: HealthDataType[]): Promise<void>;

  // MARK: - Workout routes (Android / Health Connect)
  // HealthKit sends a route with its workout once `HealthDataType.WorkoutRoute` is authorized, so
  // on iOS these resolve `false` / `unavailable`.
  /**
   * Whether the user allowed this app to read every workout's route. Health Connect returns
   * routes only with that access, and only while the app is on screen.
   */
  hasWorkoutRouteAccess(): Promise<boolean>;
  /**
   * Asks for that access through Health Connect's route dialog, which exists only for a workout
   * of the last 30 days that has a route. Call it from a user action. For anything but `granted`
   * the user can still allow routes in Health Connect's settings (`openHealthConnectSettings`).
   *
   * Health Connect hands over routes written by other apps only while this app is on screen.
   * Workouts synced before access was granted, or while the app was in the background, were sent
   * without theirs and are not revisited: once `hasWorkoutRouteAccess()` is true, call
   * `resyncTypes([HealthDataType.Workout])` and keep the app on screen while it runs. That call
   * only schedules the read (and skips a paused or untracked workout type), so the type leaving
   * `getSyncStatus().resyncingTypes` means the read is no longer pending, not that every route
   * arrived.
   */
  requestWorkoutRouteAccess(): Promise<WorkoutRouteAccess>;
  /**
   * Opens Health Connect. The exercise routes setting is under App permissions, this app,
   * "Additional access"; Health Connect does not let an app open that screen directly.
   * Resolves `false` when Health Connect could not be opened.
   */
  openHealthConnectSettings(): Promise<boolean>;

  // MARK: - Providers
  getAvailableProviders(): HealthDataProvider[];
  setProvider(providerId: string): boolean;

  // MARK: - Logs
  setLogLevel(logLevel: OWLogLevel): void;
  getLogLevel(): OWLogLevel;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<OpenWearablesModule>(
  "OpenWearablesHealthSDK"
);
