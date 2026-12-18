import { Markdown } from "@/components/markdown";

// ----------------------------------------------------------------------

export function ProductDetailsDescription({ description, sx }) {
  return (
    <Markdown
      // pasted text often carries non-breaking spaces, which stop lines from wrapping
      children={description?.replace(/&nbsp;|\u00a0/g, " ")}
      sx={[
        () => ({
          p: 4,
          "& p, li, ol, table": { typography: "body2" },
          "& table": {
            mt: 2,
            maxWidth: 640,
            "& td": { px: 2 },
            "& td:first-of-type": { color: "text.secondary" },
            "tbody tr:nth-of-type(odd)": { bgcolor: "transparent" },
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
