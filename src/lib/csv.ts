import * as XLSX from 'xlsx';

const processRow = <T>(header: string[], values: any[]): T => {
    return header.reduce((obj, nextKey, index) => {
        let value: any = values[index];
        if (typeof value === 'string') {
          value = value.trim();
        }
        
        if (value && !isNaN(Number(value)) && !nextKey.toLowerCase().includes('id') && !nextKey.toLowerCase().includes('name')) {
            value = Number(value);
        }
        (obj as any)[nextKey] = value;
        return obj;
    }, {} as T);
}

export const parseCsv = <T>(csvText: string): T[] => {
    const workbook = XLSX.read(csvText, { type: 'string', raw: true });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Pass options to `sheet_to_json` to ensure it parses correctly
    const json = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, {
        header: 1, // Treat first row as headers
        defval: '', // Default value for empty cells
    });

    if (json.length < 2) return []; // Must have header + at least one data row

    const header = json[0] as string[];
    const dataRows = json.slice(1);

    return dataRows.map(rowValues => {
        return processRow<T>(header, rowValues as any[]);
    });
};


export const parseXlsx = <T>(buffer: ArrayBuffer): T[] => {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);
    
    if (json.length === 0) return [];

    const header = Object.keys(json[0]);
    return json.map(row => {
        const values = header.map(h => row[h]);
        return processRow<T>(header, values);
    });
};

export const stringifyCsv = (data: Record<string, any>[]): string => {
  if (data.length === 0) return '';
  const worksheet = XLSX.utils.json_to_sheet(data);
  return XLSX.utils.sheet_to_csv(worksheet);
}
