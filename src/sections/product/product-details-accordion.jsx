import { useState } from "react";

// ----------------------------------------------------------------------

/**
 * One section open at a time, all closed at first so the buy buttons stay close.
 * items: [{ value, title, content }]
 */
export function ProductDetailsAccordion({ items }) {
  const [openValue, setOpenValue] = useState(null);

  return (
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map((item) => {
        const open = openValue === item.value;

        return (
          <div key={item.value}>
            <button
              type="button"
              id={`details-${item.value}-button`}
              aria-expanded={open}
              aria-controls={`details-${item.value}-panel`}
              onClick={() => setOpenValue(open ? null : item.value)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-gray-900 transition-colors hover:text-primary"
            >
              {item.title}
              <span
                aria-hidden
                className={`text-xl font-light leading-none transition-transform duration-200 ${open ? "rotate-45 text-primary" : ""}`}
              >
                +
              </span>
            </button>

            {open && (
              <div
                id={`details-${item.value}-panel`}
                role="region"
                aria-labelledby={`details-${item.value}-button`}
                className="min-w-0 overflow-x-auto pb-4"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
