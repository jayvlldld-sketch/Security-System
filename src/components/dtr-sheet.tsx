import type { AttendanceView } from "@/lib/attendance/types";
import { MANILA_TIME_ZONE } from "@/lib/attendance/policy";
import { DtrPrintButton } from "@/components/dtr-print-button";

type DtrSheetProps = {
  fullName: string;
  employeeNumber: string | null;
  postAssignment: string;
  monthKey: string; // YYYY-MM
  records: AttendanceView[];
};

type DayCells = {
  amIn: string;
  amOut: string;
  pmIn: string;
  pmOut: string;
  remarks: string;
};

const EMPTY: DayCells = { amIn: "", amOut: "", pmIn: "", pmOut: "", remarks: "" };

export function DtrSheet({
  fullName,
  employeeNumber,
  postAssignment,
  monthKey,
  records,
}: DtrSheetProps) {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr); // 1-12
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));

  const byDay = new Map<number, DayCells>();
  for (const record of records) {
    const day = Number(record.attendanceDate.slice(8, 10));
    if (!Number.isInteger(day)) {
      continue;
    }
    byDay.set(day, toDayCells(record));
  }

  const rows = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    return { day, cells: byDay.get(day) ?? EMPTY };
  });

  return (
    <section aria-labelledby="dtr-sheet-heading" className="mt-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white" id="dtr-sheet-heading">
          Daily Time Record
        </h2>
        <div className="flex items-center gap-3">
          <form method="get" className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300" htmlFor="dtr-month">
              Month
            </label>
            <input
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              defaultValue={monthKey}
              id="dtr-month"
              name="month"
              type="month"
            />
            <button
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
              type="submit"
            >
              View
            </button>
          </form>
          <DtrPrintButton />
        </div>
      </div>

      {/* The printable paper form */}
      <div
        id="dtr-printable"
        className="mx-auto max-w-4xl bg-white p-6 text-black shadow-sm ring-1 ring-slate-200 print:max-w-none print:p-0 print:shadow-none print:ring-0"
      >
        <header className="mb-4">
          <h3 className="text-center text-lg font-bold uppercase tracking-wide">
            Daily Time Record
          </h3>
          <dl className="mt-4 space-y-1.5 text-sm">
            <Line label="Post Assignment" value={postAssignment} />
            <Line label="For the Month of" value={monthLabel} />
            <Line
              label="Full Name"
              value={employeeNumber ? `${fullName} (${employeeNumber})` : fullName}
            />
          </dl>
        </header>

        <table className="w-full border-collapse text-center text-[11px] leading-tight">
          <thead>
            <tr>
              <th className="border border-black p-1 align-middle" rowSpan={2}>
                Date
              </th>
              <th className="border border-black p-1" colSpan={2}>
                AM
              </th>
              <th className="border border-black p-1" colSpan={2}>
                PM
              </th>
              <th className="border border-black p-1" colSpan={2}>
                Overtime
              </th>
              <th className="border border-black p-1 align-middle" rowSpan={2}>
                Signature of Client/
                <br />
                Representative
              </th>
              <th className="border border-black p-1 align-middle" rowSpan={2}>
                Remarks
              </th>
            </tr>
            <tr>
              <th className="border border-black p-1 font-normal">Time In</th>
              <th className="border border-black p-1 font-normal">Time Out</th>
              <th className="border border-black p-1 font-normal">Time In</th>
              <th className="border border-black p-1 font-normal">Time Out</th>
              <th className="border border-black p-1 font-normal">Hours</th>
              <th className="border border-black p-1 font-normal">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ day, cells }) => (
              <tr key={day}>
                <td className="border border-black p-1 font-medium">{day}</td>
                <td className="border border-black p-1">{cells.amIn}</td>
                <td className="border border-black p-1">{cells.amOut}</td>
                <td className="border border-black p-1">{cells.pmIn}</td>
                <td className="border border-black p-1">{cells.pmOut}</td>
                <td className="border border-black p-1" />
                <td className="border border-black p-1" />
                <td className="border border-black p-1" />
                <td className="border border-black p-1 text-left text-[10px]">
                  {cells.remarks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-4 text-[11px] leading-snug">
          I hereby certify that the above records are true and correct report of the hours of work
          performed, record of which was made daily at the time of arrival and departure from
          office.
        </p>

        <div className="mt-10 flex items-end justify-between gap-6 text-[11px]">
          <div className="w-64">
            <div className="border-t border-black pt-1 text-center">
              {fullName || " "}
            </div>
            <p className="mt-0.5 text-center">Name and Signature of Security Guard</p>
          </div>
          <p className="italic">(For AP5S Admin use only) do not fill out.</p>
        </div>
      </div>
    </section>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="shrink-0 font-semibold">{label}:</dt>
      <dd className="min-w-0 flex-1 border-b border-black pb-0.5">{value || " "}</dd>
    </div>
  );
}

function toDayCells(record: AttendanceView): DayCells {
  const inHalf = halfOfDay(record.timeInAt);
  const outHalf = halfOfDay(record.timeOutAt);
  const cells: DayCells = { amIn: "", amOut: "", pmIn: "", pmOut: "", remarks: "" };

  if (record.timeInAt) {
    const label = clockLabel(record.timeInAt);
    if (inHalf === "AM") {
      cells.amIn = label;
    } else {
      cells.pmIn = label;
    }
  }
  if (record.timeOutAt) {
    const label = clockLabel(record.timeOutAt);
    if (outHalf === "AM") {
      cells.amOut = label;
    } else {
      cells.pmOut = label;
    }
  }

  const notes: string[] = [];
  if (record.status === "open") {
    notes.push("No Time Out");
  }
  if (record.shiftNote && record.shiftNote !== "On time") {
    notes.push(record.shiftNote);
  }
  if (record.overnight) {
    notes.push("Overnight");
  }
  cells.remarks = notes.join("; ");
  return cells;
}

function halfOfDay(iso: string | null): "AM" | "PM" {
  if (!iso) {
    return "AM";
  }
  const hour = manilaHour(iso);
  return hour < 12 ? "AM" : "PM";
}

function manilaHour(iso: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: MANILA_TIME_ZONE,
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value ?? "0";
  const value = Number(hour);
  return value === 24 ? 0 : value;
}

function clockLabel(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: MANILA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}