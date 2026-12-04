import { mergeContents } from "@expo/config-plugins/build/utils/generateCode";
import {
  ConfigPlugin,
  withEntitlementsPlist,
  withInfoPlist,
  withPodfile,
} from "expo/config-plugins";

// CocoaPods Trunk no longer accepts new versions, so the native SDK is installed from its git tag.
// The tag is the version ios/OpenWearablesRNSDK.podspec depends on: change both together.
const HEALTH_SDK_GIT = "https://github.com/horakivo/open_wearables_ios_sdk.git";
const HEALTH_SDK_VERSION = "0.20.0";

export interface OpenWearablesIOSPluginProps {
  healthShareUsage?: string;
  healthUpdateUsage?: string;
}

const withOpenWearablesIOS: ConfigPlugin<OpenWearablesIOSPluginProps> = (
  config,
  options = {}
) => {
  const {
    healthShareUsage = "Allow access to your health data.",
    healthUpdateUsage = "Allow updates to your health data.",
  } = options;

  // Add HealthKit entitlements
  config = withEntitlementsPlist(config, (config) => {
    config.modResults["com.apple.developer.healthkit"] = true;
    config.modResults["com.apple.developer.healthkit.background-delivery"] =
      true;
    return config;
  });

  // Add Info.plist usage descriptions & BGTask identifiers
  config = withInfoPlist(config, (config) => {
    config.modResults["NSHealthShareUsageDescription"] = healthShareUsage;
    config.modResults["NSHealthUpdateUsageDescription"] = healthUpdateUsage;

    // Merge instead of replace so consumer-set modes (e.g. "remote-notification"
    // for push) survive when this plugin runs.
    const existingBackgroundModes =
      (config.modResults["UIBackgroundModes"] as string[] | undefined) ?? [];

    config.modResults["UIBackgroundModes"] = Array.from(
      new Set([...existingBackgroundModes, "fetch", "processing"])
    );

    const existingBGTaskIdentifiers =
      (config.modResults["BGTaskSchedulerPermittedIdentifiers"] as
        | string[]
        | undefined) ?? [];

    config.modResults["BGTaskSchedulerPermittedIdentifiers"] = Array.from(
      new Set([
        ...existingBGTaskIdentifiers,
        "com.openwearables.healthsdk.task.refresh",
        "com.openwearables.healthsdk.task.process",
      ])
    );

    return config;
  });

  // Install the native SDK from its git tag
  config = withPodfile(config, (config) => {
    config.modResults.contents = mergeContents({
      tag: "open-wearables-health-sdk",
      src: config.modResults.contents,
      newSrc: `  pod 'OLHealthKitSDK', :git => '${HEALTH_SDK_GIT}', :tag => '${HEALTH_SDK_VERSION}'`,
      anchor: /use_expo_modules!/,
      offset: 0,
      comment: "#",
    }).contents;
    return config;
  });

  return config;
};

export default withOpenWearablesIOS;
