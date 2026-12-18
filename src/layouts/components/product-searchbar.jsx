// import { useState, useCallback } from "react";
// import parse from "autosuggest-highlight/parse";
// import match from "autosuggest-highlight/match";
// import { useDebounce } from "minimal-shared/hooks";

// import {
//   useTheme,
//   textFieldClasses,
//   Avatar,
//   TextField,
//   Typography,
//   InputAdornment,
//   Link,
//   linkClasses,
//   Autocomplete,
//   autocompleteClasses,
//   Box,
// } from "@mui/material";

// import { CONFIG } from "@/global-config";

// import { paths } from "@/routes/paths";
// import { useRouter } from "@/routes/hooks";
// import { RouterLink } from "@/routes/components";

// import { varAlpha } from "minimal-shared/utils";

// import { Iconify } from "@/components/iconify";
// import { SearchNotFound } from "@/components/search-not-found";

// import { useGetProducts } from "@/api";

// export function ProductSearchbar({ sx }) {
//   const theme = useTheme();

//   const router = useRouter();

//   const [searchQuery, setSearchQuery] = useState("");

//   const [selectedItem, setSelectedItem] = useState(null);

//   const debouncedQuery = useDebounce(searchQuery);

//   // Build query params for API filtering - only fetch when there's a search query
//   const searchParams = debouncedQuery ? `name=${encodeURIComponent(debouncedQuery)}` : "";

//   const { products, isLoading } = useGetProducts(searchParams);

//   const handleSearchQuery = (event, newValue) => {
//     setSearchQuery(newValue);
//   };

//   const handleChange = useCallback(
//     (item) => {
//       setSelectedItem(item);

//       if (item) {
//         // Check if user selected "View all results" option
//         if (item.isViewAllOption) {
//           router.push(`${paths.product.root}?name=${encodeURIComponent(item.searchQuery)}`);
//         } else {
//           router.push(paths.product.details(item.slug));
//         }
//       }
//     },
//     [router]
//   );

//   const handleKeyDown = (event) => {
//     if (event.key === "Enter" && searchQuery.trim()) {
//       router.push(`${paths.product.root}?name=${encodeURIComponent(searchQuery.trim())}`);
//     }
//   };

//   // Custom filter that adds "View all results" option - no frontend filtering needed since API filters
//   const filterOptions = (options, state) => {
//     // Only show options when user has typed something
//     if (!state.inputValue.trim()) {
//       return [];
//     }

//     // Return all options from API (already filtered) and add "View all results" at the top
//     return [
//       {
//         isViewAllOption: true,
//         searchQuery: state.inputValue.trim(),
//         name: `${state.inputValue.trim()}`,
//         product_id: "view-all",
//       },
//       ...options,
//     ];
//   };

//   const paperStyles = {
//     width: { xs: 1, sm: 320, md: 500 },
//     borderRadius: 2,
//     boxShadow: theme.shadows[20],
//     border: `1px solid ${varAlpha(theme.vars.palette.grey["500Channel"], 0.12)}`,
//     [` .${autocompleteClasses.listbox}`]: {
//       [` .${autocompleteClasses.option}`]: {
//         p: 0,
//         borderRadius: 1,
//         mx: 1,
//         my: 0.5,
//         transition: "all 0.2s ease",
//         "&:hover": {
//           backgroundColor: varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
//         },
//         [` .${linkClasses.root}`]: {
//           p: 1.5,
//           gap: 2,
//           width: 1,
//           display: "flex",
//           alignItems: "center",
//         },
//       },
//     },
//   };

