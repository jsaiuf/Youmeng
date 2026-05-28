import { useEffect, useRef, useState } from "react";
import type { AgentSubagentOutput } from "@/types/agentChat";
import {
  buildTransportQuery,
  runAgentInlineQuery,
} from "@/utils/agentInlineQuery";
import { formatAgentDate, parseIsoDayDate } from "@/utils/formatAgentDate";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/app/components/ui/toggle-group";
import { AgentInlineResult } from "./AgentInlineResult";
import { DatePickerField } from "./DatePickerField";

type TransportMode = "flight" | "train";

interface AddTransportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
}

export function AddTransportDialog({
  open,
  onOpenChange,
  defaultDate,
}: AddTransportDialogProps) {
  const [mode, setMode] = useState<TransportMode>("flight");
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [departDate, setDepartDate] = useState<Date | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentSubagentOutput | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }
    setMode("flight");
    setFromCity("");
    setToCity("");
    setDepartDate(parseIsoDayDate(defaultDate) ?? new Date());
    setLoading(false);
    setError(null);
    setResult(null);
  }, [open, defaultDate]);

  const handleClose = (next: boolean) => {
    if (!next) abortRef.current?.abort();
    onOpenChange(next);
  };

  const handleSubmit = async () => {
    const from = fromCity.trim();
    const to = toCity.trim();
    if (!from || !to) {
      setError("请填写出发城市和到达城市");
      return;
    }
    if (!departDate) {
      setError("请选择出发日期");
      return;
    }

    const dateLabel = formatAgentDate(departDate);
    const message = buildTransportQuery(mode, dateLabel, from, to);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const output = await runAgentInlineQuery(message, controller.signal);
      if (!output) {
        setError("未获取到有效查询结果，请稍后重试");
        return;
      }
      if (
        mode === "flight" &&
        output.plan_type !== "flight_ticket_search"
      ) {
        setError("返回结果不是机票查询数据");
        return;
      }
      if (mode === "train" && output.plan_type !== "train_ticket") {
        setError("返回结果不是火车票查询数据");
        return;
      }
      setResult(output);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "查询失败，请稍后重试");
    } finally {
      setLoading(false);
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>添加火车 / 飞机</DialogTitle>
        </DialogHeader>

        <ToggleGroup
          type="single"
          value={mode}
          onValueChange={(v) => v && setMode(v as TransportMode)}
          className="w-full"
        >
          <ToggleGroupItem value="flight" className="flex-1">
            飞机票
          </ToggleGroupItem>
          <ToggleGroupItem value="train" className="flex-1">
            火车票
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="transport-from">出发城市</Label>
            <Input
              id="transport-from"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              placeholder="例如：北京"
              disabled={loading}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="transport-to">到达城市</Label>
            <Input
              id="transport-to"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              placeholder="例如：上海"
              disabled={loading}
            />
          </div>
          <DatePickerField
            id="transport-date"
            label="出发日期"
            value={departDate}
            onChange={setDepartDate}
            disabled={loading}
          />
        </div>

        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "查询中…" : "确认查询"}
        </Button>

        <AgentInlineResult output={result} loading={loading} error={error} />
      </DialogContent>
    </Dialog>
  );
}
