import type { BoardMember } from "@/types/board";

export type AssigneeFilterValue = "all" | "unassigned" | string;

export function AssigneeFilter({
  members,
  value,
  onChange,
}: {
  members: BoardMember[];
  value: AssigneeFilterValue;
  onChange: (value: AssigneeFilterValue) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="assignee-filter" className="text-sm text-zinc-600">
        Assignee
      </label>
      <select
        id="assignee-filter"
        value={value}
        onChange={(event) => onChange(event.target.value as AssigneeFilterValue)}
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
      >
        <option value="all">All</option>
        <option value="unassigned">Unassigned</option>
        {members.map((member) => (
          <option key={member.userId} value={member.userId}>
            {member.user.name}
          </option>
        ))}
      </select>
    </div>
  );
}
