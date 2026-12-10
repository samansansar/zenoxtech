import { Iconify } from "@/components/iconify";

// ----------------------------------------------------------------------

// First keyword match on the group title picks the icon
const GROUP_ICONS = [
  [/processor|cpu|chip|performance/i, "solar:cpu-bolt-bold-duotone"],
  [/memory|storage|ram|ssd/i, "solar:ssd-square-bold-duotone"],
  [/display|screen|monitor|video|graphic/i, "solar:monitor-bold-duotone"],
  [/camera|lens|image/i, "solar:camera-bold-duotone"],
  [/battery|power/i, "solar:battery-charge-bold-duotone"],
  [/network|connect|wireless|wi-?fi|port/i, "solar:wi-fi-router-bold-duotone"],
  [/keyboard|input/i, "solar:keyboard-bold-duotone"],
  [/dimension|weight|physical|design/i, "solar:ruler-bold-duotone"],
  [/warranty|security/i, "solar:shield-check-bold-duotone"],
  [/general|overview|basic/i, "solar:info-circle-bold-duotone"],
];

const getGroupIcon = (title = "") =>
  GROUP_ICONS.find(([pattern]) => pattern.test(title))?.[1] ??
  "solar:checklist-minimalistic-bold-duotone";

/**
 * Specification tables for the `specifications` field of product-details:
 * [{ title, items: [{ label, value }] }]
 *
 * One column, so groups read top to bottom in the order the API sends them.
 */
export function ProductDetailsSpecifications({ specifications }) {
  return (
    <div className="flex max-w-4xl flex-col gap-5 py-5">
      {specifications.map((group, groupIndex) => (
        <div
          key={`${group.title}-${groupIndex}`}
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
        >
          <div className="flex items-center gap-3 border-b border-gray-200 bg-primary/[0.06] px-4 py-3 sm:px-5">
            <Iconify
              icon={getGroupIcon(group.title)}
              width={24}
              aria-hidden
              className="text-primary"
            />
            <h3 className="m-0 text-base font-bold text-gray-900">{group.title}</h3>
          </div>

          <table className="w-full table-fixed border-collapse text-sm">
            <caption className="sr-only">{group.title}</caption>
            <tbody className="divide-y divide-gray-200">
              {group.items.map((item, itemIndex) => (
                <tr key={`${item.label}-${itemIndex}`} className="even:bg-gray-50">
                  <th
                    scope="row"
                    className="w-2/5 break-words px-4 py-3 text-left align-top font-medium text-gray-600 sm:w-1/3 sm:px-5"
                  >
                    {item.label}
                  </th>
                  <td className="break-words px-4 py-3 align-top text-gray-900 sm:px-5">
                    {item.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
