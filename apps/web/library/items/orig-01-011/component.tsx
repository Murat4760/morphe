"use client";

import { forwardRef, useId, useRef, useState, type FormEvent, type RefObject } from "react";
import "./error-summary.css";

export type ErrorSummaryFormProps = {
  className?: string;
};

type ErrorKey = "name" | "phone";
type Errors = Partial<Record<ErrorKey, string>>;

const messages: Record<ErrorKey, string> = {
  name: "Enter your name",
  phone: "Enter a phone number",
};

const ErrorSummaryForm = forwardRef<HTMLFormElement, ErrorSummaryFormProps>(function ErrorSummaryForm(
  { className = "" },
  formRef,
) {
  const baseId = useId().replace(/:/g, "");
  const summaryRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [valid, setValid] = useState(false);

  const errorKeys = (Object.keys(errors) as ErrorKey[]).filter((key) => errors[key]);
  const fieldRefs: Record<ErrorKey, RefObject<HTMLInputElement | null>> = {
    name: nameRef,
    phone: phoneRef,
  };

  const focusField = (key: ErrorKey) => {
    fieldRefs[key].current?.focus();
  };

  const validate = () => {
    const next: Errors = {};
    if (!name.trim()) next.name = messages.name;
    const digits = phone.replace(/\D/g, "");
    if (!phone.trim() || digits.length < 7) next.phone = messages.phone;
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setValid(Object.keys(next).length === 0);
    if (Object.keys(next).length) {
      window.requestAnimationFrame(() => summaryRef.current?.focus());
    }
  };

  const errorSummary = errorKeys.length ? (
    <div
      aria-labelledby={`${baseId}-summary-title`}
      className="esf-summary"
      ref={summaryRef}
      tabIndex={-1}
    >
      <h2 className="esf-summary-title" id={`${baseId}-summary-title`}>
        There is a problem
      </h2>
      <ul className="esf-error-list">
        {errorKeys.map((key) => (
          <li key={key}>
            <a
              href={`#${baseId}-${key}`}
              onClick={(event) => {
                event.preventDefault();
                focusField(key);
              }}
            >
              {errors[key]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : valid ? (
    <div className="esf-ready" role="status">
      <p className="esf-kicker">Details checked</p>
      <p className="esf-booking">Friday 19:30 · two guests</p>
      <p className="esf-note">We will use these details only for this booking.</p>
    </div>
  ) : (
    <div className="esf-ready">
      <p className="esf-kicker">Table booking</p>
      <p className="esf-booking">Friday 19:30 · two guests</p>
      <p className="esf-note">Add contact details to hold the table.</p>
    </div>
  );

  return (
    <section className={`esf-root ${className}`} aria-label="Booking error summary">
      <div className="esf-card">
        <div className="esf-top">{errorSummary}</div>
        <form className="esf-form" noValidate onSubmit={handleSubmit} ref={formRef}>
          <div className="esf-field">
            <label className="esf-control" htmlFor={`${baseId}-name`}>
              <span className="esf-label">Name</span>
              <input
                aria-describedby={errors.name ? `${baseId}-name-error` : undefined}
                aria-invalid={errors.name ? "true" : undefined}
                autoComplete="name"
                className="esf-input"
                id={`${baseId}-name`}
                name="name"
                onChange={(event) => setName(event.target.value)}
                ref={nameRef}
                spellCheck={false}
                type="text"
                value={name}
              />
            </label>
            {errors.name ? (
              <p className="esf-field-error" id={`${baseId}-name-error`}>
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="esf-field esf-field-phone">
            <label className="esf-control" htmlFor={`${baseId}-phone`}>
              <span className="esf-label">Phone</span>
              <input
                aria-describedby={errors.phone ? `${baseId}-phone-error` : undefined}
                aria-invalid={errors.phone ? "true" : undefined}
                autoComplete="tel"
                className="esf-input"
                id={`${baseId}-phone`}
                inputMode="tel"
                name="phone"
                onChange={(event) => setPhone(event.target.value)}
                ref={phoneRef}
                spellCheck={false}
                type="tel"
                value={phone}
              />
            </label>
            {errors.phone ? (
              <p className="esf-field-error" id={`${baseId}-phone-error`}>
                {errors.phone}
              </p>
            ) : null}
          </div>
          <button className="esf-submit" type="submit">
            Book table
          </button>
        </form>
      </div>
    </section>
  );
});

export default ErrorSummaryForm;
