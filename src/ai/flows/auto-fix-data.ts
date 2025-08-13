'use server';
/**
 * @fileOverview An AI agent that automatically fixes data validation errors.
 *
 * - autoFixData - A function that takes validation errors and data, and returns fixed data.
 * - AutoFixDataInput - The input type for the autoFixData function.
 * - AutoFixDataOutput - The return type for the autoFixData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { AllData, ValidationError } from '@/lib/types';


const ClientSchema = z.object({
  ClientID: z.string(),
  ClientName: z.string(),
  PriorityLevel: z.number(),
  RequestedTaskIDs: z.string(),
  GroupTag: z.string(),
  AttributesJSON: z.string(),
});

const WorkerSchema = z.object({
  WorkerID: z.string(),
  WorkerName: z.string(),
  Skills: z.string(),
  AvailableSlots: z.string(),
  MaxLoadPerPhase: z.number(),
  WorkerGroup: z.string(),
  QualificationLevel: z.number(),
});

const TaskSchema = z.object({
  TaskID: z.string(),
  TaskName: z.string(),
  Category: z.string(),
  Duration: z.number(),
  RequiredSkills: z.string(),
  PreferredPhases: z.string(),
  MaxConcurrent: z.number(),
});

const AllDataSchema = z.object({
    clients: z.array(ClientSchema),
    workers: z.array(WorkerSchema),
    tasks: z.array(TaskSchema),
});


const AutoFixDataInputSchema = z.object({
  validationErrors: z.array(z.any()).describe("An array of validation error objects."),
  data: AllDataSchema.describe("The full dataset containing clients, workers, and tasks."),
  errorsAsString: z.string().describe("The stringified version of the validation errors."),
  dataAsString: z.string().describe("The stringified version of the data."),
});
export type AutoFixDataInput = z.infer<typeof AutoFixDataInputSchema>;

const AutoFixDataOutputSchema = z.object({
    fixedData: AllDataSchema.describe("The corrected dataset with validation errors resolved."),
});
export type AutoFixDataOutput = z.infer<typeof AutoFixDataOutputSchema>;

export async function autoFixData(input: { validationErrors: ValidationError[], data: AllData }): Promise<AutoFixDataOutput> {
  return autoFixDataFlow({
    ...input,
    errorsAsString: JSON.stringify(input.validationErrors, null, 2),
    dataAsString: JSON.stringify(input.data, null, 2),
  });
}

const prompt = ai.definePrompt({
  name: 'autoFixDataPrompt',
  input: {schema: AutoFixDataInputSchema},
  output: {schema: AutoFixDataOutputSchema},
  prompt: `You are an AI assistant designed to automatically fix data validation errors. You will be given a list of validation errors and the complete dataset. Your task is to analyze the errors and return a corrected version of the full dataset.

  Validation Errors:
  {{{errorsAsString}}}

  Original Data:
  {{{dataAsString}}}

  Instructions:
  1. Review each validation error.
  2. For each error, locate the corresponding record and field in the original data.
  3. Apply a logical fix. For example:
     - If a JSON field is invalid, parse the string content and re-format it as valid JSON. For example, "{'location':'New York'}" should become "{\"location\":\"New York\"}".
     - If a numeric field has an incorrect type (e.g., a string), convert it to a number.
     - If an array field is malformed (e.g., '[1,2,3'), correct the syntax to be a valid JSON array string (e.g., "[1,2,3]").
  4. Return the *entire* dataset (clients, workers, and tasks) with all fixes applied. Do not omit any data. The structure of your response must match the AutoFixDataOutputSchema exactly.
  `,
});

const autoFixDataFlow = ai.defineFlow(
  {
    name: 'autoFixDataFlow',
    inputSchema: AutoFixDataInputSchema,
    outputSchema: AutoFixDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
