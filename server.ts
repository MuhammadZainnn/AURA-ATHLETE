import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/coach", async (req, res) => {
    try {
      const { message, history, userProfile } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        return res.json({ 
          text: `**AURA COACH [DEMO MODE]**\n\nIt looks like the \`GEMINI_API_KEY\` is not active in your Secrets. Here is elite premium coaching guidance for your profile:\n\n- **Weight-to-Water Ratio**: Aim for ${userProfile?.weight ? Math.round(userProfile.weight * 35) : 2600} ml daily. You are currently tracking at ${userProfile?.dailyGoalWater || 2500} ml.\n- **Hydration Timing**: Drink 500ml of water immediately upon waking to trigger metabolic activation.\n- **Training Load**: For a weight of ${userProfile?.weight || 75} kg, aim for an active heart rate zone of **125 - 155 BPM** during cardio to optimize fat oxidation.\n- **Sleep Architecture**: Prioritize consistent bedtimes to maximize deep REM cycles.\n\n*To unlock real-time, dynamic AI fitness and nutrition plan curation, add your \`GEMINI_API_KEY\` in Settings > Secrets.*` 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Prepare system instruction with user metrics
      const systemInstruction = `You are AURA, an elite, high-performance athletic fitness and health coach inspired by brands like Nike, Gymshark, and Apple Fitness+.
The user's current profile is:
- Name: ${userProfile?.name || 'Athlete'}
- Weight: ${userProfile?.weight || '75'} kg
- Height: ${userProfile?.height || '180'} cm
- BMI: ${userProfile?.bmi || '23'}
- Goals: ${userProfile?.dailyGoalSteps || '10000'} steps, ${userProfile?.dailyGoalWorkoutMinutes || '45'} active minutes, ${userProfile?.dailyGoalWater || '2500'} ml water, sleep ${userProfile?.dailyGoalSleepHours || '8'} hours.

Maintain a premium, motivating, scientific, yet encouraging and athletic tone. Keep answers concise, scannable, and highly relevant to their profile. Format output in clean Markdown with bold condensed section headings. Suggest actionable workout adjustments, meal tweaks, or hydration tips based on their data. Keep explanations high-performance, short and professional.`;

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate coaching guidance" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
