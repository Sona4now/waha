"use client";

import { useState } from "react";

/** Questions as chat bubbles: tap one and the reply slides in under it. */
export default function AskThread({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="space-y-3">
      {items.map((item, i) => {
        const on = open === i;
        return (
          <li key={item.question}>
            <h3>
              <button
                type="button"
                id={`q-${i}`}
                aria-expanded={on}
                aria-controls={`a-${i}`}
                onClick={() => setOpen(on ? null : i)}
                className={`press max-w-[92%] rounded-3xl rounded-ss-md px-6 py-4 text-start text-lg font-bold leading-snug md:text-xl ${
                  on ? "bg-navy text-white dark:bg-olive dark:text-navy" : "bg-raised hover:bg-line"
                }`}
              >
                {item.question}
              </button>
            </h3>
            <div
              id={`a-${i}`}
              role="region"
              aria-labelledby={`q-${i}`}
              inert={!on}
              className={`grid transition-[grid-template-rows] duration-300 ease-out-strong motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <p
                  className={`ms-auto mb-4 mt-3 w-fit max-w-[92%] origin-top-left rounded-3xl rounded-se-md bg-olive px-6 py-4 text-lg leading-relaxed text-navy transition-[opacity,transform] ease-out-strong ltr:origin-top-right md:max-w-[85%] ${
                    on ? "opacity-100 delay-75 duration-300" : "scale-95 opacity-0 duration-150 motion-reduce:scale-100"
                  }`}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
