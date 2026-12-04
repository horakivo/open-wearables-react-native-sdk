export type OpenWearablesModuleEvents = {
  onLog: (params: LogEventPayload) => void;
  onAuthError: (params: AuthErrorEventPayload) => void;
};

export type LogEventPayload = {
  message: string;
};

export type AuthErrorEventPayload = {
  statusCode: number;
  message: string;
};

export enum OWLogLevel {
  None = 0,
  Always = 1,
  Debug = 2,
}

export enum HealthDataType {
  // Activity & Mobility
  Steps = "steps",
  DistanceWalkingRunning = "distanceWalkingRunning",
  DistanceCycling = "distanceCycling",
  DistanceSwimming = "distanceSwimming",
  FlightsClimbed = "flightsClimbed",
  WalkingSpeed = "walkingSpeed",
  WalkingStepLength = "walkingStepLength",
  WalkingAsymmetryPercentage = "walkingAsymmetryPercentage",
  WalkingDoubleSupportPercentage = "walkingDoubleSupportPercentage",
  SixMinuteWalkTestDistance = "sixMinuteWalkTestDistance",
  ActiveEnergy = "activeEnergy",
  BasalEnergy = "basalEnergy",

  // Workout samples. Each platform reads the ids it has a record type for and ignores the
  // rest: HealthKit has sport-specific speed/power, Health Connect has generic ones.
  TotalEnergy = "totalEnergy", // Android
  ElevationGained = "elevationGained", // Android
  SwimmingStrokeCount = "swimmingStrokeCount", // iOS
  Speed = "speed", // Android
  RunningSpeed = "runningSpeed", // iOS 16+
  CyclingSpeed = "cyclingSpeed", // iOS 17+
  Power = "power", // Android
  RunningPower = "runningPower", // iOS 16+
  CyclingPower = "cyclingPower", // iOS 17+
  StepsCadence = "stepsCadence", // Android
  CyclingCadence = "cyclingCadence", // both

  // Heart & Cardiovascular
  HeartRate = "heartRate",
  RestingHeartRate = "restingHeartRate",
  HeartRateVariabilitySDNN = "heartRateVariabilitySDNN",
  Vo2Max = "vo2Max",
  OxygenSaturation = "oxygenSaturation",
  RespiratoryRate = "respiratoryRate",

  // Body Measurements
  BodyMass = "bodyMass",
  Height = "height",
  Bmi = "bmi",
  BodyFatPercentage = "bodyFatPercentage",
  LeanBodyMass = "leanBodyMass",
  WaistCircumference = "waistCircumference",
  BodyTemperature = "bodyTemperature",
  /** Nightly wrist temperature (iOS 16+, Apple Watch Series 8+). Absolute °C. */
  AppleSleepingWristTemperature = "appleSleepingWristTemperature", // iOS
  /** Nightly skin temperature as a delta from the device baseline, °C. */
  SkinTemperature = "skinTemperature", // Android

  // Blood & Metabolic
  BloodGlucose = "bloodGlucose",
  InsulinDelivery = "insulinDelivery",
  BloodPressureSystolic = "bloodPressureSystolic",
  BloodPressureDiastolic = "bloodPressureDiastolic",
  BloodPressure = "bloodPressure",

  // Sleep & Mindfulness
  Sleep = "sleep",
  MindfulSession = "mindfulSession",

  // Reproductive Health
  MenstrualFlow = "menstrualFlow",
  CervicalMucusQuality = "cervicalMucusQuality",
  OvulationTestResult = "ovulationTestResult",
  SexualActivity = "sexualActivity",

  // Nutrition
  DietaryEnergyConsumed = "dietaryEnergyConsumed",
  DietaryCarbohydrates = "dietaryCarbohydrates",
  DietaryProtein = "dietaryProtein",
  DietaryFatTotal = "dietaryFatTotal",
  DietaryWater = "dietaryWater",

  // Workout
  Workout = "workout",
  /**
   * iOS only: requested together with `Workout`, each workout is sent with its GPS route.
   * It is read with the workout, never synced as records of its own. Ignored on Android.
   */
  WorkoutRoute = "workoutRoute",

  // Aliases
  RestingEnergy = "restingEnergy",
  BloodOxygen = "bloodOxygen",
}

export type HealthDataProvider = {
  id: string;
  displayName: string;
  isAvailable: boolean;
};

export type StoredCredentials = {
  userId: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  apiKey: string | null;
  isSyncActive: boolean;
  /** `"apple"` on iOS; `"google"` or `"samsung"` on Android; null when none is selected. */
  provider: string | null;
  // The native SDKs report more than is named here (the configured endpoints among them).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export type SyncStatus = {
  hasResumableSession: boolean;
  sentCount: number;
  completedTypes: number;
  isFullExport: boolean;
  /** False while the initial full historical export is still pending or in progress. */
  initialExportDone: boolean;
  /** True while a sync round is currently in flight. */
  isSyncing: boolean;
  /** ISO8601 timestamp of the current sync session, or null when there is none. */
  createdAt: string | null;
  /** `"running"` or `"idle"`; Android also reports `"scheduled"` and `"unknown"` for its WorkManager job. */
  syncState?: "running" | "scheduled" | "idle" | "unknown";
  /** Types paused with `pauseTypes`. */
  pausedTypes?: string[];
  /** Types whose history is being read again after `resyncTypes` or a resume without an anchor. */
  resyncingTypes?: string[];
  // The native SDKs report more than is named here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

/**
 * Where the SDK sends each request. Every URL is absolute and used as is, except
 * that `{user_id}` is replaced with the signed-in user's id (and, on Android,
 * `{provider}` in `disconnect`). Without `tokenRefresh` the SDK does not refresh
 * tokens (sign in with an API key); without `disconnect` sign-out skips the
 * server-side disconnect.
 */
export type Endpoints = {
  sync: string;
  logs: string;
  tokenRefresh?: string;
  disconnect?: string;
};

/** How `requestWorkoutRouteAccess` ended. */
export type WorkoutRouteAccess =
  /** The app may read every workout's route while it is on screen. */
  | "granted"
  /**
   * Access to all routes was not granted: the user declined or allowed one route only, or Health
   * Connect closed its dialog by itself (after an earlier "Don't allow").
   */
  | "denied"
  /**
   * No workout to ask with was found: the search covers the last 30 days (their newest 1,000
   * workouts) for one whose route another app wrote. The user can still allow routes in Health
   * Connect's settings.
   */
  | "noRecentRoute"
  /** No Health Connect, no exercise permission, or no screen to show the dialog on (or it closed meanwhile). Always on iOS. */
  | "unavailable";
