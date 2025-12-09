'use client';

import { useSettingsStore } from '../store/settingsStore';
import { DiagnosticState } from '../store/diagnosticStore';

interface LLMQuery {
  systemInstruction: string;
  userPrompt: string;
  context?: Partial<DiagnosticState>; // Pass system state as context
}

/**
 * LLM PROXY SERVICE - THE ISOLATION GUARD
 * 
 * This service acts as the ONLY point of failure/integration.
 * All external LLM communication is quarantined here.
 * 
 * CRITICAL: This is the ONLY place in the codebase that makes
 * external API calls. All other modules must use this service.
 */
export async function invokeUserLLM(query: LLMQuery): Promise<string> {
  const settings = useSettingsStore.getState().llm;
  
  if (!settings.isEnabled || !settings.endpointUrl) {
    throw new Error("Local LLM not configured or disabled.");
  }

  const payload = {
    model: settings.modelName || "custom-model",
    messages: [
      { role: "system", content: query.systemInstruction },
      { 
        role: "user", 
        content: query.context 
          ? `CONTEXT: ${JSON.stringify(query.context)}\n\nPROMPT: ${query.userPrompt}`
          : query.userPrompt
      }
    ],
    temperature: 0.1, // Set low temperature for objective analysis
  };

  try {
    const response = await fetch(settings.endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // User's API key is only included if they provide one
        ...(settings.apiKey && { 'Authorization': `Bearer ${settings.apiKey}` }),
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`LLM endpoint failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Assuming standard OpenAI-style response format
    if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content;
    }
    
    // Fallback for other response formats
    if (data.content) {
      return data.content;
    }
    
    if (typeof data === 'string') {
      return data;
    }
    
    throw new Error('Unexpected LLM response format');
  } catch (error) {
    console.error("LLM Invocation Error:", error);
    throw new Error(
      error instanceof Error 
        ? `Could not reach user's LLM endpoint: ${error.message}` 
        : `Could not reach user's LLM endpoint. Check URL/CORS.`
    );
  }
}

/**
 * Test connection to LLM endpoint
 */
export async function testLLMConnection(): Promise<boolean> {
  try {
    await invokeUserLLM({
      systemInstruction: "You are a test assistant.",
      userPrompt: "Respond with 'OK' if you can read this.",
    });
    return true;
  } catch (error) {
    return false;
  }
}





