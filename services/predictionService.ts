
import { GoogleGenAI } from "@google/genai";
import { PatientData, PredictionResponse, RiskLevel } from "../types";

// In a real app, this would be your FastAPI endpoint
const MOCK_API_ENDPOINT = "https://your-api.com/predict";

/**
 * Simulates a call to the FastAPI backend provided by the user.
 * Since we are in a sandbox, we mimic the logic described in the prompt.
 */
async function simulateFastAPICall(data: PatientData): Promise<PredictionResponse> {
  // BMI calculation
  const bmi = data.weight_kg / (data.height_m * data.height_m);
  
  // Simple heuristic to mimic backend ML/Rule logic
  let risk: RiskLevel = RiskLevel.LOW;
  let alert = false;
  let source: 'medical_rule' | 'ml_model' = 'medical_rule';

  if (data.heart_rate > 100 || data.body_temperature > 38.5) {
    risk = RiskLevel.HIGH;
    alert = true;
  } else if (data.heart_rate > 85 || bmi > 30) {
    risk = RiskLevel.MEDIUM;
  }

  const probabilities = {
    low: risk === RiskLevel.LOW ? 0.8 : 0.1,
    medium: risk === RiskLevel.MEDIUM ? 0.7 : 0.2,
    high: risk === RiskLevel.HIGH ? 0.9 : 0.05
  };

  return {
    predicted_risk: risk,
    bmi: parseFloat(bmi.toFixed(1)),
    probabilities,
    note: alert ? "Immediate medical attention suggested." : "Patient vital signs are stable.",
    alert,
    source,
    explanation: {
      "heart_rate": data.heart_rate > 90 ? 0.6 : 0.1,
      "bmi": bmi > 25 ? 0.4 : 0.05,
      "temp": data.body_temperature > 37.5 ? 0.3 : 0.0
    }
  };
}

/**
 * Enhances the medical prediction with Gemini-powered natural language advice.
 */
export async function getEnhancedPrediction(data: PatientData): Promise<PredictionResponse> {
  const baseResult = await simulateFastAPICall(data);
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Act as a clinical specialist. A patient with ID ${data.patient_id} has the following metrics:
      - Heart Rate: ${data.heart_rate} bpm
      - Temperature: ${data.body_temperature}°C
      - BMI: ${baseResult.bmi}
      - Risk Assessment: ${baseResult.predicted_risk}
      - Feature Importance: ${JSON.stringify(baseResult.explanation)}

      Provide a concise 2-sentence medical insight or recommendation for a monitoring dashboard.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return {
      ...baseResult,
      ai_insight: response.text
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return baseResult;
  }
}
