import { GoogleGenAI } from '@google/genai';

// Initialize Gemini SDK with API key from environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function scoreLead(studentContext) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: [
        {
          role: 'user',
          parts: [{ text: `
You are a lead scoring assistant for a study abroad consultancy. 
Score the student from 0-100 based on their profile.
Return ONLY valid JSON matching this schema:
{"score": <int>, "tier": "Hot|Warm|Cold", "rationale": "<2 sentences>"}

Hot = 70-100, Warm = 40-69, Cold = 0-39.

Student Context:
Name: ${studentContext.name}
Qualification: ${studentContext.highestQualification}
Target Level: ${studentContext.targetLevel}
Preferred Country: ${studentContext.preferredCountry}
Status: ${studentContext.status}
` }]
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });
    
    return JSON.parse(response.text());
  } catch (err) {
    console.error("AI Lead Scoring Error:", err);
    throw err;
  }
}

export async function generateContent(studentContext, contentType) {
  const promptMap = {
    'sop': `Draft a 600-800 word Statement of Purpose for ${studentContext.name} applying to study ${studentContext.targetLevel} in ${studentContext.preferredCountry}. Background: ${studentContext.highestQualification}.`,
    'visa_letter': `Draft a 300 word Visa Cover Letter for ${studentContext.name} applying for a student visa in ${studentContext.preferredCountry}.`
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: promptMap[contentType] || promptMap['sop'] }] }]
    });
    return response.text();
  } catch (err) {
    console.error("AI Generation Error:", err);
    throw err;
  }
}

export async function generateNudge(studentContext) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: `Draft a short, polite 2-sentence WhatsApp nudge message for ${studentContext.name} to remind them to complete their document uploads for their ${studentContext.preferredCountry} application. Keep it friendly.` }] }]
    });
    return response.text();
  } catch (error) {
    console.error("AI Nudge Error:", error);
    throw error;
  }
}
