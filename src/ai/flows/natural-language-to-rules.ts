// src/ai/flows/natural-language-to-rules.ts
'use server';
/**
 * @fileOverview Converts natural language rules to a structured JSON format.
 *
 * - naturalLanguageToRules - A function that converts natural language to structured rules.
 * - NaturalLanguageToRulesInput - The input type for the naturalLanguageToRules function.
 * - NaturalLanguageToRulesOutput - The return type for the naturalLanguageToRules function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NaturalLanguageToRulesInputSchema = z.object({
  ruleDescription: z
    .string()
    .describe('A description of the rule in natural language.'),
  clientsData: z.string().describe('Clients data in CSV format.'),
  workersData: z.string().describe('Workers data in CSV format.'),
  tasksData: z.string().describe('Tasks data in CSV format.'),
});
export type NaturalLanguageToRulesInput = z.infer<
  typeof NaturalLanguageToRulesInputSchema
>;

const NaturalLanguageToRulesOutputSchema = z.object({
  rules: z
    .string()
    .describe(
      'A JSON string representing the structured rules derived from the natural language input.'
    ),
});
export type NaturalLanguageToRulesOutput = z.infer<
  typeof NaturalLanguageToRulesOutputSchema
>;

export async function naturalLanguageToRules(
  input: NaturalLanguageToRulesInput
): Promise<NaturalLanguageToRulesOutput> {
  return naturalLanguageToRulesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'naturalLanguageToRulesPrompt',
  input: {schema: NaturalLanguageToRulesInputSchema},
  output: {schema: NaturalLanguageToRulesOutputSchema},
  prompt: `You are a rule-generation AI. Given a natural language description of a rule, you will convert it into a structured JSON format suitable for a resource allocation system.

  The following is the description of the rule:
  {{ruleDescription}}

  Consider the following data context for clients, workers and tasks:

  Clients:
  {{clientsData}}

  Workers:
  {{workersData}}

  Tasks:
  {{tasksData}}

  Return a JSON string that represents the extracted rule. Ensure the JSON is valid and parsable. Focus on the rule itself, do not add extra explanations.
  `,
});

const naturalLanguageToRulesFlow = ai.defineFlow(
  {
    name: 'naturalLanguageToRulesFlow',
    inputSchema: NaturalLanguageToRulesInputSchema,
    outputSchema: NaturalLanguageToRulesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
