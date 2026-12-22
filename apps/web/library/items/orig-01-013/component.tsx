"use client";

import { useCallback, useMemo, useState } from "react";
import "./dietary-rows.css";

export const dietaryOptions = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "noNuts", label: "No nuts" },
  { id: "noPork", label: "No pork" },
] as const;

export type DietaryOptionId = (typeof dietaryOptions)[number]["id"];

export type DietaryGuest = {
  diets: DietaryOptionId[];
  note: string;
};

export type PerGuestDietaryRowsProps = {
  partySize: number;
  guests: DietaryGuest[];
  onPartySizeChange: (size: number) => void;
  onToggleDiet: (guestIndex: number, diet: DietaryOptionId) => void;
  onNoteChange: (guestIndex: number, note: string) => void;
  maxGuests?: number;
  title?: string;
};

const blankGuest = (): DietaryGuest => ({ diets: [], note: "" });

const clampSize = (size: number, maxGuests: number) => Math.max(1, Math.min(maxGuests, Math.round(size)));

export function useDietaryGuests(initialPartySize = 2, maxGuests = 6) {
  const [partySize, setPartySize] = useState(() => clampSize(initialPartySize, maxGuests));
  const [allGuests, setAllGuests] = useState<DietaryGuest[]>(() => Array.from({ length: maxGuests }, blankGuest));

  const changePartySize = useCallback(
    (size: number) => {
      setPartySize(clampSize(size, maxGuests));
    },
    [maxGuests],
  );

  const toggleDiet = useCallback((guestIndex: number, diet: DietaryOptionId) => {
    setAllGuests((current) =>
      current.map((guest, index) => {
        if (index !== guestIndex) return guest;
        const active = guest.diets.includes(diet);
        return {
          ...guest,
          diets: active ? guest.diets.filter((entry) => entry !== diet) : [...guest.diets, diet],
        };
      }),
    );
  }, []);

  const setNote = useCallback((guestIndex: number, note: string) => {
    setAllGuests((current) => current.map((guest, index) => (index === guestIndex ? { ...guest, note } : guest)));
  }, []);

  const guests = useMemo(() => allGuests.slice(0, partySize), [allGuests, partySize]);

  return useMemo(
    () => ({ partySize, guests, changePartySize, toggleDiet, setNote }),
    [partySize, guests, changePartySize, toggleDiet, setNote],
  );
}

function summaryFor(guests: DietaryGuest[]) {
  const needs = guests.reduce((count, guest) => count + guest.diets.length, 0);
  const notes = guests.filter((guest) => guest.note.trim().length > 0).length;
  if (!needs && !notes) return "No dietary needs marked yet.";
  const needText = `${needs} need${needs === 1 ? "" : "s"}`;
  const noteText = `${notes} note${notes === 1 ? "" : "s"}`;
  if (!notes) return `${needText} marked.`;
  if (!needs) return `${noteText} added.`;
  return `${needText} and ${noteText} marked.`;
}

export default function PerGuestDietaryRows({
  partySize,
  guests,
  onPartySizeChange,
  onToggleDiet,
  onNoteChange,
  maxGuests = 6,
  title = "Dietary needs",
}: PerGuestDietaryRowsProps) {
  const rows = Array.from({ length: partySize }, (_, index) => guests[index] ?? blankGuest());
  const guestWord = partySize === 1 ? "guest" : "guests";

  return (
    <section className="pgd" aria-label="Per-guest dietary needs">
      <div className="pgd-card">
        <div className="pgd-top">
          <h2 className="pgd-title">{title}</h2>
          <div className="pgd-stepper" role="group" aria-label="Party size">
            <button type="button" aria-label="One fewer guest" disabled={partySize <= 1} onClick={() => onPartySizeChange(partySize - 1)}>
              −
            </button>
            <span aria-live="polite">
              <strong>{partySize}</strong> {guestWord}
            </span>
            <button type="button" aria-label="One more guest" disabled={partySize >= maxGuests} onClick={() => onPartySizeChange(partySize + 1)}>
              +
            </button>
          </div>
        </div>

        <div className="pgd-rows">
          {rows.map((guest, guestIndex) => (
            <article className="pgd-row" key={`guest-${guestIndex + 1}`}>
              <div className="pgd-row-head">
                <h3 className="pgd-guest">Guest {guestIndex + 1}</h3>
                <label className="pgd-note">
                  <span>Note</span>
                  <input
                    type="text"
                    name={`guest-${guestIndex + 1}-note`}
                    autoComplete="off"
                    value={guest.note}
                    placeholder="Allergy or preference…"
                    onChange={(event) => onNoteChange(guestIndex, event.target.value)}
                  />
                </label>
              </div>
              <div className="pgd-diets" role="group" aria-label={`Guest ${guestIndex + 1} dietary needs`}>
                {dietaryOptions.map((option) => {
                  const active = guest.diets.includes(option.id);
                  return (
                    <label className="pgd-chip" data-active={active} key={option.id}>
                      <input
                        type="checkbox"
                        name={`guest-${guestIndex + 1}-diet`}
                        value={option.id}
                        checked={active}
                        onChange={() => onToggleDiet(guestIndex, option.id)}
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        <div className="pgd-footer">
          <p className="pgd-summary" role="status">
            {summaryFor(rows)}
          </p>
          <p className="pgd-arrival">Tell staff on arrival too. No dish can be promised allergen-free.</p>
        </div>
      </div>
    </section>
  );
}
