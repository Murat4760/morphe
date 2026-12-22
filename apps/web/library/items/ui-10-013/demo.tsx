"use client";

import {
  SpeechBubbleBody,
  SpeechBubbleCursor,
  SpeechBubbleRoot,
  SpeechBubbleTail,
  SpeechBubbleText,
} from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-[55cqw] items-center justify-center px-[5cqw]">
        <div className="flex flex-col items-center">
          <SpeechBubbleRoot className="mr-0!">
            <SpeechBubbleBody className="max-w-[78cqw] px-[5cqw]! py-[3.5cqw]!">
              <SpeechBubbleTail className="right-[-2.5cqw]! bottom-0! h-[7cqw]! w-auto!" />
              <SpeechBubbleText className="text-[5.7cqw]! leading-[1.02]! tracking-[-0.045em]!">
                “The fish stew was worth the wait.”
              </SpeechBubbleText>
              <SpeechBubbleCursor className="ml-[1.2cqw]! block! h-[5cqw]! w-[1.4cqw]!" />
            </SpeechBubbleBody>
          </SpeechBubbleRoot>
          <p className="mt-[3cqw] text-[3.8cqw] font-semibold leading-none text-steel">Aylin, dinner guest</p>
        </div>
      </div>
    </div>
  );
}
