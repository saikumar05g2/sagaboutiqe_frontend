import React, { useMemo, useState } from "react";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function BoutiqueDatePicker({ value, onChange, minDate }) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const minISO = minDate || toISODate(today);

  const initialDate = value ? new Date(`${value}T00:00:00`) : today;
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [expanded, setExpanded] = useState(false);

  // Next 5 quick-select days
  const quickDays = useMemo(() => {
    const list = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push({
        iso: toISODate(d),
        dayName:
          i === 0
            ? "Today"
            : i === 1
              ? "Tmrw"
              : d.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: d.getDate(),
        monthShort: d.toLocaleDateString("en-US", { month: "short" }),
      });
    }
    return list;
  }, [today]);

  // Calendar grid cells
  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const arr = [];

    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewYear, viewMonth, d);
      const iso = toISODate(dateObj);
      arr.push({
        day: d,
        iso,
        disabled: iso < minISO,
        isToday: iso === toISODate(today),
        isSelected: iso === value,
      });
    }
    return arr;
  }, [viewYear, viewMonth, minISO, today, value]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedLabel = value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Select a date";

  return (
    <div style={{ marginBottom: "14px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "8px",
        }}
      >
        <label
          style={{ fontWeight: 700, fontSize: "0.88rem", color: "#1e1e1e" }}
        >
          Consultation Date
        </label>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          style={{
            background: "none",
            border: "none",
            color: "var(--emerald-primary, #1b4332)",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            padding: 0,
          }}
        >
          {expanded ? "Hide Calendar ▲" : "Full Calendar ▼"}
        </button>
      </div>

      {/* Quick 5-day horizontal strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: "8px",
          marginBottom: expanded ? "12px" : "0",
        }}
      >
        {quickDays.map((q) => {
          const active = value === q.iso;
          return (
            <button
              key={q.iso}
              type="button"
              onClick={() => onChange(q.iso)}
              style={{
                padding: "8px 4px",
                borderRadius: "10px",
                border: active
                  ? "1.5px solid var(--emerald-primary, #1b4332)"
                  : "1px solid #e5e0d8",
                backgroundColor: active
                  ? "var(--emerald-primary, #1b4332)"
                  : "#ffffff",
                color: active ? "#ffffff" : "#1e1e1e",
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.15s ease",
              }}
            >
              <div
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  opacity: active ? 0.9 : 0.65,
                  textTransform: "uppercase",
                }}
              >
                {q.dayName}
              </div>
              <div
                style={{ fontSize: "1rem", fontWeight: 700, lineHeight: 1.25 }}
              >
                {q.dayNum}
              </div>
              <div
                style={{
                  fontSize: "0.68rem",
                  color: active ? "#f5e6c4" : "#8b7e6a",
                  fontWeight: 600,
                }}
              >
                {q.monthShort}
              </div>
            </button>
          );
        })}
      </div>

      {/* Full Monthly Calendar */}
      {expanded && (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e0d8",
            borderRadius: "14px",
            padding: "14px",
            boxShadow: "0 8px 24px rgba(27, 67, 50, 0.06)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "8px",
                border: "1px solid #e5e0d8",
                backgroundColor: "#faf8f5",
                color: "var(--emerald-primary, #1b4332)",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ‹
            </button>

            <span
              style={{
                fontWeight: 700,
                fontSize: "0.95rem",
                color: "var(--emerald-primary, #1b4332)",
                letterSpacing: "0.2px",
              }}
            >
              {MONTHS[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "8px",
                border: "1px solid #e5e0d8",
                backgroundColor: "#faf8f5",
                color: "var(--emerald-primary, #1b4332)",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ›
            </button>
          </div>

          {/* Weekday labels */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              textAlign: "center",
              marginBottom: "6px",
            }}
          >
            {DAYS.map((day) => (
              <div
                key={day}
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "#8b7e6a",
                  padding: "4px 0",
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Dates Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "4px",
              textAlign: "center",
            }}
          >
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  onClick={() => {
                    onChange(cell.iso);
                    setExpanded(false);
                  }}
                  style={{
                    height: "36px",
                    borderRadius: "9px",
                    border:
                      cell.isToday && !cell.isSelected
                        ? "1.5px solid #c5a059"
                        : "1px solid transparent",
                    backgroundColor: cell.isSelected
                      ? "var(--emerald-primary, #1b4332)"
                      : cell.isToday
                        ? "#fcf8ee"
                        : "transparent",
                    color: cell.disabled
                      ? "#c7c1b6"
                      : cell.isSelected
                        ? "#ffffff"
                        : "#1e1e1e",
                    fontSize: "0.84rem",
                    fontWeight: cell.isSelected || cell.isToday ? 700 : 500,
                    cursor: cell.disabled ? "not-allowed" : "pointer",
                    transition: "all 0.12s ease",
                  }}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px solid #f0ece3",
              fontSize: "0.78rem",
            }}
          >
            <span style={{ color: "#6b7280" }}>
              Selected:{" "}
              <strong style={{ color: "#1e1e1e" }}>{selectedLabel}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                const iso = toISODate(today);
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                onChange(iso);
              }}
              style={{
                background: "none",
                border: "none",
                color: "#c5a059",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Jump to Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
