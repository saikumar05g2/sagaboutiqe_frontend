import React, { useEffect, useState } from "react";
import { adminApi } from "../api/adminApi";
import { useFeedback } from "./FeedbackContext";

const PRESET_SLOTS = [
  "10:00 AM - 10:30 AM",
  "11:00 AM - 11:30 AM",
  "12:00 PM - 12:30 PM",
  "02:00 PM - 02:30 PM",
  "03:00 PM - 03:30 PM",
  "04:00 PM - 04:30 PM",
  "05:00 PM - 05:30 PM",
  "06:00 PM - 06:30 PM",
];

export default function VideoConsultationsAdmin() {
  const { showSnackbar, confirmModal, promptModal } = useFeedback();
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedPresets, setSelectedPresets] = useState([]);
  const [customSlot, setCustomSlot] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [saving, setSaving] = useState(false);

  const loadSlots = () => {
    adminApi
      .getConsultationSlots()
      .then((res) => setSlots(res.data.data || []))
      .catch(() => showSnackbar("Failed to load consultation slots.", "error"));
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const togglePreset = (slot) => {
    setSelectedPresets((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    const allSlots = [
      ...selectedPresets,
      ...(customSlot.trim() ? [customSlot.trim()] : []),
    ];

    if (allSlots.length === 0) {
      showSnackbar("Select or enter at least one time slot.", "error");
      return;
    }

    setSaving(true);
    try {
      await adminApi.createConsultationSlots({
        date,
        timeSlots: allSlots,
        meetingLink,
      });
      setSelectedPresets([]);
      setCustomSlot("");
      showSnackbar(`${allSlots.length} slot(s) added for ${date}!`, "success");
      loadSlots();
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Failed to add slots.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEditLink = async (slot) => {
    const link = await promptModal({
      title: `Meeting Link — ${slot.date} (${slot.timeSlot})`,
      message: "Paste Google Meet / Zoom link (or WhatsApp video number):",
      placeholder: "https://meet.google.com/...",
      confirmText: "Save Link",
    });
    if (!link) return;
    await adminApi.updateConsultationSlot(slot.id, { meetingLink: link });
    showSnackbar("Meeting link updated!", "success");
    loadSlots();
  };

  const handleDelete = async (slot) => {
    const ok = await confirmModal({
      title: "Delete Slot",
      message: `Remove ${slot.date} • ${slot.timeSlot}?`,
      confirmText: "Delete",
      variant: "danger",
    });
    if (!ok) return;
    await adminApi.deleteConsultationSlot(slot.id);
    showSnackbar("Slot removed.", "success");
    loadSlots();
  };

  return (
    <div>
      <form
        className="custom-box"
        onSubmit={handlePublish}
        style={{ maxWidth: "780px" }}
      >
        <h3 style={{ marginTop: 0 }}>Publish Daily Video Consultation Slots</h3>

        <div className="measure-grid">
          <div className="input-group">
            <label>Date *</label>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Default Meet / Video Link (Optional)</label>
            <input
              type="text"
              placeholder="e.g., https://meet.google.com/xxx-xxxx-xxx"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
            />
          </div>
        </div>

        <label
          style={{
            fontWeight: 700,
            fontSize: "0.9rem",
            display: "block",
            marginBottom: "8px",
          }}
        >
          Quick Select Time Slots:
        </label>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "14px",
          }}
        >
          {PRESET_SLOTS.map((slot) => {
            const active = selectedPresets.includes(slot);
            return (
              <button
                key={slot}
                type="button"
                className={`size-btn ${active ? "active" : ""}`}
                onClick={() => togglePreset(slot)}
              >
                {slot}
              </button>
            );
          })}
        </div>

        <div className="input-group">
          <label>Or Add a Custom Slot</label>
          <input
            type="text"
            placeholder="e.g., 07:30 PM - 08:00 PM"
            value={customSlot}
            onChange={(e) => setCustomSlot(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Publishing..." : "+ Publish Video Consultation Slots"}
        </button>
      </form>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time Slot</th>
            <th>Status</th>
            <th>Booked Customer</th>
            <th>Meeting Link</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {slots.map((s) => (
            <tr key={s.id}>
              <td>
                <strong>{s.date}</strong>
              </td>
              <td>{s.timeSlot}</td>
              <td>
                <span
                  style={{
                    padding: "3px 10px",
                    borderRadius: "999px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    backgroundColor:
                      s.status === "BOOKED"
                        ? "#DBEAFE"
                        : s.status === "COMPLETED"
                          ? "#DCFCE7"
                          : "#FEF3C7",
                    color:
                      s.status === "BOOKED"
                        ? "#1D4ED8"
                        : s.status === "COMPLETED"
                          ? "#166534"
                          : "#92400E",
                  }}
                >
                  {s.status}
                </span>
              </td>
              <td>
                {s.user ? (
                  <>
                    <strong>{s.user.name}</strong>
                    <div>{s.user.phone}</div>
                    {s.notes && (
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        Note: {s.notes}
                      </div>
                    )}
                  </>
                ) : (
                  <span style={{ color: "var(--text-muted)" }}>—</span>
                )}
              </td>
              <td>
                {s.meetingLink ? (
                  <a
                    href={s.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Join Link ↗
                  </a>
                ) : (
                  "—"
                )}{" "}
                <button
                  type="button"
                  className="addr-action-link"
                  style={{ fontSize: "0.75rem", marginLeft: "6px" }}
                  onClick={() => handleEditLink(s)}
                >
                  {s.meetingLink ? "Edit" : "+ Add"}
                </button>
              </td>
              <td>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDelete(s)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
