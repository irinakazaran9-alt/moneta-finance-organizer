"use client";
import React, { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const DAILY_LIMIT = 5;

export default function AIChat({ userData }: { userData: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Привет! Я Монета AI, ваш финансовый помощник. Назовите любую сумму для разбора или задайте вопрос по бюджету.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [btnPos, setBtnPos] = useState({ right: 24, bottom: 24 });
  const [winPos, setWinPos] = useState({ right: 24, bottom: 24 });

  const [usedToday, setUsedToday] = useState(0);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [resetTimer, setResetTimer] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  const getTodayKey = () => {
    const d = new Date();
    return `moneta_ai_limit_${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  useEffect(() => {
    const saved = localStorage.getItem(getTodayKey());
    if (saved) setUsedToday(Number(saved) || 0);
  }, []);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setInterval(() => {
      setCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldownSec]);

  useEffect(() => {
    if (usedToday < DAILY_LIMIT) return;
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      );
      const diff = Math.max(
        0,
        Math.floor((tomorrow.getTime() - now.getTime()) / 1000)
      );
      const h = String(Math.floor(diff / 3600)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
      const s = String(diff % 60).padStart(2, "0");
      setResetTimer(`${h}:${m}:${s}`);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [usedToday]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const startButtonDrag = (clientX: number, clientY: number) => {
    dragStartRef.current = { x: clientX, y: clientY };
    movedRef.current = false;
    const startRight = btnPos.right;
    const startBottom = btnPos.bottom;

    const onMove = (moveX: number, moveY: number) => {
      const dx = moveX - dragStartRef.current.x;
      const dy = moveY - dragStartRef.current.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        movedRef.current = true;
        const maxRight = Math.max(16, window.innerWidth - 76);
        const maxBottom = Math.max(16, window.innerHeight - 76);
        const nextRight = Math.min(maxRight, Math.max(16, startRight - dx));
        const nextBottom = Math.min(maxBottom, Math.max(16, startBottom - dy));
        setBtnPos({ right: nextRight, bottom: nextBottom });
      }
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const cleanup = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", cleanup);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", cleanup);
      if (!movedRef.current) {
        setIsOpen(true);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", cleanup);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", cleanup);
  };

  const startWindowDrag = (
    clientX: number,
    clientY: number,
    target: HTMLElement
  ) => {
    if (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "BUTTON" ||
      target.closest("button") ||
      target.closest("[data-chat-scroll]")
    ) {
      return;
    }

    dragStartRef.current = { x: clientX, y: clientY };
    const startRight = winPos.right;
    const startBottom = winPos.bottom;

    const onMove = (moveX: number, moveY: number) => {
      const dx = moveX - dragStartRef.current.x;
      const dy = moveY - dragStartRef.current.y;
      const maxRight = Math.max(12, window.innerWidth - 336);
      const maxBottom = Math.max(12, window.innerHeight - 456);
      const nextRight = Math.min(maxRight, Math.max(12, startRight - dx));
      const nextBottom = Math.min(maxBottom, Math.max(12, startBottom - dy));
      setWinPos({ right: nextRight, bottom: nextBottom });
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const cleanup = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", cleanup);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", cleanup);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", cleanup);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", cleanup);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading || cooldownSec > 0 || usedToday >= DAILY_LIMIT) {
      inputRef.current?.focus();
      return;
    }

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    requestAnimationFrame(() => inputRef.current?.focus());

    const nextCount = usedToday + 1;
    setUsedToday(nextCount);
    localStorage.setItem(getTodayKey(), String(nextCount));
    setCooldownSec(3);

    try {
      const accounts = Array.isArray(userData?.accounts)
        ? userData.accounts
        : [];
      const transactions = Array.isArray(userData?.transactions)
        ? userData.transactions
        : [];
      const goals = Array.isArray(userData?.goals) ? userData.goals : [];

      const balance = accounts.reduce(
        (s: number, a: any) => s + Number(a.balance || 0),
        0
      );
      const income = transactions
        .filter((t: any) => Number(t.amount) > 0)
        .reduce((s: number, t: any) => s + Number(t.amount), 0);
      const expense = transactions
        .filter((t: any) => Number(t.amount) < 0)
        .reduce((s: number, t: any) => s + Math.abs(Number(t.amount)), 0);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          context: { balance, income, expense, accounts, goals },
        }),
      });

      const data = await res.json();
      const replyText =
        data?.reply ||
        data?.message ||
        data?.text ||
        "Уточните, пожалуйста, сумму в цифрах или ваш финансовый вопрос — сразу сделаю расчёт.";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: replyText },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Назовите любую сумму цифрами (например, 15000) или спросите про ваш баланс — я сразу сделаю разбор.",
        },
      ]);
    } finally {
      setIsLoading(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const isLimitReached = usedToday >= DAILY_LIMIT;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onMouseDown={(e) => startButtonDrag(e.clientX, e.clientY)}
          onTouchStart={(e) => {
            if (e.touches[0])
              startButtonDrag(e.touches[0].clientX, e.touches[0].clientY);
          }}
          style={{ right: `${btnPos.right}px`, bottom: `${btnPos.bottom}px` }}
          className="fixed z-50 bg-[#1b3326] text-white p-4 rounded-full shadow-xl border border-white/20 hover:scale-105 transition-transform cursor-grab active:cursor-grabbing select-none"
          aria-label="Открыть чат Монета AI"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      )}

      {isOpen && (
        <div
          onMouseDown={(e) =>
            startWindowDrag(e.clientX, e.clientY, e.target as HTMLElement)
          }
          onTouchStart={(e) => {
            if (e.touches[0])
              startWindowDrag(
                e.touches[0].clientX,
                e.touches[0].clientY,
                e.target as HTMLElement
              );
          }}
          style={{ right: `${winPos.right}px`, bottom: `${winPos.bottom}px` }}
          className="fixed z-50 w-80 sm:w-96 bg-white border-2 border-slate-200 rounded-2xl shadow-2xl h-[440px] flex flex-col cursor-grab active:cursor-grabbing select-none"
        >
