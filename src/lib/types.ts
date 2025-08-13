export interface Client {
  ClientID: string;
  ClientName: string;
  PriorityLevel: number;
  RequestedTaskIDs: string;
  GroupTag: string;
  AttributesJSON: string;
  [key: string]: any;
}

export interface Worker {
  WorkerID: string;
  WorkerName: string;
  Skills: string;
  AvailableSlots: string;
  MaxLoadPerPhase: number;
  WorkerGroup: string;
  QualificationLevel: number;
  [key: string]: any;
}

export interface Task {
  TaskID: string;
  TaskName: string;
  Category: string;
  Duration: number;
  RequiredSkills: string;
  PreferredPhases: string;
  MaxConcurrent: number;
  [key: string]: any;
}

export type DataRecord = Client | Worker | Task;
export type DataType = 'clients' | 'workers' | 'tasks';

export interface ValidationError {
  id: string;
  entityType: DataType;
  rowId: string;
  field: string;
  message: string;
}

export interface Rule {
  id: string;
  text: string;
  json: object;
}

export interface Priorities {
  priorityLevel: number;
  fulfillment: number;
  fairness: number;
}

export interface FilterCondition {
  field: string;
  operator: string;
  value: any;
}

export type AllData = {
    clients: Client[];
    workers: Worker[];
    tasks: Task[];
}
