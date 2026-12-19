export default function ContributionsLayout({
  children,
}: LayoutProps<"/contributions">) {
  return (
    <div className="contents" data-page-background="contributions">
      {children}
    </div>
  );
}
