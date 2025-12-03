
import { GoogleGenAI } from "@google/genai";
import { GeneratedContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchAiDetails = async (title: string, concept: string): Promise<GeneratedContent> => {
  try {
    const prompt = `
      Agisci come un esperto di Intelligenza Artificiale per il business.
      
      Argomento: ${title}
      Concetto Chiave: ${concept}

      Obiettivo: Spiegare questo concetto in modo pratico e visivo.

      Genera:
      1. Un oggetto JSON nel testo (non markdown) con questi campi:
         - "theory": Una spiegazione semplice della teoria (max 2 frasi).
         - "example": Un esempio pratico per un'azienda italiana.
      2. Una immagine (diagramma o schema) che visualizzi come funziona questo concetto.
         Style: Isometrico, futuristico, tech, sfondo scuro, colori neon, alta definizione.
         
         ISTRUZIONI CRITICHE PER L'IMMAGINE:
         - NON inserire il titolo "${title}" come testo nell'immagine (è già presente nella UI).
         - Crea un diagramma di flusso o schema logico al centro.
         - Usa SOLO poche parole chiave essenziali come etichette nel diagramma.
         - Assicurati che le etichette di testo siano GRANDI, LEGGIBILI e in contrasto alto.
         - Lascia un margine vuoto attorno al soggetto principale per evitare che venga tagliato.
    `;

    // Using gemini-2.5-flash-image which supports image generation according to guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      // Note: We do NOT set responseMimeType to JSON because we also want an image.
    });

    let theory = "Caricamento teoria...";
    let example = "Generazione esempio...";
    let imageBase64: string | undefined = undefined;

    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          try {
            // Find JSON in the text
            const match = part.text.match(/\{[\s\S]*\}/);
            if (match) {
                const data = JSON.parse(match[0]);
                theory = data.theory;
                example = data.example;
            }
          } catch (e) {
            console.warn("Failed to parse JSON from text:", part.text);
          }
        }
        if (part.inlineData) {
          imageBase64 = part.inlineData.data;
        }
      }
    }

    return {
      theory,
      example,
      imageUrl: imageBase64 ? `data:image/png;base64,${imageBase64}` : undefined,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      theory: "Impossibile caricare la spiegazione al momento.",
      example: "Si prega di riprovare.",
    };
  }
};
