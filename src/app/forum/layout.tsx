export default function ForumLayout({ children }: LayoutProps<"/forum">) {
  return (
    <div className="contents" data-page-background="forum">
      {children}
    </div>
  );
}
