import { describe, expect, it, vi } from "vitest";
import { buildTutorPrompt, createHybridTutorService, type HybridTutorProvider } from "../../client/src/lib/ai/hybridService";
import type { TutorRequest } from "../../shared/schemas";

const validRequest: TutorRequest = {
  task: "explain_word",
  inferenceMode: "prefer_on_device",
  requestId: "0bdb5ea2-71bc-4cd0-b8a1-23b9e6c83803",
  context: {
    lessonId: "greetings-1",
    lessonTitle: "Greetings",
    learningObjective: "Respond to a greeting.",
    sentenceArabic: "مَرْحَبًا",
    selectedArabic: "مَرْحَبًا",
    selectedMeaning: "hello",
    nearbyExamples: [],
    learnerLevel: "beginner",
    recentMistakeConcepts: [],
    dueReviewItems: [],
  },
};

function providerFor(
  content: string,
  inferenceSource = "on_device",
): HybridTutorProvider {
  const model = {
    initializeDeviceModel: vi.fn(async (_progress?: (value: number) => void) => {
      _progress?.(0.5);
    }),
    generate: vi.fn(async () => ({ content, inferenceSource })),
  };
  return {
    getDeviceAvailability: vi.fn(async () => "downloadable" as const),
    createModel: vi.fn(() => model),
  };
}

const validContent = JSON.stringify({
  explanation: "This is a greeting.",
  grammarNote: "It is used when meeting someone.",
  curriculumReferences: ["greetings-1"],
});

