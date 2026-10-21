"use client";

import clsx from "clsx";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, fieldClass } from "@/components/ui/input";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// There is no contact endpoint on the backend yet, so sending opens the visitor's own email app
// with the message filled in. When an endpoint exists, replace the mailto block with a hook call
// (see docs/FRONTEND_GUIDE.md, "Adding a feature").
export default function ContactForm({ recipient }: { recipient: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const next: Errors = {};
    if (!name) next.name = "Please enter your name.";
    if (!EMAIL_RE.test(email)) next.email = "Please enter a valid email address.";
    if (message.length < 10) next.message = "Please write at least 10 characters.";
    setErrors(next);
    setNotice(null);
    if (Object.keys(next).length > 0) return;

    if (!EMAIL_RE.test(recipient)) {
      setNotice({ tone: "error", text: "The restaurant's contact email isn't set up yet, so this message can't be sent." });
      return;
    }

    const subject = encodeURIComponent(`Message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    setNotice({ tone: "ok", text: "Opening your email app. Press send there to finish." });
  }

  const describedBy = (key: keyof Errors) => (errors[key] ? `contact-${key}-error` : undefined);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:grid-cols-2 sm:p-8">
      <Field label="Name" htmlFor="contact-name" error={errors.name}>
        <Input id="contact-name" name="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} aria-describedby={describedBy("name")} />
      </Field>
      <Field label="Email" htmlFor="contact-email" error={errors.email}>
        <Input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby={describedBy("email")} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Message" htmlFor="contact-message" error={errors.message}>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            placeholder="How can we help?"
            aria-invalid={!!errors.message}
            aria-describedby={describedBy("message")}
            className={clsx(fieldClass, "h-auto min-h-32 py-3")}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="rounded-full px-8">Send message</Button>
        {notice && (
          <p role="status" className={clsx("mt-3 text-sm", notice.tone === "ok" ? "text-success" : "text-danger")}>
            {notice.text}
          </p>
        )}
      </div>
    </form>
  );
}
