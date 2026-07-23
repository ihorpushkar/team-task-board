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
    <div className="toolbar-field">
      <label htmlFor="assignee-filter" className="label-inline">
        Assignee
      </label>
      <select
        id="assignee-filter"
        value={value}
        onChange={(event) => onChange(event.target.value as AssigneeFilterValue)}
        className="select toolbar-select"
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
