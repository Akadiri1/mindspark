import Sidebar from "@/components/Sidebar";
import DashboardHeader from "@/components/DashboardHeader";
import LocationDetector from "@/components/LocationDetector";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex overflow-x-hidden dashboard-inputs">
      <Sidebar />
      <main className="flex-1 min-h-screen min-w-0 pb-16 lg:pb-0 flex flex-col">
        <LocationDetector />
        <DashboardHeader />
        <div className="flex-1 pt-2 lg:pt-3">
          {children}
        </div>
      </main>
    </div>
  );
}
