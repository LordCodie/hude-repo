export default function ProblemsLayout({ children }: LayoutProps<"/problems">) {
  return (
    <div className="contents" data-page-background="problems">
      {children}
    </div>
  );
}
