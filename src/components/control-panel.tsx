
"use client";

import * as React from 'react';
import { FileDown, TestTubeDiagonal, Sliders, AlertCircle, Loader2, CheckCircle, FlaskConical } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useToast } from '@/hooks/use-toast';
import { naturalLanguageToRules } from '@/ai/flows/natural-language-to-rules';
import type { ValidationError, Rule, Priorities, Client, Worker, Task, DataRecord, DataType, AllData } from '@/lib/types';
import { stringifyCsv } from '@/lib/csv';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { autoFixData } from '@/ai/flows/auto-fix-data';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ControlPanelProps {
  validationErrors: ValidationError[];
  rules: Rule[];
  priorities: Priorities;
  onRuleAdd: (rule: Rule) => void;
  onRuleRemove: (ruleId: string) => void;
  onPriorityChange: (priorities: Priorities) => void;
  onExport: () => void;
  data: { clients: Client[], workers: Worker[], tasks: Task[] };
  onDataUpdate: (dataType: DataType, rowIndex: number, columnId: string, value: any) => void;
  onBulkUpdate: (dataType: DataType, data: DataRecord[]) => void;
}

export function ControlPanel({
  validationErrors,
  rules,
  priorities,
  onRuleAdd,
  onRuleRemove,
  onPriorityChange,
  onExport,
  data,
  onDataUpdate,
  onBulkUpdate,
}: ControlPanelProps) {
  const { toast } = useToast();
  const [newRuleText, setNewRuleText] = React.useState('');
  const [isGeneratingRule, setIsGeneratingRule] = React.useState(false);
  const [isAutoFixing, setIsAutoFixing] = React.useState(false);

  const totalErrors = validationErrors.length;

  const handleGenerateRule = async () => {
    if (!newRuleText.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Rule description cannot be empty.' });
      return;
    }
    setIsGeneratingRule(true);
    try {
      const result = await naturalLanguageToRules({
        ruleDescription: newRuleText,
        clientsData: stringifyCsv(data.clients),
        workersData: stringifyCsv(data.workers),
        tasksData: stringifyCsv(data.tasks),
      });

      const newRule = {
        id: `rule-${Date.now()}`,
        text: newRuleText,
        json: JSON.parse(result.rules),
      };
      onRuleAdd(newRule);
      setNewRuleText('');
      toast({ title: 'Success', description: 'New rule added.' });
    } catch (error) {
      console.error('Failed to generate rule:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate rule from text.' });
    } finally {
      setIsGeneratingRule(false);
    }
  };

  const handleAutoFix = async () => {
    if (totalErrors === 0) {
      toast({ title: 'No issues to fix!', description: 'Your data is already valid.' });
      return;
    }
    setIsAutoFixing(true);
    toast({ title: 'Auto-fixing in progress...', description: 'AI is working its magic to fix the data.' });

    const dataToFix: AllData = {
        clients: data.clients,
        workers: data.workers,
        tasks: data.tasks,
    }

    try {
        const result = await autoFixData({
            validationErrors,
            data: dataToFix,
        });

        // Apply fixes
        onBulkUpdate('clients', result.fixedData.clients);
        onBulkUpdate('workers', result.fixedData.workers);
        onBulkUpdate('tasks', result.fixedData.tasks);

        toast({ title: 'Auto-fix complete!', description: 'Validation issues have been resolved.' });
    } catch (error) {
        console.error('Auto-fix failed:', error);
        toast({ variant: 'destructive', title: 'Auto-fix Failed', description: 'Could not automatically fix the data.' });
    } finally {
        setIsAutoFixing(false);
    }
  };


  return (
    <Card className="h-full flex flex-col rounded-lg border-0 md:border">
      <CardHeader className="p-4 border-b">
        <CardTitle className="text-lg">Controls</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-grow">
        <ScrollArea className="h-full">
            <Accordion type="multiple" defaultValue={['validation', 'rules']} className="w-full">
            <AccordionItem value="validation">
                <AccordionTrigger className="px-4">
                <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    <span>Validation Status</span>
                    {totalErrors > 0 ? (
                    <Badge variant="destructive">{totalErrors} Issues</Badge>
                    ) : (
                    <Badge variant="default" className="bg-green-600 hover:bg-green-700">All Clear</Badge>
                    )}
                </div>
                </AccordionTrigger>
                <AccordionContent className="px-4">
                <div className="flex justify-end mb-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAutoFix}
                                    disabled={isAutoFixing || totalErrors === 0}
                                >
                                    {isAutoFixing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FlaskConical className="mr-2 h-4 w-4" />}
                                    Auto-Fix
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Use AI to automatically fix validation errors.</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
                <ScrollArea className="h-48">
                    <div className="space-y-2 pr-4">
                    {totalErrors > 0 ? (
                        validationErrors.map((error) => (
                        <div key={error.id} className="p-2 rounded-md bg-muted text-sm">
                            <p className="font-semibold capitalize">{error.entityType.slice(0, -1)} '{error.rowId}' - {error.field}</p>
                            <p className="text-muted-foreground">{error.message}</p>
                        </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center p-4 text-muted-foreground">
                        <CheckCircle className="w-10 h-10 text-green-500 mb-2"/>
                        <p className="font-semibold">No validation issues found.</p>
                        <p className="text-xs">Your data is looking great!</p>
                        </div>
                    )}
                    </div>
                </ScrollArea>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="rules">
                <AccordionTrigger className="px-4">
                <div className="flex items-center gap-2">
                    <TestTubeDiagonal className="h-5 w-5" />
                    <span>Business Rules</span>
                    <Badge variant="secondary">{rules.length}</Badge>
                </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="rule-input">New Rule (in plain English)</Label>
                    <Textarea
                    id="rule-input"
                    placeholder="e.g., 'Tasks T01 and T02 must run together'"
                    value={newRuleText}
                    onChange={(e) => setNewRuleText(e.target.value)}
                    disabled={isGeneratingRule}
                    />
                    <Button onClick={handleGenerateRule} disabled={isGeneratingRule} className="w-full">
                    {isGeneratingRule && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Generate & Add Rule
                    </Button>
                </div>
                <ScrollArea className="h-40">
                    <div className="space-y-2 pr-4">
                    {rules.length > 0 ? rules.map(rule => (
                        <div key={rule.id} className="p-2 rounded-md bg-muted text-sm flex justify-between items-start">
                        <span className="flex-grow pr-2">{rule.text}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRuleRemove(rule.id)}>
                            <span className="sr-only">Remove rule</span>
                            &times;
                        </Button>
                        </div>
                    )) : <p className="text-sm text-center text-muted-foreground py-4">No rules defined yet.</p>}
                    </div>
                </ScrollArea>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="priorities" className="border-b-0">
                <AccordionTrigger className="px-4">
                <div className="flex items-center gap-2">
                    <Sliders className="h-5 w-5" />
                    <span>Prioritization Weights</span>
                </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pt-4 space-y-6">
                <div className="space-y-3">
                    <Label>Client Priority</Label>
                    <Slider
                    defaultValue={[priorities.priorityLevel]}
                    max={100}
                    step={1}
                    onValueChange={(value) => onPriorityChange({ ...priorities, priorityLevel: value[0] })}
                    />
                </div>
                <div className="space-y-3">
                    <Label>Task Fulfillment</Label>
                    <Slider
                    defaultValue={[priorities.fulfillment]}
                    max={100}
                    step={1}
                    onValueChange={(value) => onPriorityChange({ ...priorities, fulfillment: value[0] })}
                    />
                </div>
                <div className="space-y-3">
                    <Label>Workload Fairness</Label>
                    <Slider
                    defaultValue={[priorities.fairness]}
                    max={100}
                    step={1}
                    onValueChange={(value) => onPriorityChange({ ...priorities, fairness: value[0] })}
                    />
                </div>
                </AccordionContent>
            </AccordionItem>
            </Accordion>
        </ScrollArea>
      </CardContent>
      <div className="p-4 mt-auto border-t">
        <Button className="w-full" onClick={onExport} disabled={totalErrors > 0}>
          <FileDown className="mr-2 h-4 w-4" />
          {totalErrors > 0 ? 'Fix issues to export' : 'Export Data & Rules'}
        </Button>
      </div>
    </Card>
  );
}

    