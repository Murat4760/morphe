'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from './badge';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Textarea } from './textarea';

import { Card, CardContent } from './card';
import { MdPerson, MdMailOutline } from 'react-icons/md';

export interface ContactMethod {
  id: string;
  icon: ReactNode;
  label: string;
}

export interface ContactFormProps {
  topics: { value: string; label: string }[];
  submitButtonText?: string;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}

export interface Contact2Props {
  badge?: string;
  heading: string;
  description: string;
  contactMethods: ContactMethod[];
  form: ContactFormProps;
  footerText?: string;
}

type ErrorKey = 'topic' | 'fullName' | 'email' | 'details';
type FormErrors = Partial<Record<ErrorKey, string>>;

const errorOrder: ErrorKey[] = ['topic', 'fullName', 'email', 'details'];

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="field-error text-destructive text-sm font-medium">
      {message}
    </p>
  );
}

export function Contact2({ badge, heading, description, contactMethods, form }: Contact2Props) {
  const uid = useId();
  const [errors, setErrors] = useState<FormErrors>({});
  const ids: Record<ErrorKey, string> = {
    topic: `${uid}-topic`,
    fullName: `${uid}-full-name`,
    email: `${uid}-email`,
    details: `${uid}-details`,
  };
  const errorIds: Record<ErrorKey, string> = {
    topic: `${uid}-topic-error`,
    fullName: `${uid}-full-name-error`,
    email: `${uid}-email-error`,
    details: `${uid}-details-error`,
  };

  const clearError = (key: ErrorKey) => {
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const topic = String(data.get('topic') ?? '').trim();
    const fullName = String(data.get('fullName') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const details = String(data.get('details') ?? '').trim();
    const nextErrors: FormErrors = {};

    if (!topic) nextErrors.topic = 'Choose a topic.';
    if (!fullName) nextErrors.fullName = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!details) nextErrors.details = 'Write a short message.';

    setErrors(nextErrors);
    const firstError = errorOrder.find((key) => nextErrors[key]);
    if (firstError) {
      const field = event.currentTarget.elements.namedItem(firstError);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    form.onSubmit?.(event);
  };

  const describedBy = (key: ErrorKey) => (errors[key] ? errorIds[key] : undefined);

  return (
    <section className="bg-background relative flex w-full flex-col items-center justify-center overflow-hidden py-16">
      <div className="relative z-10 container px-4 md:px-6">
        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center text-center">
          {badge && (
            <Badge
              variant="secondary"
              className="bg-muted text-muted-foreground hover:bg-muted/80 mb-6 rounded-full border-none px-4 py-1.5 text-sm font-medium transition-colors"
            >
              {badge}
            </Badge>
          )}
          <h2 className="text-foreground mb-6 text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">
            {heading}
          </h2>
          {description && (
            <p className="text-muted-foreground mx-auto max-w-2xl text-lg leading-relaxed md:text-xl">
              {description}
            </p>
          )}
          {contactMethods.length > 0 && (
            <ul className="text-muted-foreground mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
              {contactMethods.map((method) => (
                <li key={method.id} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="inline-flex shrink-0">
                    {method.icon}
                  </span>
                  <span>{method.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mx-auto w-full max-w-md">
          <Card className="border-border/60 bg-background/50 overflow-hidden rounded-4xl shadow-lg backdrop-blur-sm">
            <CardContent className="p-6 sm:p-8 md:p-6">
              <form noValidate onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-0.5">
                  <Label htmlFor={ids.topic} className="text-sm font-medium">
                    Topic
                  </Label>
                  <select
                    id={ids.topic}
                    name="topic"
                    required
                    defaultValue=""
                    aria-invalid={Boolean(errors.topic)}
                    aria-describedby={describedBy('topic')}
                    onChange={() => clearError('topic')}
                    className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 h-11 w-full min-w-0 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="" disabled>
                      Choose a topic…
                    </option>
                    {form.topics.map((topic) => (
                      <option key={topic.value} value={topic.value}>
                        {topic.label}
                      </option>
                    ))}
                  </select>
                  <FieldError id={errorIds.topic} message={errors.topic} />
                </div>

                <div className="space-y-0.5">
                  <Label htmlFor={ids.fullName} className="text-sm font-medium">
                    Your full name
                  </Label>
                  <div className="relative">
                    <MdPerson className="text-muted-foreground/70 absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id={ids.fullName}
                      name="fullName"
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={describedBy('fullName')}
                      onInput={() => clearError('fullName')}
                      placeholder="Jane Doe…"
                      className="bg-background/50 focus-visible:ring-primary/20 focus-visible:border-primary/50 h-11 pl-10"
                    />
                  </div>
                  <FieldError id={errorIds.fullName} message={errors.fullName} />
                </div>

                <div className="space-y-0.5">
                  <Label htmlFor={ids.email} className="text-sm font-medium">
                    Email address
                  </Label>
                  <div className="relative">
                    <MdMailOutline className="text-muted-foreground/70 absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                    <Input
                      id={ids.email}
                      name="email"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={describedBy('email')}
                      onInput={() => clearError('email')}
                      placeholder="jane@example.com…"
                      className="bg-background/50 focus-visible:ring-primary/20 focus-visible:border-primary/50 h-11 pl-10"
                    />
                  </div>
                  <FieldError id={errorIds.email} message={errors.email} />
                </div>
                <div className="space-y-0.5">
                  <Label htmlFor={ids.details} className="text-sm font-medium">
                    Message details
                  </Label>
                  <Textarea
                    id={ids.details}
                    name="details"
                    autoComplete="off"
                    required
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={describedBy('details')}
                    onInput={() => clearError('details')}
                    placeholder="Tell us more about your inquiry…"
                    className="bg-background/50 focus-visible:ring-primary/20 focus-visible:border-primary/50 min-h-[140px] resize-y p-4"
                  />
                  <FieldError id={errorIds.details} message={errors.details} />
                </div>

                <Button
                  type="submit"
                  className="mt-2 h-12 w-full text-base font-medium"
                >
                  {form.submitButtonText || 'Send message'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
