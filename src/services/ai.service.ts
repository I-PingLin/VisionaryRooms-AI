
import { Injectable, signal } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

export interface DesignState {
  originalImage: string | null;
  generatedImage: string | null;
  currentStyle: string;
  description: string;
  loading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private ai = new GoogleGenAI({ apiKey: (process.env as any).API_KEY });
  
  state = signal<DesignState>({
    originalImage: null,
    generatedImage: null,
    currentStyle: 'Modern',
    description: '',
    loading: false,
    error: null
  });

  async analyzeRoom(base64Image: string) {
    this.updateState({ loading: true, error: null, originalImage: base64Image });
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            parts: [
              { text: "Describe this room's architectural features, layout, furniture, and lighting in detail so I can use it as a prompt for an image generator. Focus on the spatial structure." },
              { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] || base64Image } }
            ]
          }
        ]
      });
      
      const description = response.text;
      this.updateState({ description, loading: false });
      return description;
    } catch (err) {
      this.updateState({ error: 'Failed to analyze image.', loading: false });
      return null;
    }
  }

  async generateDesign(style: string, refinePrompt?: string) {
    const currentState = this.state();
    if (!currentState.description && !currentState.originalImage) return;

    this.updateState({ loading: true, error: null, currentStyle: style });
    
    try {
      const basePrompt = refinePrompt 
        ? `Transform this room based on these instructions: ${refinePrompt}. `
        : `Photorealistic interior design of a room with this base structure: ${currentState.description}. Reimagined in ${style} style. `;
      
      const finalPrompt = `${basePrompt} Professional architectural photography, high resolution, 8k, realistic textures, cinematic lighting.`;

      const response = await this.ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: finalPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '16:9'
        }
      });

      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
      
      this.updateState({ generatedImage: imageUrl, loading: false });
    } catch (err) {
      console.error(err);
      this.updateState({ error: 'Failed to generate design.', loading: false });
    }
  }

  async chatRefine(message: string) {
    this.updateState({ loading: true });
    try {
      // Use Gemini to understand the refinement and provide a new generation prompt + shoppable advice
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `The user wants to refine their interior design. 
        Original Room Description: ${this.state().description}
        Current Style: ${this.state().currentStyle}
        User Request: "${message}"
        
        Provide a JSON response with:
        1. "newPrompt": A concise technical prompt for an image generator to apply these specific changes.
        2. "advice": A friendly interior design explanation of why this works.
        3. "shopping": An array of 3 hypothetical item names and why they fit.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              newPrompt: { type: Type.STRING },
              advice: { type: Type.STRING },
              shopping: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    reason: { type: Type.STRING }
                  }
                } 
              }
            },
            required: ["newPrompt", "advice", "shopping"]
          }
        }
      });

      const data = JSON.parse(response.text);
      await this.generateDesign(this.state().currentStyle, data.newPrompt);
      return data;
    } catch (err) {
      this.updateState({ error: 'Chat refinement failed.', loading: false });
      return null;
    }
  }

  private updateState(partial: Partial<DesignState>) {
    this.state.update(s => ({ ...s, ...partial }));
  }
}
