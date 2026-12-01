import Link from "next/link";
import MemberMenu from "./MemberMenu";
import TopNav from "./TopNav";

export default function AppBar({
  name,
  memberNumber,
  invitesRemaining,
  notifyNewPosts,
}: {
  name: string;
  memberNumber: number;
  invitesRemaining: number;
  notifyNewPosts: boolean;
}) {
  return (
    <div className="appbar quilt">
      <div className="appbar-inner">
        <Link
          href="/book"
          className="brand glitter"
          aria-label="The Layover — home"
        >
          The Layover
        </Link>
        <TopNav />
        <MemberMenu
          name={name}
          memberNumber={memberNumber}
          invitesRemaining={invitesRemaining}
          notifyNewPosts={notifyNewPosts}
        />
      </div>
    </div>
  );
}
