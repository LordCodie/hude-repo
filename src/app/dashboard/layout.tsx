export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <div className="contents" data-page-background="dashboard">
      {children}
    </div>
  );
}
