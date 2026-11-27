import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
// material
import { alpha, styled } from "@mui/material/styles";
import { Box, Link, Drawer, Typography, Avatar, Tooltip } from "@mui/material";
// hooks
import useResponsive from "../../hooks/useResponsive";
// components
import Logo from "../../components/Logo";
import Iconify from "../../components/Iconify";
import NavSection from "../../components/NavSection";
import { getStoredUser, initials, isAdmin } from "../../utils/api";
import { NAV_COLLAPSED_WIDTH, NAV_WIDTH } from "./config";

// ----------------------------------------------------------------------

const RootStyle = styled("div", { shouldForwardProp: (prop) => prop !== "width" })(({ theme, width }) => ({
  [theme.breakpoints.up("lg")]: {
    flexShrink: 0,
    width,
    // the in-flow column behind the fixed drawer: keeps the white sidebar full height on long pages
    backgroundColor: theme.palette.background.paper,
    borderRight: `1px solid ${theme.palette.grey[500_24]}`,
    transition: theme.transitions.create("width", { duration: theme.transitions.duration.shorter }),
  },
}));

// Native scrolling (smoother than a JS scrollbar) with a slim thumb that is always visible when the menu
// is taller than the screen, so short laptop screens show there is more below.
// Only while the menu really overflows, reaching its end does not carry on scrolling the page.
// (Chrome would swallow the wheel even when the menu fits, so it can't be on all the time.)
const NavScrollStyle = styled("div")(({ theme }) => {
  const thumb = alpha(theme.palette.grey[600], 0.36);
  return {
    flexGrow: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflowX: "hidden",
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
    scrollbarWidth: "thin",
    scrollbarColor: `${thumb} transparent`,
    "&::-webkit-scrollbar": { width: 6 },
    "&::-webkit-scrollbar-track": { background: "transparent" },
    "&::-webkit-scrollbar-thumb": { borderRadius: 3, backgroundColor: thumb },
    "& > *": { flexShrink: 0 },
    "&[data-overflowing]": { overscrollBehaviorY: "contain" },
  };
});

const AccountStyle = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2, 2.5),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: theme.palette.background.neutral,
  border: `1px solid ${theme.palette.grey[500_16]}`,
}));

// Compact brand mark for the collapsed rail
function BrandMark() {
  return (
    <RouterLink to="/dashboard/app" aria-label="Pocket Gym home">
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "common.white",
          bgcolor: "primary.main",
        }}
      >
        <Iconify icon="mdi:weight-lifter" width={26} height={26} />
      </Box>
    </RouterLink>
  );
}

// ----------------------------------------------------------------------

DashboardSidebar.propTypes = {
  isOpenSidebar: PropTypes.bool,
  onCloseSidebar: PropTypes.func,
  collapsed: PropTypes.bool,
};

export default function DashboardSidebar({ isOpenSidebar, onCloseSidebar, collapsed = false }) {
  const { pathname } = useLocation();
  const isDesktop = useResponsive("up", "lg");
  const user = getStoredUser() || {};
  const role = isAdmin(user) ? "Administrator" : "Receptionist";
  // the mobile drawer is always shown expanded
  const mini = isDesktop && collapsed;
  const width = mini ? NAV_COLLAPSED_WIDTH : NAV_WIDTH;

  // callback ref: the drawer mounts its content late (through a portal on mobile), so effects re-run then
  const [scroller, setScroller] = useState(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    if (isOpenSidebar) onCloseSidebar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Track whether the menu is taller than the screen (window resize, collapse/expand)
  useEffect(() => {
    if (!scroller || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => setOverflowing(scroller.scrollHeight > scroller.clientHeight + 1));
    observer.observe(scroller);
    Array.from(scroller.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [scroller, mini]);

  // Keep the current page's menu item in view on short screens (e.g. Products or Staff opened from a link)
  useEffect(() => {
    if (!scroller) return undefined;
    const frame = requestAnimationFrame(() => {
      const item = scroller.querySelector("a.active");
      if (!item) return;
      const view = scroller.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      const margin = 16;
      let delta = 0;
      if (box.bottom > view.bottom - margin) delta = box.bottom - view.bottom + margin;
      else if (box.top < view.top + margin) delta = box.top - view.top - margin;
      if (delta) scroller.scrollBy({ top: delta, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [scroller, pathname, mini]);

  const account = mini ? (
    <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
      <Tooltip title={`${user.username || ""} · ${role}`} placement="right" arrow>
        <Link component={RouterLink} to="/dashboard/profil" aria-label="My profile">
          <Avatar sx={{ bgcolor: "primary.main", color: "common.white" }}>{initials(user.username)}</Avatar>
        </Link>
      </Tooltip>
    </Box>
  ) : (
    <Box sx={{ mb: 2, mx: 2.5 }}>
      <Link underline="none" component={RouterLink} to="/dashboard/profil">
        <AccountStyle>
          <Avatar sx={{ bgcolor: "primary.main", color: "common.white" }}>{initials(user.username)}</Avatar>
          <Box sx={{ ml: 2, minWidth: 0 }}>
            <Typography variant="subtitle2" sx={{ color: "text.primary" }} noWrap>
              {user.username}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }} noWrap>
              {role}
            </Typography>
          </Box>
        </AccountStyle>
      </Link>
    </Box>
  );

  const renderContent = (
    <NavScrollStyle ref={setScroller} data-overflowing={overflowing || undefined}>
      <Box sx={{ py: 3, px: mini ? 0 : 2.5, display: "flex", justifyContent: mini ? "center" : "flex-start" }}>
        {mini ? <BrandMark /> : <Logo sx={{ height: 56 }} />}
      </Box>

      {account}

      <NavSection collapsed={mini} />

      <Box sx={{ flexGrow: 1, minHeight: 24 }} />
    </NavScrollStyle>
  );

  return (
    <RootStyle width={width}>
      {!isDesktop && (
        <Drawer open={isOpenSidebar} onClose={onCloseSidebar} PaperProps={{ sx: { width: NAV_WIDTH } }}>
          {renderContent}
        </Drawer>
      )}

      {isDesktop && (
        <Drawer
          open
          variant="persistent"
          PaperProps={{
            sx: {
              width,
              overflowX: "hidden",
              bgcolor: "background.paper",
              borderRight: (theme) => `1px solid ${theme.palette.grey[500_24]}`,
              transition: (theme) => theme.transitions.create("width", { duration: theme.transitions.duration.shorter }),
            },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </RootStyle>
  );
}
