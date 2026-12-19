export default function SubmissionsLayout({
  children,
}: LayoutProps<"/submissions">) {
  return (
    <div className="contents" data-page-background="submissions">
      {children}
    </div>
  );
}
