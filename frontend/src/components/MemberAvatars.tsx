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
    <div className="flex items-center -space-x-2">
      {visible.map((member) => (
        <div
          key={member.id}
          title={member.name}
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-zinc-800 text-xs font-medium text-white"
        >
          {getInitials(member.name)}
        </div>
      ))}
      {remaining > 0 ? (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-zinc-200 text-xs font-medium text-zinc-700">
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
    <div
      title={assignee.name}
      className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-[10px] font-medium text-white"
    >
      {getInitials(assignee.name)}
    </div>
  );
}
