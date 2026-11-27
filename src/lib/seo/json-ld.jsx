// Server component. Renders one or more schema.org objects as JSON-LD.
// "<" is escaped so CMS-supplied text can never close the script tag.

const LS = new RegExp(String.fromCharCode(0x2028), "g");
const PS = new RegExp(String.fromCharCode(0x2029), "g");

function serialize(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(LS, "\\u2028")
    .replace(PS, "\\u2029");
}

export function JsonLd({ data }) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean);
  if (!items.length) return null;

  return (
    <>
      {items.map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(item) }} />
      ))}
    </>
  );
}
