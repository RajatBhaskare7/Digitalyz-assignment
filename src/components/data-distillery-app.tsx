
"use client";

import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { DataTable } from './data-table';
import { FileUploader } from './file-uploader';
import { FilterBar } from './filter-bar';
import { ControlPanel } from './control-panel';
import { Logo } from './icons';
import { runAllValidations } from '@/lib/validators';
import { stringifyCsv } from '@/lib/csv';
import type { Client, Worker, Task, DataType, ValidationError, Rule, Priorities, FilterCondition, DataRecord } from '@/lib/types';
import { SAMPLE_CLIENTS, SAMPLE_WORKERS, SAMPLE_TASKS, CLIENT_HEADERS, WORKER_HEADERS, TASK_HEADERS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { PanelRightOpen } from 'lucide-react';
import JSZip from 'jszip';

export function DataDistilleryApp() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = React.useState<DataType>('clients');

  const [clients, setClients] = React.useState<Client[]>(SAMPLE_CLIENTS);
  const [workers, setWorkers] = React.useState<Worker[]>(SAMPLE_WORKERS);
  const [tasks, setTasks] = React.useState<Task[]>(SAMPLE_TASKS);
  
  const [filteredClients, setFilteredClients] = React.useState<Client[]>(SAMPLE_CLIENTS);
  const [filteredWorkers, setFilteredWorkers] = React.useState<Worker[]>(SAMPLE_WORKERS);
  const [filteredTasks, setFilteredTasks] = React.useState<Task[]>(SAMPLE_TASKS);
  
  const [validationErrors, setValidationErrors] = React.useState<ValidationError[]>([]);
  const [rules, setRules] = React.useState<Rule[]>([]);
  const [priorities, setPriorities] = React.useState<Priorities>({ priorityLevel: 70, fulfillment: 80, fairness: 50 });
  const [filterHighlight, setFilterHighlight] = React.useState('');
  const [filterQuery, setFilterQuery] = React.useState('');


  const dataMap = {
    clients: { data: clients, setter: setClients, headers: CLIENT_HEADERS, filteredData: filteredClients, filteredSetter: setFilteredClients },
    workers: { data: workers, setter: setWorkers, headers: WORKER_HEADERS, filteredData: filteredWorkers, filteredSetter: setFilteredWorkers },
    tasks: { data: tasks, setter: setTasks, headers: TASK_HEADERS, filteredData: filteredTasks, filteredSetter: setFilteredTasks },
  };

  React.useEffect(() => {
    const errors = runAllValidations(clients, workers, tasks);
    setValidationErrors(errors);
  }, [clients, workers, tasks]);
  
  const handleDataUpdate = (dataType: DataType, rowIndex: number, columnId: string, value: any) => {
    const { data, setter, filteredSetter } = dataMap[dataType];
    const updatedData = [...data];
    updatedData[rowIndex] = { ...updatedData[rowIndex], [columnId]: value };
    setter(updatedData as any);
    // Also update filtered data to reflect changes immediately
    const updatedFilteredData = dataMap[dataType].filteredData.map(item =>
        item[dataMap[dataType].headers[0]] === updatedData[rowIndex][dataMap[dataType].headers[0]] ? updatedData[rowIndex] : item
    );
    filteredSetter(updatedFilteredData as any);
  };
  
  const handleBulkUpdate = (dataType: DataType, newData: DataRecord[]) => {
    const { setter, filteredSetter } = dataMap[dataType];
    setter(newData as any);
    filteredSetter(newData as any);
  };

  const handleFileUpload = (dataType: DataType, loadedData: any[]) => {
    const { setter, filteredSetter } = dataMap[dataType];
    setter(loadedData as any);
    filteredSetter(loadedData as any);
    setFilterQuery('');
    setFilterHighlight('');
  };

  const handleFilter = (dataType: DataType) => (filters: FilterCondition[] | null) => {
    const { data, filteredSetter } = dataMap[dataType];
    if (filters === null) {
      filteredSetter(data);
      return;
    }

    let filteredData = [...data];
    filters.forEach(filter => {
      filteredData = filteredData.filter(row => {
        const rowValue = row[filter.field];
        if (rowValue === undefined) return false;
        
        const filterValue = isNaN(Number(filter.value)) ? filter.value.toLowerCase() : Number(filter.value);
        const cellValue = typeof rowValue === 'string' ? rowValue.toLowerCase() : rowValue;

        switch (filter.operator.toLowerCase()) {
          case 'equals': return cellValue == filterValue;
          case 'not equals': return cellValue != filterValue;
          case 'greater than': return cellValue > filterValue;
          case 'less than': return cellValue < filterValue;
          case 'contains': return String(cellValue).includes(String(filterValue));
          case 'not contains': return !String(cellValue).includes(String(filterValue));
          default: return false;
        }
      });
    });
    filteredSetter(filteredData);
  };

  const handleExport = async () => {
    const rulesConfig = {
      rules: rules.map(r => r.json),
      priorities,
    };

    const zip = new JSZip();
    zip.file('clients.csv', stringifyCsv(clients));
    zip.file('workers.csv', stringifyCsv(workers));
    zip.file('tasks.csv', stringifyCsv(tasks));
    zip.file('rules.json', JSON.stringify(rulesConfig, null, 2));

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = 'data-distillery-export.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    toast({ title: "Export Successful", description: "Data and rules zip file has been downloaded." });
  };
  
  const controlPanelContent = (
    <ControlPanel
      validationErrors={validationErrors}
      rules={rules}
      priorities={priorities}
      onRuleAdd={(rule) => setRules(prev => [...prev, rule])}
      onRuleRemove={(ruleId) => setRules(prev => prev.filter(r => r.id !== ruleId))}
      onPriorityChange={setPriorities}
      onExport={handleExport}
      data={{clients, workers, tasks}}
      onDataUpdate={handleDataUpdate}
      onBulkUpdate={handleBulkUpdate}
    />
  );
  
  const renderTabContent = (type: DataType) => {
    return (
        <TabsContent value={type} className="flex-grow flex flex-col mt-4 space-y-4">
        <FileUploader onDataLoaded={(d) => handleFileUpload(type, d)} />
        <FilterBar
            onFilter={handleFilter(type)}
            dataFields={dataMap[type].headers}
            setHighlight={setFilterHighlight}
            query={filterQuery}
            setQuery={setFilterQuery}
        />
        <DataTable
        dataType={type}
        data={dataMap[type].filteredData}
        headers={dataMap[type].headers}
        validationErrors={validationErrors}
        onUpdate={handleDataUpdate}
        filterHighlight={filterHighlight}
        />
        </TabsContent>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/40">
      <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Logo className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Data Distillery</h1>
        </div>
        <div className='flex items-center gap-4'>
          {/* <p className="text-sm text-muted-foreground hidden md:block">Forg</p> */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <PanelRightOpen className="h-5 w-5" />
                   <span className="sr-only">Open Controls</span>
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[320px] sm:w-[420px] p-0">
                {controlPanelContent}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div className="flex-grow grid md:grid-cols-[1fr_400px] gap-6 p-6">
        <main className="flex-grow flex flex-col">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as DataType)} className="flex-grow flex flex-col">
            <div className="bg-card p-1 rounded-lg self-start">
              <TabsList>
                <TabsTrigger value="clients">Clients</TabsTrigger>
                <TabsTrigger value="workers">Workers</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
              </TabsList>
            </div>
            {renderTabContent('clients')}
            {renderTabContent('workers')}
            {renderTabContent('tasks')}
          </Tabs>
        </main>
        <aside className="hidden md:block">
          {controlPanelContent}
        </aside>
      </div>
    </div>
  );
}
