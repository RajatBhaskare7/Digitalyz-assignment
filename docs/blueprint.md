# **App Name**: Data Distillery

## Core Features:

- Data Import: Upload and parse data from CSV and XLSX files for clients, workers and tasks.
- Data Grid: Display data in an editable, interactive grid.
- Highlight Search Matches: Highlight data that matches some text query string
- Real-Time Validation: Real-time validation that immediately highlights invalid data in the grid. Validation runs upon upload and edits.
- Data Validation: Set of validations including checks for missing columns, duplicate IDs, malformed lists, out-of-range values, broken JSON, unknown references, circular co-run groups, conflicting rules, overloaded workers, phase-slot saturation, skill-coverage matrix, and max-concurrency feasibility.
- Natural Language to Rules: Allow users to type a rule in plain English, and the AI tool understands the request in context and add it to the rules that are in effect. AI tool validates that the rule can be applied. User is able to edit/remove rule at any time.
- Priority Configuration: Sliders that adjust the relative weight/importance of prioritization criteria.
- Natural Language Filter: Lets the user filter the displayed entities based on properties extracted by parsing plain english input to a LLM prompt.
- Export: Export cleaned, validated CSV files and rules as JSON file.

## Style Guidelines:

- Primary color: Dark indigo (#4B0082), chosen to evoke a sense of expertise and trustworthiness.
- Background color: Very light gray (#F0F0F0), for a clean, professional feel and excellent readability.
- Accent color: A bright, analogous violet (#8A2BE2), to highlight key interactive elements.
- Font: 'Inter', sans-serif, for both headlines and body text; it provides a clean, modern, neutral and highly readable look, suitable for tabular data and user interface elements.
- Minimalist icons for file types, actions, and validation states. Use a consistent stroke weight and visual style across all icons.
- Clear separation of concerns with distinct panels for data grid, validation messages, rule input, and priority configuration. Use white space effectively to avoid clutter.
- Subtle transitions and animations for loading data, displaying validation results, and applying rules. Animations should be fast and functional.