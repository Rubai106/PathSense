export type ReasoningTraceStep = {
  title: string;
  detail?: string;
  tags?: string[];
  code?: string[];
  decision?: {
    title: string;
    description: string;
  };
  state: "done" | "active";
};

export const contextSource = {
  label: "img_9042_v2.jpg",
  promptPlaceholder: "Prompt AI to evaluate specific clearance or materials...",
};

export const reasoningTrace: ReasoningTraceStep[] = [
  {
    title: "Image Ingestion",
    detail: "Analyzed 1024x1024 input via Vision API.",
    state: "done",
  },
  {
    title: "Object Identification",
    tags: ["Handrail (x2)", "Tactile Paving", "Stairs"],
    state: "done",
  },
  {
    title: "Compliance Check: ADA Sec 4.8",
    code: ["slope = arctan(rise/run) = 4.8\u00b0", "max_allowable = 4.76\u00b0"],
    state: "done",
  },
  {
    title: "Final Decision Logic",
    decision: {
      title: "Non-Compliant",
      description: "Slope marginally exceeds standard ADA maximum. Recommend secondary evaluation.",
    },
    state: "active",
  },
];
