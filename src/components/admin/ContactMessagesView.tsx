"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminFeedback } from "@/providers/AdminFeedbackProvider";
import { humanizeApiError } from "@/lib/api";
import {
  getContactMessages,
  updateContactMessageStatus,
  type ContactMessage,
} from "@/lib/contentApi";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function ContactMessagesView() {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { notify } = useAdminFeedback();

  useEffect(() => {
    let active = true;
    getContactMessages()
      .then((rows) => {
        if (!active) return;
        setMessages(rows);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) setError(humanizeApiError(cause));
      });
    return () => { active = false; };
  }, [attempt]);

  async function changeStatus(message: ContactMessage) {
    if (busyId) return;
    const status = message.status === "unread" ? "read" : "unread";
    setBusyId(message.id);
    try {
      const updated = await updateContactMessageStatus(message.id, status);
      setMessages((current) => current?.map((row) => row.id === updated.id ? updated : row) ?? null);
      notify("success", `Message marked ${status}.`);
    } catch (cause) {
      notify("error", humanizeApiError(cause));
    } finally {
      setBusyId(null);
    }
  }

  if (!messages && !error) return <Skeleton className="h-72" />;
  if (!messages) {
    return (
      <StateMessage title="Couldn't load contact messages" description={error ?? undefined}>
        <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
      </StateMessage>
    );
  }

  const unreadCount = messages.filter((message) => message.status === "unread").length;

  return (
    <div className="max-w-5xl space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Contact messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {messages.length} {messages.length === 1 ? "message" : "messages"} · {unreadCount} unread
        </p>
      </div>
      {messages.length === 0 ? (
        <StateMessage title="No messages yet" description="Messages sent through the public contact form will appear here." />
      ) : (
        <div className="space-y-3">
          {messages.map((message) => (
            <Card key={message.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold">{message.name}</h2>
                  <a
                    href={`mailto:${message.email}?subject=${encodeURIComponent("Re: Contact message")}`}
                    className="break-all text-sm text-primary underline-offset-4 hover:underline"
                  >
                    {message.email}
                  </a>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(message.createdAt)}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  message.status === "unread" ? "bg-primary/10 text-primary" : "bg-soft text-muted-foreground"
                }`}>
                  {message.status}
                </span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.message}</p>
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={busyId === message.id}
                  disabled={busyId !== null && busyId !== message.id}
                  onClick={() => void changeStatus(message)}
                >
                  Mark {message.status === "unread" ? "read" : "unread"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
