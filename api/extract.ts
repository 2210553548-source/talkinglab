import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

export default async function handler(req: any, res: any) {
    // Only allow POST requests
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { transcript, userSummary } = req.body;

    if (!transcript || !userSummary) {
        return res.status(400).json({ error: "Missing transcript or userSummary" });
    }

    // Use the environment variable configured in Vercel
    const apiKey = process.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: "API Key 未配置，请在 Vercel 中检查 VITE_GEMINI_API_KEY" });
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: SchemaType.OBJECT,
                    properties: {
                        analysis: { type: SchemaType.STRING, description: "核心逻辑点评" },
                        strengths: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING }, description: "做得好的关键点" },
                        improvements: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING }, description: "改进空间或肯定语" },
                        refinedSummary: { type: SchemaType.STRING, description: "极致版本" },
                        score: { type: SchemaType.NUMBER, description: "逻辑分" }
                    },
                    required: ["analysis", "strengths", "improvements", "refinedSummary", "score"]
                }
            }
        });

        const prompt = `
      作为一名【逻辑思维与表达大师】，请对比「原文逐字稿」和「用户提炼」，进行深度复盘。
      
      【核心原则】：
      - 追求“言之有物”与“极致精简”。
      - 如果用户的提炼已经非常精准、逻辑清晰且无冗余，请给出高分（90+），并直接指出其达到了“大师级水平”，无需强行给出优化版本。
      
      【输入内容】：
      - 原文：${transcript}
      - 用户提炼：${userSummary}
      
      【任务】：
      1. 逻辑诊断：分析提炼是否抓住了原文的核心冲突或关键点。
      2. 亮点：肯定用户做得好的地方（逻辑层级、动词使用、结构化等）。
      3. 建议：如果确实存在冗余、逻辑跳跃或错位，请指出。如果已近乎完美，请在此项填写“逻辑已极度精纯，无需额外修改”。
      4. 参考版：提供一个更进一步的“金句化”版本。如果用户版本已是最佳，则保持原样。
      5. 打分：0-100（90+ 代表具备出版/专业演讲水准）。
    `;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        res.status(200).json(JSON.parse(responseText));
    } catch (error: any) {
        console.error("Vercel AI Endpoint Error:", error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
}
