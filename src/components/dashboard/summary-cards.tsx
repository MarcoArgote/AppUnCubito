import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Truck, Wallet } from "lucide-react";

export function SummaryCards() {
  const summaries = [
    {
      title: "Total Income",
      amount: "$45,231.89",
      change: "+20.1% from last month",
      icon: DollarSign,
    },
    {
      title: "Total Expenses",
      amount: "$12,789.45",
      change: "+15.2% from last month",
      icon: Wallet,
    },
    {
      title: "Total Trips",
      amount: "235",
      change: "+32 trips from last month",
      icon: Truck,
    },
    {
      title: "Net Balance",
      amount: "$32,442.44",
      change: "+22.5% from last month",
      icon: DollarSign,
      isAccent: true,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {summaries.map((summary) => (
        <Card key={summary.title} className={summary.isAccent ? "bg-primary text-primary-foreground" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{summary.title}</CardTitle>
            <summary.icon className={`h-4 w-4 ${summary.isAccent ? "text-primary-foreground" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.amount}</div>
            <p className={`text-xs ${summary.isAccent ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{summary.change}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
