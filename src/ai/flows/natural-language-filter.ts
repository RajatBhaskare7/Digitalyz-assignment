'use server';

/**
 * @fileOverview Allows users to filter data grid using plain English queries.
 *
 * - naturalLanguageFilter - A function that filters data based on natural language input.
 * - NaturalLanguageFilterInput - The input type for the naturalLanguageFilter function.
 * - NaturalLanguageFilterOutput - The return type for the naturalLanguageFilter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NaturalLanguageFilterInputSchema = z.object({
  query: z.string().describe('The natural language query to filter data.'),
  dataFields: z.array(z.string()).describe('The available data fields to filter on.'),
});
export type NaturalLanguageFilterInput = z.infer<typeof NaturalLanguageFilterInputSchema>;

const NaturalLanguageFilterOutputSchema = z.object({
  filterConditions: z
    .array(z.object({
      field: z.string().describe('The data field to filter on.'),
      operator: z.string().describe('The operator to use for filtering (e.g., equals, greater than).'),
      value: z.string().describe('The value to filter by.'),
    }))
    .describe('The structured filter conditions extracted from the natural language query.'),
});
export type NaturalLanguageFilterOutput = z.infer<typeof NaturalLanguageFilterOutputSchema>;

export async function naturalLanguageFilter(input: NaturalLanguageFilterInput): Promise<NaturalLanguageFilterOutput> {
  return naturalLanguageFilterFlow(input);
}

const naturalLanguageFilterPrompt = ai.definePrompt({
  name: 'naturalLanguageFilterPrompt',
  input: {schema: NaturalLanguageFilterInputSchema},
  output: {schema: NaturalLanguageFilterOutputSchema},
  prompt: `You are a helpful assistant designed to translate natural language queries into structured filter conditions for a data grid.

  The data grid has the following fields: {{{dataFields}}}

  Based on the query: "{{{query}}}", extract the relevant filter conditions.
  Return the filter conditions as a JSON array of objects with the following format:
  [{
    "field": "<field_name>",
    "operator": "<operator>",
    "value": "<value>"
  }]

  Supported operators include: equals, not equals, greater than, less than, contains, not contains.
  If the query cannot be translated into filter conditions, return an empty array.
  Ensure that the "field" value matches one of the fields specified in the "dataFields" array.
  Only return a single JSON array as the output, with no other text.
  `, // Ensure that the "field" value matches one of the fields specified in the "dataFields" array. Only return a single JSON array as the output, with no other text. It must always be valid JSON.
});

const naturalLanguageFilterFlow = ai.defineFlow(
  {
    name: 'naturalLanguageFilterFlow',
    inputSchema: NaturalLanguageFilterInputSchema,
    outputSchema: NaturalLanguageFilterOutputSchema,
  },
  async input => {
    const {output} = await naturalLanguageFilterPrompt(input);
    return output!;
  }
);
