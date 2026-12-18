// import { useCallback } from "react";

// import {
//   Box,
//   Radio,
//   Stack,
//   Badge,
//   Drawer,
//   Rating,
//   Button,
//   Slider,
//   Divider,
//   Tooltip,
//   Checkbox,
//   IconButton,
//   Typography,
//   FormControlLabel,
// } from "@mui/material";
// import { inputBaseClasses } from "@mui/material/InputBase";

// import { useAppDispatch } from "@/redux/hooks";
// import { setCategory, setBrand } from "@/redux/actions";

// import { Iconify } from "@/components/iconify";
// import { Scrollbar } from "@/components/scrollbar";
// import { NumberInput } from "@/components/number-input";

// // ----------------------------------------------------------------------

// const MAX_AMOUNT = 200;

// const marksLabel = Array.from({ length: 21 }, (_, index) => {
//   const value = index * 10;
//   const firstValue = index === 0 ? `$${value}` : `${value}`;

//   return {
//     value,
//     label: index % 4 ? "" : firstValue,
//   };
// });

// export function ProductFiltersDrawer({
//   open,
//   onOpen,
//   onClose,
//   canReset,
//   filters,
//   priceLimit,
//   options,
// }) {
//   const dispatch = useAppDispatch();
//   const {
//     state: currentFilters,
//     setState: updateFilters,
//     resetState: resetFilters,
//   } = filters;

//   const handleFilterCategory = useCallback(
//     (newValue) => {
//       updateFilters({ category: newValue });
//       dispatch(setCategory(newValue));
//     },
//     [updateFilters, dispatch]
//   );

//   const handleFilterBrand = useCallback(
//     (newValue) => {
//       const checked = currentFilters.brand.includes(newValue)
//         ? currentFilters.brand.filter((value) => value !== newValue)
//         : [...currentFilters.brand, newValue];

//       updateFilters({ brand: checked });
//       dispatch(setBrand(checked));
//     },
//     [updateFilters, currentFilters.brand, dispatch]
//   );

//   const handleFilterPriceRange = useCallback(
//     (event, newValue) => {
//       updateFilters({ priceRange: newValue });
//     },
//     [updateFilters]
//   );

//   const renderHead = () => (
//     <>
//       <Box
//         sx={{
//           py: 2,
//           pr: 1,
//           pl: 2.5,
//           display: "flex",
//           alignItems: "center",
//         }}
//       >
//         <Typography variant="h6" sx={{ flexGrow: 1 }}>
//           Filters
//         </Typography>

//         <Tooltip title="Reset">
//           <IconButton onClick={() => resetFilters()}>
//             <Badge color="error" variant="dot" invisible={!canReset}>
//               <Iconify icon="solar:restart-bold" />
//             </Badge>
//           </IconButton>
//         </Tooltip>

//         <IconButton onClick={onClose}>
//           <Iconify icon="mingcute:close-line" />
//         </IconButton>
//       </Box>

//       <Divider sx={{ borderStyle: "dashed" }} />
//     </>
//   );

//   const renderBrand = () => (
//     <Box sx={{ display: "flex", flexDirection: "column" }}>
//       <Typography variant="subtitle2" sx={{ mb: 1 }}>
//         Brand
//       </Typography>

//       {options.brands?.map((brand) => (
//         <FormControlLabel
//           key={brand.brand_id}
//           label={brand.brand_name}
//           control={
//             <Checkbox
//               checked={currentFilters.brand.includes(brand.brand_id)}
//               onClick={() => handleFilterBrand(brand.brand_id)}
//               inputProps={{ id: `${brand.brand_id}-radio` }}
//             />
//           }
//         />
//       ))}
//     </Box>
//   );

//   const renderCategories = (categories) => {
//     return categories.map((category) => (
//       <Box key={category.category_id}>
//         <FormControlLabel
//           label={category.name}
//           control={
//             <Radio
//               checked={category.category_id === currentFilters.category}
//               onClick={() => handleFilterCategory(category.category_id)}
//               inputProps={{ id: `${category.category_id}-radio` }}
//             />
//           }
//         />

//         {category.has_sub_cat && (
//           <Box sx={{ pl: 3 }}>{renderCategories(category.subCategories)}</Box>
//         )}
//       </Box>
//     ));
//   };

//   const renderCategory = () => (
//     <Box sx={{ display: "flex", flexDirection: "column" }}>
//       <Typography variant="subtitle2" sx={{ mb: 1 }}>
//         Category
//       </Typography>

//       {renderCategories(options.categories)}
//     </Box>
//   );

//   const renderPrice = () => (
//     <Box sx={{ display: "flex", flexDirection: "column" }}>
//       <Typography variant="subtitle2">Price</Typography>

