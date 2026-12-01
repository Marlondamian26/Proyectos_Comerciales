"use client";

import { useMemo, useState } from "react";
import { Command } from "cmdk";
import { Check, ChevronDown, Search } from "lucide-react";

export interface SearchableSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  label?: string;
  id?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Buscar...",
  emptyMessage = "Sin resultados",
  label,
  id = "searchable-select",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return options;
    return options.filter((option) =>
      `${option.label} ${option.description ?? ""}`.toLowerCase().includes(term)
    );
  }, [options, search]);

  const selected = options.find((option) => option.value === value);

  return (
    <div className="relative">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        id={id}
        onClick={() => setOpen((current) => !current)}
        className="w-full h-11 px-3 rounded-lg border border-border bg-background text-left flex items-center justify-between hover:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={selected ? "text-foreground" : "text-muted-foreground"}>
          {selected?.label || placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
            aria-label="Cerrar selector"
            tabIndex={-1}
          />
          <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-popover border border-border rounded-lg shadow-lg overflow-hidden">
            <Command shouldFilter={false}>
              <div className="flex items-center border-b border-border px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Command.Input
                  value={search}
                  onValueChange={setSearch}
                  placeholder="Escribe para buscar..."
                  className="flex-1 h-10 px-2 bg-transparent text-sm focus:outline-none"
                  autoFocus
                />
              </div>
              <Command.List className="max-h-64 overflow-y-auto p-1">
                {filtered.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">{emptyMessage}</p>
                ) : (
                  filtered.map((option) => (
                    <Command.Item
                      key={option.value}
                      value={option.value}
                      onSelect={() => {
                        onChange(option.value);
                        setOpen(false);
                        setSearch("");
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-md text-sm cursor-pointer aria-selected:bg-surface-raised hover:bg-surface-raised"
                    >
                      <div>
                        <p className="font-medium text-foreground">{option.label}</p>
                        {option.description && (
                          <p className="text-xs text-muted-foreground">{option.description}</p>
                        )}
                      </div>
                      {option.value === value && <Check className="h-4 w-4 text-primary" />}
                    </Command.Item>
                  ))
                )}
              </Command.List>
            </Command>
          </div>
        </>
      )}
    </div>
  );
}
