
"use client";

import * as React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { cn } from '@/lib/utils';
import type { DataRecord, DataType, ValidationError } from '@/lib/types';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';

interface EditableCellProps {
  value: string | number;
  row: number;
  column: string;
  isInvalid: boolean;
  errorMessage?: string;
  onUpdate: (row: number, column: string, value: string | number) => void;
  filterHighlight: string;
}

const EditableCell: React.FC<EditableCellProps> = ({ value, row, column, isInvalid, errorMessage, onUpdate, filterHighlight }) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [currentValue, setCurrentValue] = React.useState(value);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleBlur = () => {
    setIsEditing(false);
    if (String(currentValue).trim() !== String(value).trim()) {
      onUpdate(row, column, currentValue);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setCurrentValue(value);
      setIsEditing(false);
    }
  };

  const highlightText = (text: string) => {
    if (!filterHighlight || !isMounted) return text;
    try {
      const regex = new RegExp(`(${filterHighlight})`, 'gi');
      const parts = String(text).split(regex);
      return parts.map((part, index) =>
        regex.test(part) ? <mark key={index} className="bg-yellow-300 text-black p-0 rounded-sm">{part}</mark> : part
      );
    } catch (e) {
        return text;
    }
  };

  const cellContent = (
    <div
      onClick={() => setIsEditing(true)}
      className={cn("min-h-[2rem] px-2 py-1 -m-2 rounded-md cursor-pointer hover:bg-muted/50", isInvalid && "text-destructive")}
    >
      {column.toLowerCase().includes('json') ? <Badge variant="outline">JSON</Badge> : highlightText(String(value))}
    </div>
  );

  if (isEditing) {
    return (
      <Input
        value={currentValue}
        onChange={(e) => setCurrentValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        autoFocus
        className={cn("h-8 text-base", isInvalid && "border-destructive ring-destructive ring-1")}
      />
    );
  }

  return isInvalid ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{cellContent}</TooltipTrigger>
        <TooltipContent>
          <p>{errorMessage}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : cellContent;
};

interface DataTableProps {
  data: DataRecord[];
  headers: string[];
  dataType: DataType;
  validationErrors: ValidationError[];
  onUpdate: (dataType: DataType, rowIndex: number, columnId: string, value: any) => void;
  filterHighlight: string;
}

export function DataTable({ data, headers, dataType, validationErrors, onUpdate, filterHighlight }: DataTableProps) {
  
  const getValidationError = (rowId: string, field: string) => {
    return validationErrors.find(err => err.rowId === rowId && err.field === field);
  };

  const idField = headers[0];
  
  return (
    <div className="border rounded-lg bg-card flex-grow h-0">
      <ScrollArea className="h-full">
        <Table>
            <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
            <TableRow>
                {headers.map(header => (
                <TableHead key={header}>{header}</TableHead>
                ))}
            </TableRow>
            </TableHeader>
            <TableBody>
            {data.length > 0 ? (
                data.map((row, rowIndex) => {
                const rowId = String(row[idField]);
                return (
                    <TableRow key={rowId || rowIndex}>
                    {headers.map(header => {
                        const validationError = getValidationError(rowId, header);
                        const isInvalid = !!validationError;
                        return (
                        <TableCell
                            key={`${rowId || ''}-${header}`}
                            className={cn(isInvalid && "bg-destructive/10")}
                        >
                            <EditableCell
                            value={row[header]}
                            row={rowIndex}
                            column={header}
                            isInvalid={isInvalid}
                            errorMessage={validationError?.message}
                            onUpdate={(r, c, v) => onUpdate(dataType, r, c, v)}
                            filterHighlight={filterHighlight}
                            />
                        </TableCell>
                        )
                    })}
                    </TableRow>
                )
                })
            ) : (
                <TableRow>
                <TableCell colSpan={headers.length} className="h-24 text-center">
                    No data available. Try uploading a file.
                </TableCell>
                </TableRow>
            )}
            </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
