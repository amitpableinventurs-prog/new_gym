import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
// material
import { styled } from '@mui/material/styles';
//
import DashboardNavbar from './DashboardNavbar';
import DashboardSidebar from './DashboardSidebar';
import ErrorBoundary from '../../components/ErrorBoundary';
import { COLLAPSE_STORAGE_KEY, HEADER_DESKTOP, HEADER_MOBILE } from './config';

// ----------------------------------------------------------------------

const RootStyle = styled('div')({
  display: 'flex',
  minHeight: '100%',
  overflow: 'hidden'
});

const MainStyle = styled('div')(({ theme }) => ({
  flexGrow: 1,
  overflow: 'auto',
  minHeight: '100%',
  minWidth: 0, // let wide tables scroll inside their card instead of widening the page
  paddingTop: HEADER_MOBILE + 16,
  paddingBottom: theme.spacing(10),
  [theme.breakpoints.up('lg')]: {
    paddingTop: HEADER_DESKTOP + 16,
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2)
  }
}));

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

// ----------------------------------------------------------------------

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const { pathname } = useLocation();

  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // storage unavailable (private mode): the toggle still works for this visit
      }
      return next;
    });
    // charts and the calendar only re-measure on window resize: nudge them after the slide animation
    setTimeout(() => window.dispatchEvent(new Event('resize')), 260);
  }, []);

  return (
    <RootStyle>
      <DashboardNavbar
        onOpenSidebar={() => setOpen(true)}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
      />
      <DashboardSidebar isOpenSidebar={open} onCloseSidebar={() => setOpen(false)} collapsed={collapsed} />
      <MainStyle>
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </MainStyle>
    </RootStyle>
  );
}
