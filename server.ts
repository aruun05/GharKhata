import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini SDK lazily
let aiInstance: GoogleGenAI | null = null;
function getGeminiAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // Return a dummy object or throw a clear error but we also want a graceful fallback so the app
      // is always highly usable even if the user hasn't added the secret immediately.
      console.warn("GEMINI_API_KEY is not defined in environment secrets. Using AI simulation fallbacks.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

const app = express();
const PORT = 3000;

// Increase request payload size for base64 bill scanning
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// 1. Voice Expense Entry Endpoint
app.post("/api/voice-entry", async (req, res) => {
  try {
    const { phrase, language } = req.body;
    if (!phrase || phrase.trim() === "") {
      return res.status(400).json({ error: "Voice transcription/phrase is required" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      // Smart Fallback Parser if API Key is not set or placeholder
      console.log("Using Mock Voice Parser because GEMINI_API_KEY is missing/placeholder");
      const cleanPhrase = phrase.toLowerCase();
      let amount = 150;
      let name = "Voice Entry Item";
      let category = "Grocery";
      let paymentMethod = "UPI";

      // Simple regex parser
      const amtMatch = cleanPhrase.match(/(\d+)/);
      if (amtMatch) {
         amount = parseInt(amtMatch[1]);
      }

      if (cleanPhrase.includes("sabzi") || cleanPhrase.includes("vegetable") || cleanPhrase.includes("veg")) {
        category = "Vegetable";
        name = "Sabzi Mandi purchase";
      } else if (cleanPhrase.includes("doodh") || cleanPhrase.includes("milk")) {
        category = "Milk";
        name = "Milk Daily Delivery";
      } else if (cleanPhrase.includes("gas") || cleanPhrase.includes("cylinder")) {
        category = "Gas";
        name = "LPG Cylinder Refill";
      } else if (cleanPhrase.includes("kirana") || cleanPhrase.includes("ration") || cleanPhrase.includes("grocery")) {
        category = "Grocery";
        name = "Kirana Store Shopping";
      } else if (cleanPhrase.includes("petrol") || cleanPhrase.includes("fuel")) {
        category = "Fuel";
        name = "HP Petrol Station";
      }

      if (cleanPhrase.includes("cash") || cleanPhrase.includes("नकद")) {
        paymentMethod = "Cash";
      } else if (cleanPhrase.includes("bank") || cleanPhrase.includes("transfer")) {
        paymentMethod = "Bank Transfer";
      } else if (cleanPhrase.includes("card")) {
        paymentMethod = "Credit Card";
      }

      return res.json({
        success: true,
        isSimulated: true,
        extracted: {
          name,
          amount,
          category,
          paymentMethod,
          notes: `Simulated voice entry from: "${phrase}"`
        }
      });
    }

    const ai = getGeminiAI();
    const systemPrompt = `You are the core parser of "GharKhata", a smart household expense voice recorder. 
Given a text transcription in English, Hindi, or Hinglish, extract the financial transaction elements into structured JSON matching the provided schema.
Categories available are strictly one of: Milk, Vegetable, Grocery, Electricity, Water, Gas, Internet, School Fees, Medicine, Fuel, Rent, Custom.
Payment methods are strictly one of: Cash, UPI, Bank Transfer, Credit Card, Debit Card.
If amount is not found, default to 0. If some values are missing, guess intelligently. Translate items in Name to simple English/Hindi.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Parse this voice entry input: "${phrase}" in context of language choice "${language}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Descriptive name of the purchase/expense" },
            amount: { type: Type.NUMBER, description: "Total numeric amount in rupees" },
            category: { type: Type.STRING, description: "Strictly matching category name" },
            paymentMethod: { type: Type.STRING, description: "Strictly matching payment method" },
            notes: { type: Type.STRING, description: "Additional details or translation notes" }
          },
          required: ["name", "amount", "category", "paymentMethod", "notes"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return res.json({ success: true, isSimulated: false, extracted: data });
  } catch (error: any) {
    console.error("Voice parsing error:", error);
    return res.status(500).json({ error: error.message || "Failed to process voice entry" });
  }
});

// 2. Receipt OCR Scanner Endpoint
app.post("/api/bill-scan", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Base64 image data is required" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      console.log("Using Mock OCR scanner because GEMINI_API_KEY is missing/placeholder");
      // Pick random simulated bill details
      const billMock = {
        date: new Date().toISOString().split('T')[0],
        shopName: "Aggarwal Mega Retail Mart",
        amount: Math.floor(Math.random() * 850) + 150,
        suggestedCategory: "Grocery",
        notes: "OCR scanned simulated grocery bill",
        items: ["Aashirvaad Aata - ₹420", "Tata Salt - ₹28", "Amul Butter - ₹56", "Fortune Refined Oil - ₹195"]
      };
      return res.json({ success: true, isSimulated: true, extracted: billMock });
    }

    const ai = getGeminiAI();
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64
      }
    };

    const promptText = `Analyze this retail shopping receipt or bill. Extract:
1. Date of invoice (YYYY-MM-DD format). If not legible or not present, use the current date 2026-06-01.
2. Store/Shop Name.
3. Total Invoice Amount in numeric value.
4. Suggested expense category (choose one of: Milk, Vegetable, Grocery, Electricity, Water, Gas, Internet, School Fees, Medicine, Fuel, Rent, Custom).
5. A list of 2-5 extracted items with individual costs if found.
6. Short remarks or notes.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [imagePart, { text: promptText }]
      },
      config: {
        systemInstruction: "You are a professional receipt parser. Always answer inside the requested structure schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING, description: "YYYY-MM-DD date" },
            shopName: { type: Type.STRING, description: "Name of store" },
            amount: { type: Type.NUMBER, description: "Total grand amount" },
            suggestedCategory: { type: Type.STRING, description: "Category string matching standard list" },
            notes: { type: Type.STRING, description: "Remarks" },
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Individual item list"
            }
          },
          required: ["date", "shopName", "amount", "suggestedCategory", "notes", "items"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return res.json({ success: true, isSimulated: false, extracted: data });
  } catch (error: any) {
    console.error("Bill scanning error:", error);
    return res.status(500).json({ error: error.message || "Failed to parse receipt" });
  }
});

// 3. AI Budget & Expense Insights Endpoint
app.post("/api/ai-insights", async (req, res) => {
  try {
    const { currentState, language } = req.body;
    if (!currentState) {
      return res.status(400).json({ error: "Application state is required for analysis" });
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    if (!hasApiKey) {
      console.log("Using Mock Insights because GEMINI_API_KEY is missing/placeholder");
      // Provide gorgeous interactive English/Hindi response depending on language
      const mockResult = {
        success: true,
        isSimulated: true,
        prediction: language === 'HI' 
          ? "अगले महीने खर्चों में ₹1,500 की वृद्धि का अनुमान है, मुख्यतः गर्म तापमान के कारण बिजली के बिलों में वृद्धि और स्कूल के सीजन की नई पुस्तकों के कारण।"
          : "Next month is predicted to see a ₹1,500 rise in utility expenses due to summer cooling (Electricity) and scholastic material renewals.",
        spendingAnalysis: language === 'HI'
          ? "किराना और दूध पर आपका खर्च आपके कुल बजट का 45% है। सब्जी पर खर्च पिछले महीने की तुलना में ₹250 अधिक है, जिस पर ध्यान दिया जा सकता है।"
          : "Your grocery and milk expense dominates 45% of total budget. Fruit & vegetable bill has increased by ₹250 since last month.",
        savingsSuggestion: language === 'HI'
          ? "आप राजेश डेयरी से मासिक थोक कूरियर के बजाय प्रीपेड पैक्स लेकर प्रति लीटर ₹5 बचा सकते हैं, जिससे प्रति माह लगभग ₹150 की बचत होगी।"
          : "Swapping daily individual boutique vegetable vendor bags for twice-monthly local wholesale mandi runs can easily recoup ₹300 per month.",
        budgetRecommendation: language === 'HI'
          ? "सब्जियों का बजट सीमा ₹1,500 से बढ़ाकर ₹1,800 करने की सिफारिश की जाती है, जबकि पेट्रोल/ईंधन में सीमा घटाकर ₹1,000 की जा सकती है।"
          : "Increase fruits/vegetables allowance threshold to ₹1,800 while trimming custom entertainment buffer by ₹500 to keep savings intact.",
        smartInsights: [
          language === 'HI' 
            ? "इस महीने सब्जी (सब्जी मंडी) पर 20% ज्यादा खर्च हुआ है।"
            : "This month vegetable expenses are 20% higher compared to your average baseline.",
          language === 'HI'
            ? "गेहूं और आटा स्टॉक कम है! तुरंत क्रय कतार में जोड़ें।"
            : "Wheat Flour (Aata) is critically low! Stock is currently below the 5kg threshold."
        ]
      };
      return res.json(mockResult);
    }

    const ai = getGeminiAI();
    const systemPrompt = `You are "AI Finance Guru (GharKhata)", an expert family accountant specializing in budget tracking and savings prediction.
You will analyze the current household state consisting of expenses lists, milk delivery schedules, veggie tallies, low-stock ration inventory, and person debts.
Construct 4 direct, professional, deeply personal suggestions and next month projections.
Also produce a list of "smartInsights" strings. For example: "Is month sabzi par 20% zyada kharch hua" or "Wheat flour stock is running out soon!".
Adapt all language responses to the specified selection "${language}" (English or Hindi). Do NOT mention any mock files or raw code paths. Include realistic family context.`;

    const promptText = `Analyze this user AppState layout and output JSON matching the required schema:
Language choice: ${language}
${JSON.stringify({
  expensesSummary: currentState.expenses?.map((e: any) => ({ k: e.category, a: e.amount, d: e.date, n: e.name })),
  milkRecordsSummary: currentState.milkRecords?.slice(0, 5),
  vegetableRecordsSummary: currentState.vegetableRecords?.slice(0, 5),
  rationStock: currentState.rationItems?.map((r: any) => ({ item: r.name, curr: r.currentStock, min: r.minStock })),
  debtBalances: currentState.udhaarEntries?.map((u: any) => ({ name: u.personName, a: u.amount, t: u.type, s: u.settled }))
})}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prediction: { type: Type.STRING, description: "Prediction for next month's total household spend" },
            spendingAnalysis: { type: Type.STRING, description: "Feedback on current category budget limits vs actuals" },
            savingsSuggestion: { type: Type.STRING, description: "Helpful concrete tips to save money this month" },
            budgetRecommendation: { type: Type.STRING, description: "Suggestions on altering categories" },
            smartInsights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Short punchy catch-phrases for bulletins, e.g. 'Doodh ka kharcha pichle month se ₹500 zyada hai'"
            }
          },
          required: ["prediction", "spendingAnalysis", "savingsSuggestion", "budgetRecommendation", "smartInsights"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return res.json({ success: true, isSimulated: false, ...data });
  } catch (error: any) {
    console.error("AI Insights generating error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI insights" });
  }
});

// Configure Vite or Serve Static build
async function startServer() {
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
    console.log(`GharKhata app running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
