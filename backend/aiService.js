import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function createFlashModel(generationConfig = {}) {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig,
  });
}

const coachingReportSchema = {
  type: SchemaType.OBJECT,
  properties: {
    overall_score: { type: SchemaType.INTEGER },
    strengths: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    flaws: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    priority_fix: { type: SchemaType.STRING },
    drill_suggestion: { type: SchemaType.STRING },
    confidence_level: { type: SchemaType.STRING },
  },
  required: [
    'overall_score',
    'strengths',
    'flaws',
    'priority_fix',
    'drill_suggestion',
    'confidence_level',
  ],
};

export async function analyzeStance(imageBuffer, mimeType, playerContext) {
  // Initialize the model and force JSON output
  const model = createFlashModel({
    responseMimeType: 'application/json',
    responseSchema: coachingReportSchema,
  });

  // The exact schema requested by the assignment
  const prompt = `
    You are an elite, highly experienced Cricket batting coach.
    Analyze the uploaded photo of a cricket player's batting stance.

    Player Context:
    - Position: ${playerContext.position} (e.g., Top-order batsman)
    - Experience Level: ${playerContext.experience_level}

    Evaluate their stance focusing on head position, shoulder alignment, grip, bat backlift, base width, and weight distribution. Tailor your strictness to their experience level.

    You MUST return ONLY a JSON object with the following exact structure:
    {
        "overall_score": ,
        "strengths": ["strength 1", "strength 2"],
        "flaws": ["flaw 1", "flaw 2"],
        "priority_fix": "",
        "drill_suggestion": "",
        "confidence_level": ""
    }
    `;

  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType,
    },
  };

  try {
    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('AI Analysis Failed:', error);
    throw new Error('Failed to analyze image');
  }
}

export async function chatWithCoach(user, sessionData, message) {
  try {
    // Constructing a strict, context-heavy prompt
    const prompt = `
        You are 'Ghost Coach', an elite AI sports coach.
        The user is a ${user.experience_level} ${user.position} in ${user.sport}.

        They recently received this coaching analysis:
        - Score: ${sessionData.overall_score}/10
        - Strengths: ${sessionData.strengths}
        - Flaws: ${sessionData.flaws}
        - Priority Fix: ${sessionData.priority_fix}
        - Drill: ${sessionData.drill_suggestion}

        The user is asking a follow-up question: "${message}"

        Provide a concise, encouraging, and highly specific answer based ONLY on their analysis and profile. Do not invent new flaws. Keep it under 4 paragraphs.
        `;

    // Using the same flash model, but just for text this time
    const model = createFlashModel();
    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (error) {
    console.error('AI Chat Failed:', error);
    throw new Error('Failed to generate coach response');
  }
}

export async function compareSessions(user, session1, session2) {
  try {
    const prompt = `
        You are 'Ghost Coach', an elite AI sports coach.
        The user is a ${user.experience_level} ${user.position} in ${user.sport}.

        Compare these two coaching sessions to track their progress.

        Session A (Older):
        - Score: ${session1.overall_score}/10
        - Strengths: ${session1.strengths}
        - Flaws: ${session1.flaws}
        - Priority Fix: ${session1.priority_fix}

        Session B (Newer):
        - Score: ${session2.overall_score}/10
        - Strengths: ${session2.strengths}
        - Flaws: ${session2.flaws}
        - Priority Fix: ${session2.priority_fix}

        Write a concise, 2-to-3 paragraph coaching summary:
        1. Explicitly state what has improved or degraded between the two sessions.
        2. Highlight the most critical persistent flaw if one still exists.
        3. Give a highly specific, actionable recommendation for their next practice.

        Keep the tone professional, highly analytical, and encouraging.
        `;

    const model = createFlashModel();
    const result = await model.generateContent(prompt);
    return result.response.text();

  } catch (error) {
    console.error('AI Comparison Failed:', error);
    throw new Error('Failed to generate coach comparison');
  }
}
