import type { MemberUser } from "@/types/board";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function MemberAvatars({ members }: { members: MemberUser[] }) {
  const visible = members.slice(0, 5);
  const remaining = members.length - visible.length;

  return (
    <div className="flex shrink-0 items-center -space-x-2">
      {visible.map((member) => (
        <div
          key={member.id}
          title={member.name}
          className="avatar h-8 w-8 text-xs"
        >
          {getInitials(member.name)}
        </div>
      ))}
      {remaining > 0 ? (
        <div className="avatar h-8 w-8 bg-[var(--bg-soft)] text-[var(--text-muted)]">
          +{remaining}
        </div>
      ) : null}
    </div>
  );
}

export function AssigneeBadge({
  assignee,
}: {
  assignee: MemberUser | null;
}) {
  if (!assignee) {
    return null;
  }

  return (
    <div title={assignee.name} className="avatar h-6 w-6 text-[10px]">
      {getInitials(assignee.name)}
    </div>
  );
}
