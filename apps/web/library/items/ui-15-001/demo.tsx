"use client";

import { useState } from "react";
import { Autocomplete, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList, AutocompletePopup } from "./component";

const needs = ["Nut allergy", "Dairy-free", "Window seat"];

export default function Demo() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div className="@container autocomplete-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .autocomplete-demo [data-slot="autocomplete-popup"] { max-height: 25cqw !important; }
        .autocomplete-demo [data-slot="autocomplete-empty"]:not(:empty) { padding: 1.5cqw !important; font-size: 3.2cqw !important; }
      `}</style>
      <div ref={setContainer} className="absolute inset-x-0 bottom-16 top-0" style={{ transform: "translateZ(0)" }} />
      <div className="absolute inset-x-0 bottom-16 top-0 flex flex-col items-center px-[5cqw] pt-[2cqw]">
        <h2 className="display max-w-none text-center text-[5.3cqw] leading-none">Before you arrive</h2>
        <div className="mt-[2cqw] w-[86cqw]">
          <label className="mb-[1cqw] block text-[3.6cqw] font-semibold leading-[1.2]" htmlFor="table-need">Table request</label>
          {container ? (
            <Autocomplete defaultOpen items={needs}>
              <AutocompleteInput
                autoComplete="off"
                className="rounded-[1.8cqw] border-[0.4cqw] border-ink bg-white text-[3.8cqw]"
                id="table-need"
                name="tableNeed"
                placeholder="Nut allergy, window seat…"
                style={{ height: "10.5cqw", paddingLeft: "2.4cqw", paddingRight: "2.4cqw", fontSize: "3.7cqw", lineHeight: "1.2" }}
                type="search"
              />
              <AutocompletePopup className="text-[3.5cqw] motion-reduce:transition-none" portalProps={{ container }} sideOffset={2}>
                <AutocompleteEmpty>No matching request. Add it in the note field.</AutocompleteEmpty>
                <AutocompleteList className="p-[0.8cqw]">
                  {(need: string) => (
                    <AutocompleteItem className="min-h-[6.5cqw] rounded-[1.2cqw] px-[2cqw] py-[0.4cqw] !text-[3.4cqw]" key={need} value={need}>
                      {need}
                    </AutocompleteItem>
                  )}
                </AutocompleteList>
              </AutocompletePopup>
            </Autocomplete>
          ) : null}
        </div>
      </div>
    </div>
  );
}
