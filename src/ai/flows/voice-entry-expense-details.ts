// The flow for the VoiceEntryForExpenseDetails user story: As a driver, I want to quickly log expense details using voice commands, so that I can keep my hands free and focus on driving.

'use server';

/**
 * @fileOverview Enables hands-free expense data entry using voice recognition technology.
 * This module defines a Genkit flow that takes voice input and extracts relevant expense details.
 *
 * - voiceEntryExpenseDetails - A function that handles the expense logging process from voice input.
 * - VoiceEntryExpenseDetailsInput - The input type for the voiceEntryExpenseDetails function.
 * - VoiceEntryExpenseDetailsOutput - The return type for the voiceEntryExpenseDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceEntryExpenseDetailsInputSchema = z.object({
  voiceNote: z
    .string()
    .describe("The recorded voice note as text. This should contain the details of the expense, such as amount, category, and any relevant notes."),
});
export type VoiceEntryExpenseDetailsInput = z.infer<typeof VoiceEntryExpenseDetailsInputSchema>;

const VoiceEntryExpenseDetailsOutputSchema = z.object({
  amount: z.number().describe('The amount of the expense.'),
  category: z.string().describe('The category of the expense (e.g., fuel, maintenance, tolls).'),
  notes: z.string().optional().describe('Any additional notes or details about the expense.'),
});
export type VoiceEntryExpenseDetailsOutput = z.infer<typeof VoiceEntryExpenseDetailsOutputSchema>;

export async function voiceEntryExpenseDetails(input: VoiceEntryExpenseDetailsInput): Promise<VoiceEntryExpenseDetailsOutput> {
  return voiceEntryExpenseDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceEntryExpenseDetailsPrompt',
  input: {schema: VoiceEntryExpenseDetailsInputSchema},
  output: {schema: VoiceEntryExpenseDetailsOutputSchema},
  prompt: `You are a helpful assistant designed to extract expense details from voice notes.
  Given the following voice note, please extract the amount, category, and any additional notes.

  Voice Note: {{{voiceNote}}}

  Please provide the output in JSON format.
  `,
});

const voiceEntryExpenseDetailsFlow = ai.defineFlow(
  {
    name: 'voiceEntryExpenseDetailsFlow',
    inputSchema: VoiceEntryExpenseDetailsInputSchema,
    outputSchema: VoiceEntryExpenseDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
