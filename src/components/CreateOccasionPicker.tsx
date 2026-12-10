"use client";

import { useT } from "@/lib/i18n";
import { OCCASIONS, type OccasionId } from "@/lib/templates";
import { CreateStep } from "./CreateStep";

type Props = {
  value: OccasionId;
  onChange: (id: OccasionId) => void;
};

export function CreateOccasionPicker({ value, onChange }: Props) {
  const { t } = useT();
  const index = OCCASIONS.findIndex((o) => o.id === value);
  return (
    <fieldset>
      <legend className="mb-2 flex items-center text-sm font-semibold">
        <CreateStep n={1} />
        {t.create.occasionLegend}
      </legend>
      <div className="relative grid grid-cols-3 rounded-full bg-ink/8 p-1">
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-white shadow-md transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {OCCASIONS.map((option) => {
          const isSelected = option.id === value;
          return (
            <label
              key={option.id}
              className={`relative z-10 flex min-h-11 cursor-pointer items-center justify-center rounded-full text-[15px] transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
                isSelected ? "font-semibold text-ink" : "text-ink/65"
              }`}
            >
              <input
                type="radio"
                name="occasion"
                value={option.id}
                checked={isSelected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              {t.occasions[option.id].label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
