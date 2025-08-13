import type { Client, Worker, Task, ValidationError, DataType, DataRecord } from './types';

const validateDuplicateIds = (data: DataRecord[], entityType: DataType, idField: string): ValidationError[] => {
  const errors: ValidationError[] = [];
  const idCounts = new Map<string, number[]>();

  data.forEach((row, index) => {
    const id = row[idField];
    if (id) {
      if (!idCounts.has(id)) {
        idCounts.set(id, []);
      }
      idCounts.get(id)!.push(index);
    }
  });

  idCounts.forEach((indices, id) => {
    if (indices.length > 1) {
      indices.forEach(index => {
        errors.push({
          id: `${entityType}-${id}-${idField}-${index}`,
          entityType,
          rowId: data[index][idField],
          field: idField,
          message: `Duplicate ID '${id}' found.`
        });
      });
    }
  });

  return errors;
};

const validateClientData = (clients: Client[]): ValidationError[] => {
  let errors: ValidationError[] = [];
  errors = errors.concat(validateDuplicateIds(clients, 'clients', 'ClientID'));

  clients.forEach(client => {
    if (client.PriorityLevel < 1 || client.PriorityLevel > 5) {
      errors.push({
        id: `clients-${client.ClientID}-PriorityLevel`,
        entityType: 'clients',
        rowId: client.ClientID,
        field: 'PriorityLevel',
        message: 'PriorityLevel must be between 1 and 5.'
      });
    }
    try {
      JSON.parse(client.AttributesJSON);
    } catch (e) {
      errors.push({
        id: `clients-${client.ClientID}-AttributesJSON`,
        entityType: 'clients',
        rowId: client.ClientID,
        field: 'AttributesJSON',
        message: 'AttributesJSON is not valid JSON.'
      });
    }
  });

  return errors;
};

const validateWorkerData = (workers: Worker[]): ValidationError[] => {
    let errors: ValidationError[] = [];
    errors = errors.concat(validateDuplicateIds(workers, 'workers', 'WorkerID'));

    workers.forEach(worker => {
        try {
            const slots = JSON.parse(worker.AvailableSlots);
            if (!Array.isArray(slots) || !slots.every(s => typeof s === 'number')) {
                throw new Error();
            }
        } catch (e) {
            errors.push({
                id: `workers-${worker.WorkerID}-AvailableSlots`,
                entityType: 'workers',
                rowId: worker.WorkerID,
                field: 'AvailableSlots',
                message: 'AvailableSlots must be an array of numbers (e.g., [1,2,3]).'
            });
        }
    });

    return errors;
}

const validateTaskData = (tasks: Task[]): ValidationError[] => {
    let errors: ValidationError[] = [];
    errors = errors.concat(validateDuplicateIds(tasks, 'tasks', 'TaskID'));
    
    tasks.forEach(task => {
        if (task.Duration < 1) {
            errors.push({
                id: `tasks-${task.TaskID}-Duration`,
                entityType: 'tasks',
                rowId: task.TaskID,
                field: 'Duration',
                message: 'Duration must be at least 1.'
            });
        }
    });

    return errors;
}


export const runAllValidations = (clients: Client[], workers: Worker[], tasks: Task[]): ValidationError[] => {
  let allErrors: ValidationError[] = [];
  allErrors = allErrors.concat(validateClientData(clients));
  allErrors = allErrors.concat(validateWorkerData(workers));
  allErrors = allErrors.concat(validateTaskData(tasks));
  return allErrors;
};
