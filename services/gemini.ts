import { GoogleGenAI, Type, Schema } from "@google/genai";
import { TestResult, Question, QuestionType, UserProfile, DeepDiveContent } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Models
const MODEL_THINKING = 'gemini-3-pro-preview'; // For complex logic
const MODEL_FAST = 'gemini-3-flash-preview'; // For standard text tasks

/**
 * Generates a new test based on user history and weaknesses.
 * Uses High Thinking Budget for curriculum planning.
 */
export const generateTest = async (profile: UserProfile): Promise<Question[]> => {
  const historySummary = profile.history.slice(-3).map(h => ({
    level: h.levelEstimate,
    score: h.score,
    weaknesses: h.identifiedWeaknesses
  }));

  const prompt = `
    You are an expert English Grammar Coach designed to help a student reach C1 level.
    
    Student Profile:
    - Current Estimated Level: ${profile.currentLevel}
    - Known Weaknesses: ${profile.weaknesses.join(', ') || "None yet"}
    - Recent Performance: ${JSON.stringify(historySummary)}

    Task:
    Create a challenging English grammar test with 5 questions.
    The questions should specifically target the user's weaknesses and C1-level nuances (inversion, mixed conditionals, phrasal verbs, advanced passive, etc.).
    If the user is a beginner, start simpler but push towards higher levels.
    
    The test must include a mix of:
    1. Multiple Choice (4 options)
    2. Fill in the blank
    3. Sentence Correction (Find the error and correct it)

    Output purely JSON matching the schema.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        type: { type: Type.STRING, enum: [QuestionType.MultipleChoice, QuestionType.FillBlank, QuestionType.Correction] },
        text: { type: Type.STRING, description: "The question text or the sentence to correct." },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING }, 
          description: "Only for multiple_choice type. Must have 4 options." 
        },
        context: { type: Type.STRING, description: "Optional context or instructions." }
      },
      required: ["id", "type", "text"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_THINKING,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: {
          thinkingBudget: 32768, // Max thinking for deep pedagogical analysis
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Question[];
    }
    throw new Error("No response from Gemini");
  } catch (error) {
    console.error("Error generating test:", error);
    // Fallback or re-throw
    throw error;
  }
};

/**
 * Evaluates the user's answers.
 * Uses High Thinking Budget for detailed grammatical analysis.
 */
export const evaluateTest = async (
  questions: Question[],
  userAnswers: Record<string, string>,
  currentHistory: TestResult[]
): Promise<TestResult> => {
  
  const answersPayload = questions.map(q => ({
    questionId: q.id,
    questionText: q.text,
    questionType: q.type,
    userAnswer: userAnswers[q.id] || "(No Answer)"
  }));

  const prompt = `
    You are a strict but helpful C1 English Examiner.
    
    Task:
    Evaluate the student's answers to the following grammar test.
    
    Inputs:
    ${JSON.stringify(answersPayload)}

    Requirements:
    1. Determine if each answer is correct. For sentence correction, accept valid C1-level alternatives.
    2. Provide a detailed, pedagogical explanation for *every* question, explaining the grammar rule involved.
    3. Identify the specific grammar topic for each question (e.g., "Inversion", "Third Conditional", "Gerunds vs Infinitives").
    4. Estimate the CEFR level (A1-C1) demonstrated in this specific test performance.
    5. Identify specific grammatical weaknesses shown in this test.
    6. Provide an overall feedback summary encouraging the student.

    Output purely JSON matching the schema.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      score: { type: Type.NUMBER, description: "Percentage score 0-100" },
      levelEstimate: { type: Type.STRING, enum: ["A1", "A2", "B1", "B2", "C1", "C2"] },
      overallFeedback: { type: Type.STRING },
      identifiedWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      results: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            questionId: { type: Type.STRING },
            isCorrect: { type: Type.BOOLEAN },
            correctAnswer: { type: Type.STRING, description: "The ideal correct answer" },
            explanation: { type: Type.STRING, description: "Why it is correct/incorrect" },
            grammarTopic: { type: Type.STRING, description: "The core grammar concept tested, e.g. 'Inversion', 'Mixed Conditionals'" }
          },
          required: ["questionId", "isCorrect", "correctAnswer", "explanation", "grammarTopic"]
        }
      }
    },
    required: ["score", "levelEstimate", "overallFeedback", "identifiedWeaknesses", "results"]
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_THINKING,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: {
          thinkingBudget: 32768 // Max thinking for accurate grading and high-quality feedback
        }
      }
    });

    if (response.text) {
      const evaluation = JSON.parse(response.text);
      return {
        id: crypto.randomUUID(),
        sessionId: crypto.randomUUID(), // Mock session ID
        timestamp: Date.now(),
        score: evaluation.score,
        maxScore: 100,
        levelEstimate: evaluation.levelEstimate,
        results: evaluation.results,
        overallFeedback: evaluation.overallFeedback,
        identifiedWeaknesses: evaluation.identifiedWeaknesses
      };
    }
    throw new Error("No evaluation returned");
  } catch (error) {
    console.error("Error evaluating test:", error);
    throw error;
  }
};

/**
 * Generates a deep dive lesson on a specific grammar topic.
 * Uses Flash model for speed.
 */
export const getGrammarDeepDive = async (topic: string): Promise<DeepDiveContent> => {
  const prompt = `
    Create a mini-lesson for a C1 English student on the topic: "${topic}".
    
    Include:
    1. A concise definition/rule.
    2. 3 pairs of examples (Correct vs Incorrect) with brief reasons.
    3. A "Pro Tip" for advanced usage.
    4. A single multiple-choice quiz question to test understanding.

    Output purely JSON matching the schema.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      definition: { type: Type.STRING },
      examples: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            correct: { type: Type.STRING },
            incorrect: { type: Type.STRING },
            reason: { type: Type.STRING }
          },
          required: ["correct", "incorrect", "reason"]
        }
      },
      proTip: { type: Type.STRING },
      quiz: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.NUMBER },
          explanation: { type: Type.STRING }
        },
        required: ["question", "options", "correctIndex", "explanation"]
      }
    },
    required: ["topic", "definition", "examples", "proTip", "quiz"]
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as DeepDiveContent;
    }
    throw new Error("No response from Gemini");
  } catch (error) {
    console.error("Error generating deep dive:", error);
    throw error;
  }
};