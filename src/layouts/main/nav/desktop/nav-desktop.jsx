import { useRef, useState, useEffect, useLayoutEffect } from "react";

import { useAppDispatch } from "@/redux/hooks";
import { setCategory, setBrand } from "@/redux/actions";

import { paths } from "@/routes/paths";
import { RouterLink } from "@/routes/components";
import { usePathname, useRouter } from "@/routes/hooks";

import { Nav, NavUl } from "../components";
import { NavList, NavCategoryList } from "./nav-desktop-list";

import { CategoryPopover } from "../../../components/category-popover";

// ----------------------------------------------------------------------

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function NavDesktop({
  categories,
  mainNavData,
  secondaryNavData,
  className,
  ...other
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  const boxRef = useRef(null);
  const measureRef = useRef(null);
  const [visible, setVisible] = useState(null);
  const [open, setOpen] = useState(false);

  const items = [
    ...mainNavData.map((list) => ({ key: list.title, title: list.title, path: list.path, list })),
    ...(categories ?? [])
      .filter((category) => category?.show_in_navbar === true && category.show_in_home)
      .map((category) => ({ key: category.category_id, title: category.name, category })),
    ...secondaryNavData.map((list) => ({ key: list.title, title: list.title, path: list.path, list })),
  ];

  const signature = items.map((item) => item.title).join("|");

  // Count how many items fit on one line; the rest go under "More"
  useIsoLayoutEffect(() => {
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure) return undefined;

    const update = () => {
      const widths = [...measure.children].map((child) => child.getBoundingClientRect().width);
      const more = widths.pop();
      const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
      const room = box.clientWidth - 24; // space for the active dot and focus ring
      if (room <= 0) return;

      const total = widths.reduce((sum, w) => sum + w + gap, -gap);
      if (total <= room) {
        setVisible(widths.length);
        return;
      }

      let used = more;
      let count = 0;
      while (count < widths.length && used + widths[count] + gap <= room) {
        used += widths[count] + gap;
        count += 1;
      }
      setVisible(count);
    };

    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(measure);
    update();
    return () => observer.disconnect();
  }, [signature]);

  useEffect(() => setOpen(false), [pathname]);

  const shown = visible === null ? items : items.slice(0, visible);
  const hidden = visible === null ? [] : items.slice(visible);

  const selectCategory = (categoryId) => {
    setOpen(false);
    dispatch(setCategory(categoryId));
    dispatch(setBrand([]));
    router.push(paths.product.root);
  };

  const menuItemClass = "flex min-h-11 w-full items-center px-4 text-left text-sm font-medium text-black hover:bg-gray-100";

  return (
    <Nav
      className={[
        // !important overrides any default flex-col the Nav component may apply
        "lg:!flex lg:!flex-row items-center gap-3 hidden w-full min-w-0",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...other}
    >
      <div className="shrink-0">
        <CategoryPopover categories={categories} />
      </div>

      <div ref={boxRef} className={`relative min-w-0 flex-1 ${visible === null ? "overflow-hidden" : ""}`}>
        {/* invisible copy used only to measure label widths */}
        <div aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
          <div ref={measureRef} className="flex w-max gap-6 2xl:gap-10 whitespace-nowrap text-sm font-semibold">
            {items.map((item) => (
              <span key={item.key} className={item.category?.has_sub_cat || item.list?.children ? "pr-5" : ""}>
                {item.title}
              </span>
            ))}
            <span className="pr-5">More</span>
          </div>
        </div>

        <NavUl className="!flex !flex-row min-h-11 flex-nowrap items-center justify-center gap-6 2xl:gap-10 whitespace-nowrap">
          {shown.map((item) =>
            item.category ? (
              <NavCategoryList key={item.key} category={item.category} />
            ) : (
              <NavList key={item.key} data={item.list} />
            )
          )}

          {!!hidden.length && (
            <li className="relative" onMouseLeave={() => setOpen(false)}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="flex min-h-11 cursor-pointer items-center gap-1 text-sm font-medium text-black"
              >
                More
                <span aria-hidden="true" className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
              </button>

              {open && (
                <ul className="absolute right-0 top-full z-[1300] max-h-[60vh] w-64 overflow-y-auto rounded-xl border border-black/[0.06] bg-white py-1 shadow-[0_8px_24px_0_rgba(145,158,171,0.24)]">
                  {hidden.map((item) => (
                    <li key={item.key}>
                      {item.category ? (
                        <button type="button" className={menuItemClass} onClick={() => selectCategory(item.category.category_id)}>
                          {item.title}
                        </button>
                      ) : (
                        <RouterLink href={item.path} className={menuItemClass}>
                          {item.title}
                        </RouterLink>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )}
        </NavUl>
      </div>
    </Nav>
  );
}
