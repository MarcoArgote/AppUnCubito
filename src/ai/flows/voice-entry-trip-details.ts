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
      'A voice note containing the trip details, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type VoiceEntryForTripDetailsInput = z.infer<
  typeof VoiceEntryForTripDetailsInputSchema
>;

const VoiceEntryForTripDetailsOutputSchema = z.object({
  clientName: z.string().describe('The name of the client.'),
  address: z.string().describe('The address of the destination.'),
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
  prompt: `You are an AI assistant that extracts trip details from voice notes. The user will provide a voice note, and you will extract the following information:

- Client Name: The name of the client.
- Address: The address of the destination.
- Material: The material or work done.
- Cubes: The number of cubic meters.
- Price: The price for the trip.

Voice Note: {{media url=voiceNote}}

Extract the information from the voice note and return it in JSON format.`,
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
