// import { usePopover } from "minimal-shared/hooks";

// import Box from "@mui/material/Box";
// import Button from "@mui/material/Button";
// import MenuList from "@mui/material/MenuList";
// import MenuItem from "@mui/material/MenuItem";

// import { Iconify } from "@/components/iconify";
// import { CustomPopover } from "@/components/custom-popover";

// // ----------------------------------------------------------------------

// export function ProductSort({ sort, onSort, sortOptions }) {
//   const menuActions = usePopover();

//   const sortLabel = sortOptions.find((option) => option.value === sort)?.label;

//   const renderMenuActions = () => (
//     <CustomPopover
//       open={menuActions.open}
//       anchorEl={menuActions.anchorEl}
//       onClose={menuActions.onClose}
//     >
//       <MenuList>
//         {sortOptions.map((option) => (
//           <MenuItem
//             key={option.value}
//             selected={option.value === sort}
//             onClick={() => {
//               menuActions.onClose();
//               onSort(option.value);
//             }}
//           >
//             {option.label}
//           </MenuItem>
//         ))}
//       </MenuList>
//     </CustomPopover>
//   );

//   return (
//     <>
//       <Button
//         disableRipple
//         color="inherit"
//         onClick={menuActions.onOpen}
//         endIcon={
//           <Iconify
//             icon={
//               menuActions.open
//                 ? "eva:arrow-ios-upward-fill"
//                 : "eva:arrow-ios-downward-fill"
//             }
//           />
//         }
//         sx={{ fontWeight: "fontWeightSemiBold" }}
//       >
//         Sort by:
//         <Box component="span" sx={{ ml: 0.5, fontWeight: "fontWeightBold" }}>
//           {sortLabel}
//         </Box>
//       </Button>

//       {renderMenuActions()}
//     </>
//   );
// }
// ----------------------------------------------------------------------

export function ProductSort({ sort, onSort, sortOptions }) {
  return (
    <label className="flex shrink-0 items-center gap-2 text-sm text-gray-700">
      <span className="hidden sm:inline">Sort by</span>
      <select
        value={sort}
        aria-label="Sort products"
        onChange={(event) => onSort(event.target.value)}
        className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none focus:border-gray-900"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
