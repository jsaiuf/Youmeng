import { useEffect, useRef, useState } from "react";
import type { AgentSubagentOutput } from "@/types/agentChat";
import { buildHotelQuery, runAgentInlineQuery } from "@/utils/agentInlineQuery";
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
import { AgentInlineResult } from "./AgentInlineResult";
import { DatePickerField } from "./DatePickerField";

interface AddHotelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
  defaultLocation?: string;
}

export function AddHotelDialog({
  open,
  onOpenChange,
  defaultDate,
  defaultLocation,
}: AddHotelDialogProps) {
  const [location, setLocation] = useState("");
  const [checkInDate, setCheckInDate] = useState<Date | undefined>();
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
    setLocation(defaultLocation ?? "");
    setCheckInDate(parseIsoDayDate(defaultDate) ?? new Date());
    setLoading(false);
    setError(null);
    setResult(null);
  }, [open, defaultDate, defaultLocation]);

  const handleClose = (next: boolean) => {
    if (!next) abortRef.current?.abort();
    onOpenChange(next);
  };

  const handleSubmit = async () => {
    const place = location.trim();
    if (!place) {
      setError("请填写地点");
      return;
    }
    if (!checkInDate) {
      setError("请选择入住时间");
      return;
    }

    const dateLabel = formatAgentDate(checkInDate);
    const message = buildHotelQuery(dateLabel, place);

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
      if (output.plan_type !== "travel_hotel_search") {
        setError("返回结果不是酒店查询数据");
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
          <DialogTitle>添加酒店</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="hotel-location">地点</Label>
            <Input
              id="hotel-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="例如：武汉江汉路"
              disabled={loading}
            />
          </div>
          <DatePickerField
            id="hotel-checkin"
            label="入住时间"
            value={checkInDate}
            onChange={setCheckInDate}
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
