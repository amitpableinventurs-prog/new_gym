import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";
// material
import { alpha, styled } from "@mui/material/styles";
import { Box, Stack, AppBar, Toolbar, IconButton, Tooltip, Typography } from "@mui/material";
// components
import Iconify from "../../components/Iconify";
import useResponsive from "../../hooks/useResponsive";
//
import AccountPopover from "./AccountPopover";
import NotificationsPopover from "./NotificationsPopover";
import { HEADER_DESKTOP, HEADER_MOBILE, NAV_COLLAPSED_WIDTH, NAV_WIDTH, locate } from "./config";

// ----------------------------------------------------------------------

const RootStyle = styled(AppBar, { shouldForwardProp: (prop) => prop !== "navWidth" })(({ theme, navWidth }) => ({
  boxShadow: "none",
  backdropFilter: "blur(6px)",
  WebkitBackdropFilter: "blur(6px)", // Fix on Mobile
  backgroundColor: alpha(theme.palette.background.paper, 0.86),
  borderBottom: `1px solid ${theme.palette.grey[500_24]}`,
  [theme.breakpoints.up("lg")]: {
    width: `calc(100% - ${navWidth + 1}px)`,
    transition: theme.transitions.create("width", { duration: theme.transitions.duration.shorter }),
  },
}));

const ToolbarStyle = styled(Toolbar)(({ theme }) => ({
  minHeight: HEADER_MOBILE,
  [theme.breakpoints.up("lg")]: {
    minHeight: HEADER_DESKTOP,
    padding: theme.spacing(0, 5, 0, 3),
  },
}));

// ----------------------------------------------------------------------

DashboardNavbar.propTypes = {
  onOpenSidebar: PropTypes.func,
  collapsed: PropTypes.bool,
  onToggleCollapse: PropTypes.func,
};

export default function DashboardNavbar({ onOpenSidebar, collapsed = false, onToggleCollapse }) {
  const { pathname } = useLocation();
  const isDesktop = useResponsive("up", "lg");
  const where = locate(pathname);

  // Large screens: collapse/expand the sidebar. Smaller screens: open the menu drawer.
  let toggleLabel = "Open menu";
  if (isDesktop) toggleLabel = collapsed ? "Expand menu" : "Collapse menu";
  const handleToggle = isDesktop ? onToggleCollapse : onOpenSidebar;

  return (
    <RootStyle navWidth={collapsed ? NAV_COLLAPSED_WIDTH : NAV_WIDTH}>
      <ToolbarStyle>
        <Tooltip title={toggleLabel}>
          <IconButton
            onClick={handleToggle}
            aria-label={toggleLabel}
            aria-expanded={isDesktop ? !collapsed : undefined}
            sx={{
              mr: 2,
              color: "text.primary",
              border: (theme) => `1px solid ${theme.palette.grey[500_24]}`,
              borderRadius: 1.25,
              width: 40,
              height: 40,
            }}
          >
            <Iconify
              icon={isDesktop && collapsed ? "eva:arrowhead-right-fill" : "eva:menu-2-fill"}
              width={22}
              height={22}
            />
          </IconButton>
        </Tooltip>

        {where && (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ color: "text.secondary", display: { xs: "none", sm: "block" } }} noWrap>
              {where.section}
            </Typography>
            <Iconify
              icon="eva:arrow-ios-forward-fill"
              width={16}
              height={16}
              sx={{ color: "text.disabled", display: { xs: "none", sm: "block" } }}
            />
            <Typography variant="subtitle2" sx={{ color: "text.primary" }} noWrap>
              {where.title}
            </Typography>
          </Stack>
        )}

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, sm: 1.5 }}>
          <NotificationsPopover />
          <AccountPopover />
        </Stack>
      </ToolbarStyle>
    </RootStyle>
  );
}
