"use client";

import { UploadCloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { parseCsv, parseXlsx } from '@/lib/csv';

interface FileUploaderProps<T> {
  onDataLoaded: (data: T[]) => void;
}

export function FileUploader<T>({ onDataLoaded }: FileUploaderProps<T>) {
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const fileName = file.name.toLowerCase();
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          let parsedData: T[];
          if (fileName.endsWith('.csv')) {
            const text = e.target?.result as string;
            parsedData = parseCsv<T>(text);
          } else if (fileName.endsWith('.xlsx')) {
            const buffer = e.target?.result as ArrayBuffer;
            parsedData = parseXlsx<T>(buffer);
          } else {
             toast({
              variant: 'destructive',
              title: 'Invalid File Type',
              description: 'Please upload a CSV or XLSX file.',
            });
            return;
          }
          
          onDataLoaded(parsedData);
          toast({
            title: 'File Uploaded',
            description: `${file.name} has been processed successfully.`,
          });
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'Parsing Error',
            description: `Could not parse the file. ${error instanceof Error ? error.message : ''}`,
          });
        }
      };
      
      if (file.name.toLowerCase().endsWith('.csv')) {
        reader.readAsText(file);
      } else if (file.name.toLowerCase().endsWith('.xlsx')) {
        reader.readAsArrayBuffer(file);
      } else {
        toast({
            variant: 'destructive',
            title: 'Invalid File Type',
            description: 'Please upload a CSV or XLSX file.',
        });
        return;
      }
    }
     // Reset the input value to allow re-uploading the same file
     if(event.target){
        event.target.value = '';
     }
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full p-4 border-2 border-dashed rounded-lg border-border hover:border-primary transition-colors cursor-pointer bg-card">
      <UploadCloud className="w-8 h-8 text-muted-foreground" />
      <p className="mt-2 text-sm text-muted-foreground">
        <span className="font-semibold text-primary">Click to upload</span> or drag and drop
      </p>
      <p className="text-xs text-muted-foreground">CSV or XLSX files only</p>
      <Input
        type="file"
        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
        accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        onChange={handleFileChange}
      />
    </div>
  );
}
