"use client";

import { useBoolean } from "minimal-shared/hooks";
import { useAppSelector } from "@/redux/hooks";
import { paths } from "@/routes/paths";

import { Logo } from "@/components/logo";

import { NavMobile, NavMobileBottom } from "./nav/mobile";
import { NavDesktop } from "./nav/desktop";
import { Footer } from "./footer";
import { LayoutSection } from "../core/layout-section";
import { HeaderSection } from "../core/header-section";

import { mainNavData } from "../nav-config-main";
import { mobileNavData } from "../nav-config-mobile";
import { accountNavData } from "../nav-config-account";

import { MenuButton } from "../components/menu-button";
import { SignInButton } from "../components/sign-in-button";
import { CartButton } from "../components/cart-button";
import { WishlistButton } from "../components/wishlist-button";
import { ProductSearchbar } from "../components/product-searchbar";
import { OrderButton } from "../components/order-button";
import { AccountPopover } from "../components/account-popover";
import { ProductSearchButton } from "../components/product-search-button";
import { WhatsAppButton } from "../components/whatsapp-button";

import { useGetPages, useGetCategories } from "@/api";

export function MainLayout({
  sx,
  cssVars,
  children,
  slotProps,
  layoutQuery = "md",
}) {
  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();

  const { isLogin } = useAppSelector((state) => state.auth);
  const { vendor } = useAppSelector((state) => state.vendor);

  const { pages } = useGetPages();
  const { categories } = useGetCategories();

  // Profile appears in the mobile menu only once signed in
  const mobileNavigationData = [
    ...mobileNavData.filter((item) => isLogin || item.path !== paths.profile.root),
    ...pages,
  ];

  const vendorCssVars = {
    ...cssVars,
    "--vendor-primary-color": vendor?.primary_color || "",
    "--vendor-secondary-color": vendor?.secondary_color || "",
    "--palette-primary-main": vendor?.primary_color || "",
    "--palette-secondary-main": vendor?.secondary_color || "",
  };

  const renderHeader = () => {
    const headerSlots = {
      leftArea: (
        <div className="flex items-center">
          {/* Mobile menu button */}
          <MenuButton
            onClick={onOpen}
            className="sm:mr-2 lg:hidden"
          />

          {/* Mobile nav drawer */}
          <NavMobile
            data={mobileNavigationData}
            open={open}
            onClose={onClose}
            categories={categories}
          />

          {/* Logo */}
          <Logo className="h-16 w-[5.5rem] min-[360px]:w-24 sm:w-32 lg:h-30 lg:w-50 lg:[clip-path:inset(1.75rem_0)] [&>span]:!h-full [&>span]:!w-full [&_img]:!object-contain" />
        </div>
      ),

      centerArea: (
        <div className="hidden md:block w-full max-w-xl">
          <ProductSearchbar />
        </div>
      ),

      rightArea: (
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Mobile search */}
          <div className="flex items-center md:hidden">
            <ProductSearchButton />
          </div>

          {/* phones reach wishlist and orders from the account menu */}
          {isLogin && <WishlistButton className="max-sm:!hidden min-h-11 min-w-11" />}

          <CartButton />
          <OrderButton className="max-sm:!hidden" />

          {/* fixed slot so the header does not shift when the session loads */}
          <div className="flex min-w-[4.75rem] shrink-0 justify-end">
            {isLogin ? (
              <AccountPopover data={accountNavData} />
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      ),

      bottomArea: (
        <div className="hidden md:flex">
          <NavDesktop
            categories={categories}
            mainNavData={mainNavData}
            secondaryNavData={pages}
          />
        </div>
      ),
    };

    return (
      <HeaderSection
        layoutQuery={layoutQuery}
        {...slotProps?.header}
        slots={{ ...headerSlots, ...slotProps?.header?.slots }}
        slotProps={slotProps?.header?.slotProps}
        sx={slotProps?.header?.sx}
      />
    );
  };

  const renderFooter = () => (
    <Footer
      layoutQuery={layoutQuery}
      pages={pages}
      categories={categories}
      sx={slotProps?.footer?.sx}
    />
  );

  const renderMain = () => (
    <main className="mx-auto flex w-full min-w-0 max-w-[1536px] flex-col">
      {children}
    </main>
  );

  const renderNavMobile = () => (
    <div className={`md:hidden`}>
      <NavMobileBottom />
    </div>
  );

  return (
    <LayoutSection
      headerSection={renderHeader()}
      footerSection={renderFooter()}
      navMobileSection={renderNavMobile()}
      cssVars={vendorCssVars}
      sx={sx}
    >
      {renderMain()}
      <WhatsAppButton />
    </LayoutSection>
  );
}