export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="contents" data-page-background="admin">
      {children}
    </div>
  );
}
