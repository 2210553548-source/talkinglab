import { AIFeedback } from "../types";

export const analyzeExercise = async (transcript: string, userSummary: string): Promise<AIFeedback> => {
  try {
    const response = await fetch("/api/extract", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ transcript, userSummary }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "请求 API 失败");
    }

    const data = await response.json();
    return data as AIFeedback;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    const errMessage = error instanceof Error ? error.message : String(error);

    if (errMessage.includes("429") || errMessage.includes("quota")) {
      const time = new Date().toLocaleTimeString('zh-CN');
      throw new Error(`系统运行正常，但 Google 免费版 API 繁忙 (429)。请稍后再试。\n[最后检测时间: ${time}]`);
    }

    throw new Error(`AI 请求失败 (${errMessage})。`);
  }
};
