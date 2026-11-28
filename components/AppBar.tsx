import Link from "next/link";
import MemberMenu from "./MemberMenu";

export default function AppBar({
  name,
  memberNumber,
  invitesRemaining,
}: {
  name: string;
  memberNumber: number;
  invitesRemaining: number;
}) {
  return (
    <div className="appbar quilt">
      <Link
        href="/book"
        className="brand glitter"
        aria-label="The Layover — home"
      >
        The Layover
      </Link>
      <MemberMenu
        name={name}
        memberNumber={memberNumber}
        invitesRemaining={invitesRemaining}
      />
    </div>
  );
}
