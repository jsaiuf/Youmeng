import { useEffect, useState } from "react";
import { CalendarIcon } from "lucide-react";
import {
  formatAgentDate,
  formatIsoDateInput,
  parseAgentDateLabel,
} from "@/utils/formatAgentDate";
import { Button } from "@/app/components/ui/button";
import { Calendar } from "@/app/components/ui/calendar";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover";
import { cn } from "@/app/components/ui/utils";

interface DatePickerFieldProps {
  id: string;
  label: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
}

export function DatePickerField({
  id,
  label,
  value,
  onChange,
  disabled,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [textValue, setTextValue] = useState("");

  useEffect(() => {
    setTextValue(value ? formatAgentDate(value) : "");
  }, [value]);

  const commitText = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      onChange(undefined);
      setTextValue("");
      return;
    }
    const parsed = parseAgentDateLabel(trimmed);
    if (parsed) {
      onChange(parsed);
      setTextValue(formatAgentDate(parsed));
    } else if (value) {
      setTextValue(formatAgentDate(value));
    }
  };

  return (
    <div className="space-y-1.5 sm:col-span-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          placeholder="2026-5-20"
          value={textValue}
          disabled={disabled}
          className="flex-1"
          onChange={(e) => setTextValue(e.target.value)}
          onBlur={(e) => commitText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitText(textValue);
            }
          }}
        />
        <Input
          type="date"
          aria-label={`${label}（日历选择）`}
          disabled={disabled}
          className="w-[140px] shrink-0 px-2"
          value={value ? formatIsoDateInput(value) : ""}
          onChange={(e) => {
            const next = e.target.value;
            if (!next) {
              onChange(undefined);
              setTextValue("");
              return;
            }
            const parsed = parseAgentDateLabel(next);
            if (parsed) {
              onChange(parsed);
              setTextValue(formatAgentDate(parsed));
            }
          }}
        />
        <Popover open={open} onOpenChange={setOpen} modal={false}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={disabled}
              className="shrink-0"
              aria-label="打开日历"
            >
              <CalendarIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0 z-[200]"
            align="end"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <Calendar
              mode="single"
              selected={value}
              defaultMonth={value}
              onSelect={(d) => {
                onChange(d);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      <p className={cn("text-xs text-slate-500")}>
        可手动输入（如 2026-5-20），或点击右侧日期框 / 日历图标选择
      </p>
    </div>
  );
}
