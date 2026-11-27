import PropTypes from "prop-types";
import { NavLink as RouterLink, useLocation } from "react-router-dom";
// material
import { alpha, styled } from "@mui/material/styles";
import { Box, Divider, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Tooltip } from "@mui/material";
//
import Iconify from "./Iconify";
import { isAdmin } from "../utils/api";
import { NAV, isActivePath } from "../layouts/dashboard/config";

// ----------------------------------------------------------------------

const ItemStyle = styled((props) => <ListItemButton disableGutters {...props} />)(({ theme }) => ({
  ...theme.typography.body2,
  height: 46,
  margin: theme.spacing(0, 2, 0.5),
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(1.5),
  borderRadius: theme.shape.borderRadius,
  color: theme.palette.text.secondary,
  "&.active": {
    color: theme.palette.primary.main,
    fontWeight: theme.typography.fontWeightMedium,
    backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
  },
}));

const SubheaderStyle = styled((props) => <ListSubheader disableSticky disableGutters {...props} />)(({ theme }) => ({
  ...theme.typography.overline,
  color: theme.palette.text.disabled,
  backgroundColor: "transparent",
  padding: theme.spacing(2, 2, 1, 4),
  lineHeight: 1.5,
}));

NavItem.propTypes = {
  item: PropTypes.object.isRequired,
  active: PropTypes.bool,
  collapsed: PropTypes.bool,
};

function NavItem({ item, active, collapsed }) {
  const icon = <Iconify icon={item.icon} width={22} height={22} />;

  if (collapsed) {
    return (
      <Tooltip title={item.title} placement="right" arrow>
        <ItemStyle
          component={RouterLink}
          to={item.path}
          className={active ? "active" : ""}
          aria-label={item.title}
          sx={{ mx: 1.5, px: 0, justifyContent: "center", height: 48 }}
        >
          {icon}
        </ItemStyle>
      </Tooltip>
    );
  }

  return (
    <ItemStyle component={RouterLink} to={item.path} className={active ? "active" : ""}>
      <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>{icon}</ListItemIcon>
      <ListItemText disableTypography primary={item.title} />
    </ItemStyle>
  );
}

NavSection.propTypes = {
  collapsed: PropTypes.bool,
};

export default function NavSection({ collapsed = false }) {
  const { pathname } = useLocation();
  const admin = isAdmin();
  const groups = NAV.filter((group) => !group.adminOnly || admin);

  return (
    <Box component="nav" aria-label="Main">
      {groups.map((group, index) => (
        <List
          key={group.subheader}
          disablePadding
          subheader={
            collapsed ? (
              index > 0 && <Divider sx={{ mx: 2.5, my: 1.5 }} />
            ) : (
              <SubheaderStyle>{group.subheader}</SubheaderStyle>
            )
          }
        >
          {group.items.map((item) => (
            <NavItem key={item.path} item={item} active={isActivePath(item.path, pathname)} collapsed={collapsed} />
          ))}
        </List>
      ))}
    </Box>
  );
}
