import type { Client, Worker, Task } from './types';

export const CLIENT_HEADERS = ["ClientID", "ClientName", "PriorityLevel", "RequestedTaskIDs", "GroupTag", "AttributesJSON"];
export const WORKER_HEADERS = ["WorkerID", "WorkerName", "Skills", "AvailableSlots", "MaxLoadPerPhase", "WorkerGroup", "QualificationLevel"];
export const TASK_HEADERS = ["TaskID", "TaskName", "Category", "Duration", "RequiredSkills", "PreferredPhases", "MaxConcurrent"];

export const SAMPLE_CLIENTS: Client[] = [
  { ClientID: 'C1', ClientName: 'Acme Corp', PriorityLevel: 3, RequestedTaskIDs: 'T17,T27,T33,T31,T20,T3,T32,T26', GroupTag: 'GroupA', AttributesJSON: '{"location":"New York","budget":100000}' },
  { ClientID: 'C2', ClientName: 'Globex Inc', PriorityLevel: 1, RequestedTaskIDs: 'T35,T39,T10,T17,T46', GroupTag: 'GroupB', AttributesJSON: '{"message":"ensure deliverables align with project scope","location":"London","budget":56000}' },
];

export const SAMPLE_WORKERS: Worker[] = [
  { WorkerID: 'W001', WorkerName: 'Alice', Skills: 'frontend,backend', AvailableSlots: '[1,2,3]', MaxLoadPerPhase: 2, WorkerGroup: 'DevA', QualificationLevel: 5 },
  { WorkerID: 'W002', WorkerName: 'Bob', Skills: 'backend,database', AvailableSlots: '[2,3,4]', MaxLoadPerPhase: 1, WorkerGroup: 'DevB', QualificationLevel: 4 },
  { WorkerID: 'W003', WorkerName: 'Charlie', Skills: 'frontend,design', AvailableSlots: '[1,4,5]', MaxLoadPerPhase: 2, WorkerGroup: 'DevA', QualificationLevel: 5 },
];

export const SAMPLE_TASKS: Task[] = [
  { TaskID: 'T01', TaskName: 'Develop Homepage', Category: 'Development', Duration: 2, RequiredSkills: 'frontend', PreferredPhases: '[1,2]', MaxConcurrent: 1 },
  { TaskID: 'T02', TaskName: 'API Integration', Category: 'Development', Duration: 3, RequiredSkills: 'backend', PreferredPhases: '[2,3,4]', MaxConcurrent: 1 },
  { TaskID: 'T03', TaskName: 'Database Migration', Category: 'Data', Duration: 4, RequiredSkills: 'database', PreferredPhases: '[3,4]', MaxConcurrent: 1 },
  { TaskID: 'T04', TaskName: 'UI Mockups', Category: 'Design', Duration: 1, RequiredSkills: 'design', PreferredPhases: '[1]', MaxConcurrent: 2 },
  { TaskID: 'T05', TaskName: 'Setup CI/CD', Category: 'DevOps', Duration: 2, RequiredSkills: 'backend', PreferredPhases: '[4,5]', MaxConcurrent: 1 },
];
