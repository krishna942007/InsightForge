// OpenRouter API utilities
const OPENROUTER_API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
const MODEL = "google/gemini-2.0-flash-001";

export const callAI = async (prompt: string) => {
    if (!OPENROUTER_API_KEY) {
        console.warn("OpenRouter API key not found. Please set NEXT_PUBLIC_OPENROUTER_API_KEY.");
        return "AI model is offline. Please check your configuration.";
    }

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:3000", // Required by OpenRouter for some models
                "X-Title": "InsightForge"
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: "user", content: prompt }]
            })
        });

        const data = await response.json();
        console.log("OpenRouter API Response:", JSON.stringify(data, null, 2));

        if (data.error) {
            return `AI Error: ${data.error.message || "Unknown error"}`;
        }

        return data.choices?.[0]?.message?.content || "No response from AI.";
    } catch (error) {
        console.error("OpenRouter API Connection Error:", error);
        return "Error connecting to AI service.";
    }
};

// Maintain compatibility for components already using callGemini
export const callGemini = callAI;

export const fetchSimulatedInsights = async () => {
    return new Promise((resolve) => setTimeout(() => resolve([
        { id: "1", title: "Quantum Entanglement verified in macroscopic scale", relevance: 98 },
        { id: "2", title: "CRISPR-Cas9 edits linked to reduced longevity in specific taxa", relevance: 85 },
        { id: "3", title: "New exoplanet atmospheric models predict liquid water", relevance: 72 }
    ]), 1000));
};

export const streamSimulatedAIResponse = async (prompt: string, onChunk: (text: string) => void) => {
    const fullResponse = await callAI(prompt);
    
    // Simulate streaming for the UI effect
    let index = 0;
    return new Promise<void>((resolve) => {
        const interval = setInterval(() => {
            if (index < fullResponse.length) {
                const chunkSize = Math.floor(Math.random() * 10) + 5;
                const chunk = fullResponse.substring(index, index + chunkSize);
                onChunk(chunk);
                index += chunkSize;
            } else {
                clearInterval(interval);
                resolve();
            }
        }, 20);
    });
};

export const summarizeDocument = async (filename: string, content?: string) => {
    const prompt = `Please provide a professional, concise scientific summary (approx 50-80 words) of the document titled "${filename}". ${content ? `Content snippets: ${content}` : ""}`;
    return await callAI(prompt);
};

export const runSimilarityCheck = async (files: string[]) => {
    const prompt = `Compare these documents and provide a JSON similarity analysis: ${files.join(", ")}. Return a JSON object with overallSimilarity (0-100) and an array of matches, where each match has source, target, similarity (0-100), level (high/low), excerpt, and status (e.g., Flagged - Missing Citation). ONLY RETURN JSON.`;
    const response = await callAI(prompt);
    try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        return JSON.parse(jsonMatch ? jsonMatch[0] : response);
    } catch (e) {
        return { overallSimilarity: 0, matches: [] };
    }
};