//   return (
//     <Autocomplete
//       autoHighlight
//       popupIcon={null}
//       loading={isLoading}
//       options={products}
//       value={selectedItem}
//       filterOptions={filterOptions}
//       onChange={(event, newValue) => handleChange(newValue)}
//       onInputChange={handleSearchQuery}
//       onKeyDown={handleKeyDown}
//       getOptionLabel={(option) => option.name || ""}
//       noOptionsText={<SearchNotFound query={debouncedQuery} />}
//       isOptionEqualToValue={(option, value) => option.product_id === value.product_id}
//       slotProps={{ paper: { sx: paperStyles } }}
//       sx={[
//         {
//           [`& .${textFieldClasses.input}`]: {
//             typography: "body1",
//             py: 1.5,
//           },
//           width: { xs: 1, sm: 320, md: 500 },
//           borderRadius: 3,
//           bgcolor: varAlpha(theme.vars.palette.grey["500Channel"], 0.06),
//           border: `2px solid transparent`,
//           transition: theme.transitions.create(["background-color", "border-color", "box-shadow"], {
//             easing: theme.transitions.easing.easeInOut,
//             duration: theme.transitions.duration.shorter,
//           }),
//           "&:hover": {
//             bgcolor: varAlpha(theme.vars.palette.grey["500Channel"], 0.1),
//           },
//         },
//         ...(Array.isArray(sx) ? sx : [sx]),
//       ]}
//       renderInput={(params) => (
//         <TextField
//           {...params}
//           placeholder="Search for products..."
//           slotProps={{
//             input: {
//               ...params.InputProps,
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <Box
//                     sx={{
//                       ml: 1,
//                       p: 0.75,
//                       borderRadius: 1.5,
//                       display: "flex",
//                       alignItems: "center",
//                       justifyContent: "center",
//                       bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.1),
//                       color: "primary.main",
//                     }}
//                   >
//                     <Iconify icon="eva:search-fill" width={20} />
//                   </Box>
//                 </InputAdornment>
//               ),
//               endAdornment: (
//                 <>
//                   {isLoading ? (
//                     <Iconify
//                       icon="svg-spinners:8-dots-rotate"
//                       sx={{ mr: -3, color: "primary.main" }}
//                     />
//                   ) : null}
//                   {params.InputProps.endAdornment}
//                 </>
//               ),
//             },
//           }}
//         />
//       )}
//       renderOption={(props, product, { inputValue }) => {
//         // Handle "View all results" option
//         if (product.isViewAllOption) {
//           return (
//             <li {...props} key="view-all">
//               <Link
//                 component={RouterLink}
//                 href={`${paths.product.root}?name=${encodeURIComponent(product.searchQuery)}`}
//                 color="inherit"
//                 underline="none"
//               >
//                 <Box
//                   sx={{
//                     p: 0.75,
//                     borderRadius: 1.5,
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                     bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.1),
//                     color: "primary.main",
//                   }}
//                 >
//                   <Iconify icon="eva:search-fill" width={24} />
//                 </Box>
//                 <Typography
//                   sx={{
//                     typography: "body2",
//                     fontWeight: "fontWeightSemiBold",
//                     color: "primary.main",
//                   }}
//                 >
//                   {product.name}
//                 </Typography>
//               </Link>
//             </li>
//           );
//         }

//         const matches = match(product.name, inputValue);
//         const parts = parse(product.name, matches);

//         return (
//           <li {...props} key={product.product_id}>
//             <Link
//               component={RouterLink}
//               href={paths.product.details(product.slug)}
//               color="inherit"
//               underline="none"
//             >
//               <Avatar
//                 key={product.product_id}
//                 alt={product.name}
//                 src={`${product.featured_image}`}
//                 variant="rounded"
//                 sx={{
//                   width: 48,
//                   height: 48,
//                   flexShrink: 0,
//                   borderRadius: 1,
//                 }}
//               />

//               <div key={inputValue}>
//                 {parts.map((part, index) => (
//                   <Typography
//                     key={index}
//                     component="span"
//                     color={part.highlight ? "primary" : "textPrimary"}
//                     sx={{
//                       typography: "body2",
//                       fontWeight: part.highlight
//                         ? "fontWeightSemiBold"
//                         : "fontWeightMedium",
//                     }}
//                   >
//                     {part.text}
//                   </Typography>
//                 ))}
//               </div>
//             </Link>
//           </li>
//         );
//       }}
//     />
//   );
// }
import { useRef, useEffect } from "react";

import { Iconify } from "@/components/iconify";

import { useProductSearch, ProductSearchResults } from "./product-search-results";

// ----------------------------------------------------------------------

export function ProductSearchbar({ className = "" }) {
  const search = useProductSearch();
  const { open, setOpen, close, query, term, onType, onKeyDown, isSearching } = search;

  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [setOpen]);

  return (
    <div ref={containerRef} className={`relative hidden md:block w-full ${className}`}>
      <div className="flex items-center rounded-full border border-transparent bg-gray-500/[0.08] transition-colors focus-within:border-gray-900 focus-within:bg-white">
        <Iconify icon="eva:search-fill" className="ml-4 h-5 w-5 shrink-0 text-gray-500" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          aria-label="Search for products"
          placeholder="Search for products..."
          onChange={(e) => onType(e.target.value)}
          onFocus={() => term && setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-11 min-w-0 flex-1 border-none bg-transparent px-3 text-sm text-gray-900 outline-none ring-0 placeholder:text-gray-500"
        />

        <span className="mr-2 flex size-8 shrink-0 items-center justify-center">
          {isSearching ? (
            <Iconify icon="svg-spinners:8-dots-rotate" className="h-5 w-5 text-gray-500" />
          ) : (
            query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onType("");
                  close();
                  inputRef.current?.focus();
                }}
                className="flex size-7 cursor-pointer items-center justify-center rounded-full text-lg leading-none text-gray-500 hover:bg-gray-100"
              >
                &times;
              </button>
            )
          )}
        </span>
      </div>

      {open && term && (
        <div className="absolute left-0 right-0 top-full z-[1300] mt-2 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)]">
          <ProductSearchResults search={search} />
        </div>
      )}
    </div>
  );
}
