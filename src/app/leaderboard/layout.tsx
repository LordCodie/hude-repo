export default function LeaderboardLayout({
  children,
}: LayoutProps<"/leaderboard">) {
  return (
    <div className="contents" data-page-background="leaderboard">
      {children}
    </div>
  );
}
