/** Compatible cloud/device output schemas, validated by the shared tutor contract. */
export const CLOUD_MODEL = "gemini-3.5-flash-lite";
export const TUTOR_TIMEOUT_MS = 45_000;
const optionalText = (maxLength: number) => ({ type: ["string", "null"], maxLength });
export const tutorJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    explanation: { type: "string", minLength: 1, maxLength: 800 },
    grammarNote: optionalText(500),
    exampleArabic: optionalText(300),
    exampleEnglish: optionalText(300),
    practiceQuestion: optionalText(300),
    practiceAnswer: optionalText(300),
    confidenceOrLimitations: optionalText(300),
    curriculumReferences: { type: "array", maxItems: 5, items: { type: "string", maxLength: 100 } },
  },
  required: ["explanation", "curriculumReferences"],
};

// A small device constraint avoids spending its context window on optional
// output fields. This remains a strict subset of the shared validated contract.
export const deviceTutorJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    explanation: { type: "string", maxLength: 800 },
    curriculumReferences: { type: "array", items: { type: "string" }, maxItems: 2 },
  },
  required: ["explanation", "curriculumReferences"],
};
