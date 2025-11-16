import { PageHeader } from "@/components/page-header";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { OverviewChart } from "@/components/dashboard/overview-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="space-y-6">
        <SummaryCards />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <div className="lg:col-span-4">
             <OverviewChart />
          </div>
          <div className="lg:col-span-3">
            <RecentTransactions />
          </div>
        </div>
      </div>
    </>
  );
}
