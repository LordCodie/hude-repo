export default function TutorApplicationLayout({
  children,
}: LayoutProps<"/tutor-application">) {
  return (
    <div className="contents" data-page-background="tutor-application">
      {children}
    </div>
  );
}
