"use client";

import { useMemo, useState } from "react";

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  required?: boolean;
  placeholder?: string;
}

export default function MultiSelect({
  label,
  options,
  value,
  onChange,
  required,
  placeholder = "Selecciona una o más opciones",
}: MultiSelectProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      options.filter((option) =>
        option.label.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [options, query]
  );

  const toggle = (optionValue: string) => {
    onChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue]
    );
  };

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      <div className="rounded-lg border border-border bg-background p-2">
        {options.length > 5 && (
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mb-2 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            placeholder="Buscar..."
            aria-label={`Buscar ${label.toLowerCase()}`}
          />
        )}
        {value.length > 0 && (
          <p className="mb-2 text-xs text-muted-foreground">
            {value.length} seleccionada{value.length === 1 ? "" : "s"}
          </p>
        )}
        <div
          role="listbox"
          aria-label={label}
          aria-multiselectable="true"
          className="max-h-52 space-y-1 overflow-y-auto"
        >
          {filtered.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">{placeholder}</p>
          ) : (
            filtered.map((option) => (
              <label
                key={option.value}
                role="option"
                aria-selected={value.includes(option.value)}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
              >
                <input
                  type="checkbox"
                  checked={value.includes(option.value)}
                  onChange={() => toggle(option.value)}
                  required={required && value.length === 0}
                  className="h-4 w-4"
                />
                {option.label}
              </label>
            ))
          )}
        </div>
      </div>
    </fieldset>
  );
}
