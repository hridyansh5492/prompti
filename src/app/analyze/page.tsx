import type { Metadata } from "next";
import WorkloadEditor from "@/components/workload-editor";

export const metadata: Metadata = {
  title: "Analyse your workload | Prompti",
  description: "Compare LLM token costs across providers and identify potential savings.",
};

export default function AnalyzePage() {
  return <WorkloadEditor />;
}