describe("Firebase hybrid tutor orchestration", () => {
  it("distinguishes device context overflow from service request limits", async () => {
    const provider = providerFor(validContent);
    provider.createModel = () => ({ initializeDeviceModel: async () => {}, generate: async () => { throw new DOMException("The input is too large.", "QuotaExceededError"); } });
    expect(await createHybridTutorService(provider).explain(validRequest)).toMatchObject({ kind: "fallback", reason: "context_too_large" });
  });

  it("keeps device grounding compact without cutting the Arabic or learner question", () => {
    const request = { ...validRequest, context: { ...validRequest.context, submittedQuestion: "Explain this exact word", learningObjective: "x".repeat(500), nearbyExamples: [{ arabic: "مثال", english: "example" }] } };
    const prompt = buildTutorPrompt(request);
    expect(prompt.length).toBeLessThan(1000);
    expect(prompt).toContain(request.context.sentenceArabic);
    expect(prompt).toContain(request.context.submittedQuestion);
    expect(prompt).not.toContain("x".repeat(500));
    expect(prompt).not.toContain('"nearbyExamples"');
  });

  it("does not call an unavailable model ready after a no-op SDK initialization", async () => {
    const provider = providerFor(validContent);
    provider.getDeviceAvailability = vi.fn(async () => "unavailable" as const);
    expect(await createHybridTutorService(provider).prepareDeviceModel()).toEqual({ kind: "unavailable" });
  });

  it("accepts nullable optional model fields and rejects undeclared output", async () => {
    const content = { explanation: "A greeting.", grammarNote: null, curriculumReferences: ["greetings-1"] };
    const result = await createHybridTutorService(providerFor(JSON.stringify(content))).explain(validRequest);
    expect(result.kind).toBe("ok");
    const injected = await createHybridTutorService(providerFor(JSON.stringify({ ...content, executable: "alert(1)" }))).explain(validRequest);
    expect(injected.kind).toBe("fallback");
  });

  it("supplies an explicit output contract to the device prompt", () => {
    expect(buildTutorPrompt(validRequest)).toContain("curriculumReferences");
  });

  it("times out a stalled provider without waiting for SDK cancellation", async () => {
    vi.useFakeTimers();
    try {
      const provider = providerFor(validContent);
      provider.createModel = () => ({ initializeDeviceModel: async () => {}, generate: () => new Promise(() => {}) });
      const pending = createHybridTutorService(provider).explain(validRequest);
      await vi.advanceTimersByTimeAsync(45_001);
      expect(await pending).toMatchObject({ kind: "fallback", reason: "timeout" });
    } finally { vi.useRealTimers(); }
  });

  it("rejects a response citing curriculum outside the supplied lesson", async () => {
    const result = await createHybridTutorService(providerFor(JSON.stringify({ explanation: "Hello", curriculumReferences: ["invented-lesson"] }))).explain(validRequest);
    expect(result).toMatchObject({ kind: "fallback", reason: "schema_mismatch" });
  });
  it("distinguishes an unsupported browser from an unavailable device model", async () => {
    const unsupported = providerFor(validContent);
    unsupported.getDeviceAvailability = vi.fn(async () => "unsupported_browser" as const);
    expect(await createHybridTutorService(unsupported).getDeviceAvailability()).toEqual({ kind: "unsupported_browser" });
    const unavailable = providerFor(validContent);
    unavailable.getDeviceAvailability = vi.fn(async () => "unavailable" as const);
    expect(await createHybridTutorService(unavailable).getDeviceAvailability()).toEqual({ kind: "unavailable" });
  });

  it("uses the selected inference mode and reports the actual source", async () => {
    const provider = providerFor(validContent, "in_cloud");
    const service = createHybridTutorService(provider);
    const result = await service.explain(validRequest);

    expect(provider.createModel).toHaveBeenCalledWith("prefer_on_device");
    expect(result.kind).toBe("ok");
    if (result.kind === "ok") {
      expect(result.response.inferenceSource).toBe("in_cloud");
      expect(result.response.explanation).toBe("This is a greeting.");
    }
  });

  it("supports all four Firebase inference modes", async () => {
    for (const inferenceMode of [
      "prefer_on_device",
      "only_on_device",
      "prefer_in_cloud",
      "only_in_cloud",
    ] as const) {
      const provider = providerFor(validContent);
      const service = createHybridTutorService(provider);
      await service.explain({ ...validRequest, inferenceMode });
      expect(provider.createModel).toHaveBeenCalledWith(inferenceMode);
    }
  });

  it("rejects malformed model JSON without displaying it as tutor content", async () => {
    const service = createHybridTutorService(providerFor("<script>alert(1)</script>"));
    const result = await service.explain(validRequest);
    expect(result.kind).toBe("fallback");
    if (result.kind === "fallback") expect(result.reason).toBe("schema_mismatch");
  });

  it("falls back when the explanation is primarily Arabic instead of instructional English", async () => {
    const arabicContent = JSON.stringify({ explanation: "هذا شرح باللغة العربية وليس باللغة الإنجليزية", curriculumReferences: [] });
    const result = await createHybridTutorService(providerFor(arabicContent)).explain(validRequest);
    expect(result.kind).toBe("fallback");
    if (result.kind === "fallback") expect(result.reason).toBe("wrong_language_response");
  });

  it("does not claim an inference source when the SDK omits it", async () => {
    const service = createHybridTutorService(providerFor(validContent, ""));
    const result = await service.explain(validRequest);
    expect(result.kind).toBe("fallback");
    if (result.kind === "fallback") expect(result.reason).toBe("source_unavailable");
  });

  it("classifies provider errors into a safe learner message", async () => {
    const provider = providerFor(validContent);
    provider.createModel = vi.fn(() => ({
      initializeDeviceModel: vi.fn(async () => undefined),
      generate: vi.fn(async () => { throw new Error("429 quota exceeded"); }),
    }));
    const result = await createHybridTutorService(provider).explain(validRequest);
    expect(result.kind).toBe("fallback");
    if (result.kind === "fallback") expect(result.reason).toBe("rate_limited");
  });

  it("prepares a device model only when called and reports download progress", async () => {
    const provider = providerFor(validContent);
    const service = createHybridTutorService(provider);
    const updates: number[] = [];
    const status = await service.prepareDeviceModel((progress) => updates.push(progress));
    expect(provider.createModel).toHaveBeenCalledWith("only_on_device");
    expect(updates).toContain(0.5);
    expect(status.kind).toBe("downloadable");
  });

  it("short-circuits cancelled requests before the provider call", async () => {
    const provider = providerFor(validContent);
    const controller = new AbortController();
    controller.abort();
    const result = await createHybridTutorService(provider).explain(validRequest, controller.signal);
    expect(result.kind).toBe("cancelled");
    expect(provider.createModel).not.toHaveBeenCalled();
  });
});
