import { config } from 'dotenv';
config();

import '@/ai/flows/natural-language-to-rules.ts';
import '@/ai/flows/natural-language-filter.ts';
import '@/ai/flows/auto-fix-data.ts';
