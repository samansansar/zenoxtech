"use client";

import { useRef, useEffect } from "react";
import { Provider } from "react-redux";
import { usePathname } from "next/navigation";
import { PersistGate } from "redux-persist/integration/react";

import { makeStore } from "./store";

// Routes whose UI depends on the persisted session (auth redirects, cart/order data).
// These keep the original behaviour: render nothing until the store has rehydrated.
const GATED_PREFIXES = ["/auth", "/profile", "/order", "/wishlist", "/checkout", "/cart", "/oauth-success"];

function isGatedPath(pathname = "") {
  return (
    GATED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
    pathname.endsWith("/quick-order")
  );
}

export function StoreProvider({ children, initialVendor }) {
  const storeRef = useRef(null);
  const persistorRef = useRef(null);
  const deferredRef = useRef(false);
  const pathname = usePathname() || "";

  if (!storeRef.current) {
    // Public routes: hold rehydration until after hydration so the first client render matches the server HTML.
    const { store, persistor } = makeStore({ deferPersist: !isGatedPath(pathname), initialVendor });
    deferredRef.current = !isGatedPath(pathname);

    storeRef.current = store;

    persistorRef.current = persistor;
  }

  useEffect(() => {
    if (deferredRef.current) {
      deferredRef.current = false;
      persistorRef.current?.persist();
    }
  }, []);

  // SEO: with `loading={null}` the server (where there is no persistor) emitted an EMPTY body for
  // every page, so crawlers got no content, links or JSON-LD in the HTML. For public routes we pass
  // the children through as the `loading` content. PersistGate returns the very same element once
  // rehydrated, so React keeps the tree mounted (no remount, no hydration mismatch).
  return (
    <Provider store={storeRef.current}>
      <PersistGate loading={isGatedPath(pathname) ? null : children} persistor={persistorRef.current}>
        {children}
      </PersistGate>
    </Provider>
  );
}
