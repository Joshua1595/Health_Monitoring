
export enum RiskLevel {
  LOW = 'Low Risk',
  MEDIUM = 'Medium Risk',
  HIGH = 'High Risk'
}

export interface PatientData {
  heart_rate: number;
  body_temperature: number;
  age: number;
  weight_kg: number;
  height_m: number;
  gender: 'male' | 'female';
  patient_id: number;
}

export interface PredictionResponse {
  predicted_risk: RiskLevel;
  bmi: number;
  probabilities: {
    low: number;
    medium: number;
    high: number;
  };
  note: string;
  alert: boolean;
  source: 'medical_rule' | 'ml_model';
  explanation: Record<string, number>;
  ai_insight?: string; // Enhanced by Gemini
}

export interface HealthLog extends PredictionResponse {
  timestamp: Date;
  data: PatientData;
}
export interface User {
  id: string;
  username: string;
  isLoggedIn: boolean;
}
