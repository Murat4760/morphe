import { ClockIcon } from "lucide-react";
import { useId, type ChangeEventHandler } from "react";
import { Label } from "./label";
import { SelectNative } from "./select-native";

export interface ServiceWindowOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ServiceWindowSelectProps {
  windows: ServiceWindowOption[];
  label?: string;
  name?: string;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  autoComplete?: string;
  disabled?: boolean;
  onChange?: ChangeEventHandler<HTMLSelectElement>;
}

export default function ServiceWindowSelect({
  windows,
  label = "Service window",
  name = "service-window",
  required,
  value,
  defaultValue,
  autoComplete = "off",
  disabled,
  onChange,
}: ServiceWindowSelectProps) {
  const id = useId();
  return (
    <div className="*:not-first:mt-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="group relative">
        <SelectNative
          autoComplete={autoComplete}
          className="ps-9"
          defaultValue={defaultValue}
          disabled={disabled}
          id={id}
          name={name}
          onChange={onChange}
          required={required}
          value={value}
        >
          {windows.map((windowOption) => (
            <option
              disabled={windowOption.disabled}
              key={windowOption.value}
              value={windowOption.value}
            >
              {windowOption.label}
            </option>
          ))}
        </SelectNative>
        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 group-has-[select[disabled]]:opacity-50">
          <ClockIcon aria-hidden="true" size={16} />
        </div>
      </div>
    </div>
  );
}
