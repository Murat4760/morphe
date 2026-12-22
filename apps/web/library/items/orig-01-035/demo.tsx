"use client";

import MessagePresets, { type MessagePreset } from "./component";

const presets: MessagePreset[] = [
  {
    id: "table-two",
    label: "Table for two tonight?",
    message: "Hello, do you have a table for two tonight?",
  },
  {
    id: "group-six",
    label: "Can we book for six?",
    message: "Hello, can we book a table for six this weekend?",
  },
  {
    id: "vegan",
    label: "Do you have vegan dishes?",
    message: "Hello, do you have vegan dishes on the menu today?",
  },
];

export default function Demo() {
  return (
    <MessagePresets
      presets={presets}
      phoneDisplay="020 7946 0018"
      phoneDigits="442079460018"
      preventNavigation
      autoDemo
    />
  );
}
