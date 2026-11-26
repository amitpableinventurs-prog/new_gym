import PropTypes from "prop-types";
import { useEffect } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
// material
import { styled } from "@mui/material/styles";
import { Box, Link, Drawer, Typography, Avatar } from "@mui/material";
// hooks
import useResponsive from "../../hooks/useResponsive";
// components
import Logo from "../../components/Logo";
import Scrollbar from "../../components/Scrollbar";
import NavSection from "../../components/NavSection";
import { getStoredUser, initials, isAdmin } from "../../utils/api";

// ----------------------------------------------------------------------

const DRAWER_WIDTH = 280;

const RootStyle = styled("div")(({ theme }) => ({
  [theme.breakpoints.up("lg")]: {
    flexShrink: 0,
    width: DRAWER_WIDTH,
    // the in-flow column behind the fixed drawer: keeps the white sidebar full height on long pages
    backgroundColor: theme.palette.background.paper,
    borderRight: `1px solid ${theme.palette.grey[500_24]}`,
  },
}));

const AccountStyle = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(2, 2.5),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: theme.palette.background.neutral,
  border: `1px solid ${theme.palette.grey[500_16]}`,
}));

// ----------------------------------------------------------------------

DashboardSidebar.propTypes = {
  isOpenSidebar: PropTypes.bool,
  onCloseSidebar: PropTypes.func,
};

export default function DashboardSidebar({ isOpenSidebar, onCloseSidebar }) {
  const { pathname } = useLocation();
  const isDesktop = useResponsive("up", "lg");
  const user = getStoredUser() || {};

  useEffect(() => {
    if (isOpenSidebar) onCloseSidebar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        "& .simplebar-content": { height: 1, display: "flex", flexDirection: "column" },
      }}
    >
      <Box sx={{ px: 2.5, py: 3, display: "inline-flex" }}>
        <Logo sx={{ height: 56 }} />
      </Box>

      <Box sx={{ mb: 2, mx: 2.5 }}>
        <Link underline="none" component={RouterLink} to="/dashboard/profil">
          <AccountStyle>
            <Avatar sx={{ bgcolor: "primary.main", color: "common.white" }}>{initials(user.username)}</Avatar>
            <Box sx={{ ml: 2, minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ color: "text.primary" }} noWrap>
                {user.username}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }} noWrap>
                {isAdmin(user) ? "Administrator" : "Receptionist"}
              </Typography>
            </Box>
          </AccountStyle>
        </Link>
      </Box>

      <NavSection />

      <Box sx={{ flexGrow: 1, minHeight: 24 }} />
    </Scrollbar>
  );

  return (
    <RootStyle>
      {!isDesktop && (
        <Drawer open={isOpenSidebar} onClose={onCloseSidebar} PaperProps={{ sx: { width: DRAWER_WIDTH } }}>
          {renderContent}
        </Drawer>
      )}

      {isDesktop && (
        <Drawer
          open
          variant="persistent"
          PaperProps={{
            sx: { width: DRAWER_WIDTH, bgcolor: "background.paper", borderRight: (theme) => `1px solid ${theme.palette.grey[500_24]}` },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </RootStyle>
  );
}
