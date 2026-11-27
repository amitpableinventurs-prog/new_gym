import { Alert, Container, Grid } from "@mui/material";
import Page from "../components/Page";
import PageHeader from "../components/PageHeader";
import useApiData from "../hooks/useApiData";
import { getStoredUser } from "../utils/api";
import { fNumber } from "../utils/formatNumber";
import {
  StatCard,
  AttendanceTrendChart,
  NewMembersChart,
  IncomeBySportChart,
  MembersBySportChart,
  NotificationsCard,
  TodayClassesCard,
} from "../sections/dashboard/DashboardWidgets";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

export default function DashboardApp() {
  const { data, loading, error } = useApiData("/api/dashboard", {});
  const user = getStoredUser();

  return (
    <Page title="Dashboard | Pocket Gym">
      <Container maxWidth="xl">
        <PageHeader title={`${greeting()}, ${user?.username || "there"}`} subtitle="Here's what's happening at the gym." />
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              loading={loading}
              icon="eva:people-fill"
              label="Members"
              value={fNumber(data.membersCount || 0)}
              caption={`+${data.membersPerMonth || 0} in the last 30 days`}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              loading={loading}
              color="info"
              icon="eva:person-done-fill"
              label="Checked in today"
              value={fNumber(data.checkedInToday || 0)}
              caption={`${data.inGymNow || 0} in the gym right now`}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              loading={loading}
              color="warning"
              icon="eva:alert-triangle-fill"
              label="Unpaid credit"
              value={fNumber(data.unpaidCount || 0)}
              caption="Payments with money owed"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              loading={loading}
              color="success"
              icon="eva:trending-up-fill"
              label="Total income"
              value={fNumber(data.totalIncome || 0)}
              caption="DHS from all payments"
            />
          </Grid>

          <Grid item xs={12} md={8}>
            <NewMembersChart data={data.table} year={data.year} />
          </Grid>
          <Grid item xs={12} md={4}>
            <IncomeBySportChart data={data.sportTypesByIncome} />
          </Grid>

          <Grid item xs={12} md={8}>
            <AttendanceTrendChart data={data.attendanceTrend} />
          </Grid>
          <Grid item xs={12} md={4}>
            <TodayClassesCard data={data.todaySchedule} />
          </Grid>

          <Grid item xs={12} md={6}>
            <NotificationsCard data={data.notifications} />
          </Grid>
          <Grid item xs={12} md={6}>
            <MembersBySportChart data={data.sportsByMembers} />
          </Grid>
        </Grid>
      </Container>
    </Page>
  );
}
