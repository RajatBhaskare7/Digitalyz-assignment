"use client";

import * as React from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { naturalLanguageFilter } from '@/ai/flows/natural-language-filter';
import type { FilterCondition } from '@/lib/types';

interface FilterBarProps {
  onFilter: (filters: FilterCondition[] | null) => void;
  dataFields: string[];
  setHighlight: (text: string) => void;
  query: string;
  setQuery: (query: string) => void;
}

export function FilterBar({ onFilter, dataFields, setHighlight, query, setQuery }: FilterBarProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSearch = async () => {
    if (!query.trim()) {
      onFilter(null);
      setHighlight('');
      return;
    }
    
    setHighlight(query);
    setIsLoading(true);
    try {
      const result = await naturalLanguageFilter({ query, dataFields });
      onFilter(result.filterConditions);
    } catch (error) {
      console.error("Error filtering data:", error);
      onFilter([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  React.useEffect(() => {
    if (query === '') {
      onFilter(null);
      setHighlight('');
    }
  }, [query, onFilter, setHighlight]);

  return (
    <div className="flex w-full items-center space-x-2">
      <div className="relative flex-grow">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Filter with natural language (e.g., 'clients with priority 1')"
          className="pl-10"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
      </div>
      <Button onClick={handleSearch} disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
        Search
      </Button>
    </div>
  );
}
