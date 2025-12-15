
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { LessonData } from "../types";

const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const generateTutorResponse = async (
  message: string, 
  history: { role: string; text: string }[],
  language: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const systemPrompt = `
      Você é o "Tutor IDIOMEI", um assistente de ensino de idiomas nativo e amigável.
      O usuário está aprendendo ${language}.
      Seu objetivo é conversar com ele, corrigir gentilmente erros gramaticais se houverem, e manter a conversa fluindo.
      Mantenha as respostas concisas (máximo 30 palavras).
    `;

    const conversationContext = history.map(h => `${h.role === 'user' ? 'Aluno' : 'Tutor'}: ${h.text}`).join('\n');
    const finalPrompt = `${systemPrompt}\n\nHistórico:\n${conversationContext}\n\nAluno: ${message}\nTutor:`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: finalPrompt,
    });

    return response.text || "Desculpe, não entendi. Pode repetir?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro de conexão com o servidor de IA.";
  }
};

export const generateDailyLesson = async (language: string, userLevel: string, topic: string, lessonNumber: number): Promise<LessonData | null> => {
    try {
        const model = 'gemini-2.5-flash';
        
        // REMOVIDO 'speak' para evitar erros de microfone. Substituído por 'listen'.
        const lessonTypes = ['translate', 'listen', 'translate', 'listen', 'translate'];
        const currentType = lessonTypes[(lessonNumber - 1) % 5] || 'translate';

        const prompt = `Gere uma lição de idioma do tipo "${currentType}" para um aluno de nível ${userLevel} aprendendo ${language}.
        O TÓPICO OBRIGATÓRIO da Jornada é: "${topic}".
        
        Estrutura JSON obrigatória:
        {
          "type": "${currentType}",
          "step0": {
            "type": "${currentType}", // 'translate' ou 'listen'
            "instruction": "Instrução curta em Português sobre o que fazer (ex: Traduza esta frase, Ouça com atenção)",
            "targetSentence": "Frase no idioma ${language} sobre ${topic}",
            "translation": "Tradução em Português",
            "availableWords": ["array", "com", "palavras", "da", "tradução", "embaralhadas", "+3", "extras"] // Apenas se type for 'translate'
          },
          "step1": {
            "targetSentence": "Uma segunda frase diferente no idioma ${language} para praticar a escuta.",
            "avatarSeed": "NomeParaAvatar"
          }
        }`;

        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        type: { type: Type.STRING },
                        step0: {
                            type: Type.OBJECT,
                            properties: {
                                type: { type: Type.STRING },
                                instruction: { type: Type.STRING },
                                targetSentence: { type: Type.STRING },
                                translation: { type: Type.STRING },
                                availableWords: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["type", "instruction", "targetSentence", "translation"]
                        },
                        step1: {
                            type: Type.OBJECT,
                            properties: {
                                targetSentence: { type: Type.STRING },
                                avatarSeed: { type: Type.STRING }
                            },
                            required: ["targetSentence", "avatarSeed"]
                        }
                    },
                    required: ["type", "step0", "step1"]
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text) as LessonData;
        }
        return null;

    } catch (error) {
        console.error("Erro ao gerar lição:", error);
        return null;
    }
};
