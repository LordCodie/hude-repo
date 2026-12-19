export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  return (
    <div className="contents" data-page-background="profile">
      {children}
    </div>
  );
}
