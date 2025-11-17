'use server';

/**
 * @fileOverview A voice entry AI agent for trip details.
 *
 * - voiceEntryForTripDetails - A function that handles the voice entry process for trip details.
 * - VoiceEntryForTripDetailsInput - The input type for the voiceEntryForTripDetails function.
 * - VoiceEntryForTripDetailsOutput - The return type for the voiceEntryForTripDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceEntryForTripDetailsInputSchema = z.object({
  voiceNote: z
    .string()
    .describe(
      'The recorded voice note as text. This should contain the details of the trip, such as client, material, quantity, and price.'
    ),
});
export type VoiceEntryForTripDetailsInput = z.infer<
  typeof VoiceEntryForTripDetailsInputSchema
>;

const VoiceEntryForTripDetailsOutputSchema = z.object({
  clientName: z.string().describe('The name of the client.'),
  address: z.string().describe('The address of the destination. If not mentioned, set to an empty string.'),
  material: z.string().describe('The material or work done.'),
  cubes: z.number().describe('The number of cubic meters.'),
  price: z.number().describe('The price for the trip.'),
});
export type VoiceEntryForTripDetailsOutput = z.infer<
  typeof VoiceEntryForTripDetailsOutputSchema
>;

export async function voiceEntryForTripDetails(
  input: VoiceEntryForTripDetailsInput
): Promise<VoiceEntryForTripDetailsOutput> {
  return voiceEntryForTripDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceEntryForTripDetailsPrompt',
  input: {schema: VoiceEntryForTripDetailsInputSchema},
  output: {schema: VoiceEntryForTripDetailsOutputSchema},
  prompt: `You are an AI assistant that extracts trip details from a user's voice note in Spanish. The user will provide a sentence, and you will extract the following information:

- Client Name: The name of the client.
- Address: The address of the destination. If the address is not mentioned, you should output an empty string for the address.
- Material: The material or work done (e.g., 'arena', 'grava').
- Cubes: The quantity in cubic meters (e.g., '1 cubo', '10 metros'). This corresponds to cubicMeters.
- Price: The price for the trip.

Voice Note: {{{voiceNote}}}

Example: "llevé 1 cubo de arena a Constructora XYZ por 320"
Output for example: { "clientName": "Constructora XYZ", "address": "", "material": "arena", "cubes": 1, "price": 320 }

Extract the information from the provided voice note and return it in JSON format.`,
});


const voiceEntryForTripDetailsFlow = ai.defineFlow(
  {
    name: 'voiceEntryForTripDetailsFlow',
    inputSchema: VoiceEntryForTripDetailsInputSchema,
    outputSchema: VoiceEntryForTripDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
