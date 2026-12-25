"use client";

import { useEffect, useState } from "react";

type ExamTimerProps = {
  initialSeconds: number;
  onExpire: () => void | Promise<void>;
};

export function ExamTimer({ initialSeconds, onExpire }: ExamTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const deadline = Date.now() + initialSeconds * 1000;
    const update = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [initialSeconds]);

  useEffect(() => {
    if (seconds === 0) void onExpire();
  }, [seconds, onExpire]);

  const time = `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60)
    .toString().padStart(2, "0")}`;
  return <span role="timer" aria-live="off" className="font-mono font-semibold text-[#023E8A]">{time}</span>;
}