//       <Box sx={{ my: 2, gap: 5, display: "flex" }}>
//         <InputRange
//           type="min"
//           value={currentFilters.priceRange}
//           onChange={updateFilters}
//           //
//           maxPrice={priceLimit.max}
//         />

//         <InputRange
//           type="max"
//           value={currentFilters.priceRange}
//           onChange={updateFilters}
//           //
//           maxPrice={priceLimit.max}
//         />
//       </Box>

//       <Slider
//         value={currentFilters.priceRange}
//         onChange={handleFilterPriceRange}
//         step={200}
//         min={priceLimit.min}
//         max={priceLimit.max}
//         marks={marksLabel}
//         getAriaValueText={(value) => `Rs. ${value}`}
//         valueLabelFormat={(value) => `Rs. ${value}`}
//         sx={{ alignSelf: "center", width: `calc(100% - 24px)` }}
//       />
//     </Box>
//   );

//   return (
//     <>
//       <Button
//         disableRipple
//         color="inherit"
//         endIcon={
//           <Badge color="error" variant="dot" invisible={!canReset}>
//             <Iconify icon="ic:round-filter-list" />
//           </Badge>
//         }
//         onClick={onOpen}
//       >
//         Filters
//       </Button>

//       <Drawer
//         anchor="right"
//         open={open}
//         onClose={onClose}
//         slotProps={{ backdrop: { invisible: true } }}
//         PaperProps={{ sx: { width: 320 } }}
//       >
//         {renderHead()}

//         <Scrollbar sx={{ px: 2.5, py: 3 }}>
//           <Stack spacing={3}>
//             {renderBrand()}

//             {renderCategory()}

//             {renderPrice()}
//           </Stack>
//         </Scrollbar>
//       </Drawer>
//     </>
//   );
// }

// // ----------------------------------------------------------------------

// function InputRange({ type, value, onChange: onFilters, maxPrice }) {
//   const minValue = value[0];
//   const maxValue = value[1];

//   const handleBlur = useCallback(() => {
//     const newMin = Math.max(0, Math.min(minValue, maxPrice));
//     const newMax = Math.max(0, Math.min(maxValue, maxPrice));

//     if (newMin !== minValue || newMax !== maxValue) {
//       onFilters({ priceRange: [newMin, newMax] });
//     }
//   }, [minValue, maxValue, onFilters]);

//   return (
//     <Box sx={{ width: 1, display: "flex", alignItems: "center" }}>
//       <Typography
//         variant="caption"
//         sx={{
//           flexGrow: 1,
//           color: "text.disabled",
//           textTransform: "capitalize",
//           fontWeight: "fontWeightSemiBold",
//         }}
//       >
//         {`${type} (Rs.)`}
//       </Typography>

//       <NumberInput
//         hideButtons
//         max={maxPrice}
//         value={type === "min" ? minValue : maxValue}
//         onChange={(event, newValue) =>
//           onFilters({
//             priceRange:
//               type === "min" ? [newValue, maxValue] : [minValue, newValue],
//           })
//         }
//         onBlur={handleBlur}
//         sx={{ maxWidth: 64 }}
//         slotProps={{
//           input: {
//             sx: {
//               [`& .${inputBaseClasses.input}`]: {
//                 pr: 1,
//                 textAlign: "right",
//               },
//             },
//           },
//         }}
//       />
//     </Box>
//   );
// }
import { useAppSelector } from "@/redux/hooks";
import { Iconify } from "@/components/iconify";

import { ProductFiltersPanel } from "./product-filters-panel";

// ----------------------------------------------------------------------

/** Filter button and slide-in panel for screens without room for the sidebar. */
export function ProductFiltersDrawer({ open, onOpen, onClose, ...panelProps }) {
  const { vendor } = useAppSelector((state) => state.vendor);
  const accent = vendor?.primary_color || "#e53935";

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-800 lg:hidden"
      >
        <span className="relative">
          {panelProps.canReset && <span className="absolute -right-1 -top-1 size-2 rounded-full" style={{ backgroundColor: accent }} />}
          <Iconify icon="ic:round-filter-list" width={20} />
        </span>
        Filters
      </button>

      <div className={`fixed inset-0 z-[1300] transition lg:hidden ${open ? "visible" : "invisible"}`}>
        <div
          onClick={onClose}
          className={`absolute inset-0 bg-black/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        />

        <div
          className={`absolute right-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex-1 overflow-y-auto p-4">
            <ProductFiltersPanel {...panelProps} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="m-3 h-11 shrink-0 cursor-pointer rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: accent }}
          >
            Show results
          </button>
        </div>
      </div>
    </>
  );
}
