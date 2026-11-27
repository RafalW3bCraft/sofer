import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
} from "firebase/ai";
import type { InferenceMode as FirebaseInferenceMode } from "firebase/ai";
import { firebaseApp, initializeSoferAppCheck } from "../firebase/config";
import type {
  DeviceAvailability,
  HybridTutorModel,
  HybridTutorProvider,
} from "./hybridService";
import type { InferenceModeValue } from "../../../../shared/schemas";

import { supportsChromeDeviceInference, inferenceModeForBrowser } from "./browserSupport";
import { CLOUD_MODEL, TUTOR_TIMEOUT_MS, tutorJsonSchema, deviceTutorJsonSchema } from "../../../../shared/tutorContract";

function toFirebaseMode(mode: InferenceModeValue): FirebaseInferenceMode {
  switch (mode) {
    case "prefer_on_device": return InferenceMode.PREFER_ON_DEVICE;
    case "only_on_device": return InferenceMode.ONLY_ON_DEVICE;
    case "prefer_in_cloud": return InferenceMode.PREFER_IN_CLOUD;
    case "only_in_cloud": return InferenceMode.ONLY_IN_CLOUD;
  }
}

interface LanguageModelWindow extends Window {
  LanguageModel?: {
    availability(): Promise<"available" | "downloadable" | "downloading" | "unavailable">;
  };
}

function chromeDesktopSupportsPromptApi(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands: Array<{ brand: string }> } }).userAgentData?.brands;
  return supportsChromeDeviceInference(navigator.userAgent, brands);
}

export function createFirebaseTutorProvider(): HybridTutorProvider | null {
  if (!firebaseApp || !initializeSoferAppCheck()) return null;
  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true });
  const models = new Map<InferenceModeValue, HybridTutorModel>();

  return {
    async getDeviceAvailability(): Promise<DeviceAvailability> {
      if (!chromeDesktopSupportsPromptApi()) return "unsupported_browser";
      const languageModel = (window as LanguageModelWindow).LanguageModel;
      if (!languageModel) return "unavailable";
      try {
        return await languageModel.availability();
      } catch {
        return "unavailable";
      }
    },

    createModel(mode: InferenceModeValue): HybridTutorModel {
      const cached = models.get(mode);
      if (cached) return cached;
      const model = getGenerativeModel(ai, {
        mode: toFirebaseMode(inferenceModeForBrowser(mode, chromeDesktopSupportsPromptApi())),
        inCloudParams: {
          model: CLOUD_MODEL,
          generationConfig: {
            maxOutputTokens: 450,
            responseMimeType: "application/json",
            responseJsonSchema: tutorJsonSchema,
          },
        },
        onDeviceParams: {
          createOptions: {
            expectedInputs: [{ type: "text", languages: ["en"] }],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
          },
          promptOptions: { responseConstraint: deviceTutorJsonSchema },
        },
      }, { timeout: TUTOR_TIMEOUT_MS });
      const wrapper: HybridTutorModel = {
        initializeDeviceModel: (onProgress) => model.initializeDeviceModel(onProgress),
        async generate(prompt, signal) {
          const result = await model.generateContent(
            prompt,
            signal ? { signal } : undefined,
          );
          return {
            content: result.response.text(),
            inferenceSource: result.response.inferenceSource,
          };
        },
      };
      models.set(mode, wrapper);
      return wrapper;
    },
  };
}

export { CLOUD_MODEL };
