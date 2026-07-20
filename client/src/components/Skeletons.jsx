export const TaskCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton h-3 w-full" />
    <div className="skeleton h-3 w-5/6" />
    <div className="flex gap-2 pt-2">
      <div className="skeleton h-5 w-16 rounded-full" />
      <div className="skeleton h-5 w-16 rounded-full" />
    </div>
  </div>
);

export const StatCardSkeleton = () => (
  <div className="card p-5 space-y-3">
    <div className="skeleton h-3 w-20" />
    <div className="skeleton h-8 w-14" />
  </div>
);

export const TableRowSkeleton = () => (
  <tr>
    <td colSpan={6} className="p-4">
      <div className="skeleton h-10 w-full" />
    </td>
  </tr>
);
