import { logout } from "@/app/actions/auth";

export default function AppBar({
  name,
  memberNumber,
}: {
  name: string;
  memberNumber: number;
}) {
  return (
    <div className="appbar quilt">
      <span className="brand glitter">The Layover</span>
      <form action={logout}>
        <button type="submit" className="me">
          {name} · № {String(memberNumber).padStart(4, "0")}
        </button>
      </form>
    </div>
  );
}
