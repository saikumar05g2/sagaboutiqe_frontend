import React, { useEffect, useState } from "react";
import { storeApi } from "../api/storeApi";
import { useFeedback } from "../components/FeedbackContext";

export default function VideoConsultationPage() {
  const { showSnackbar } = useFeedback();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [slots, setSlots] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [notes, setNotes] = useState("");
  const [bookingId, setBookingId] = useState(null);

  const loadData = (selectedDate = date) => {
    storeApi
      .getAvailableConsultationSlots(selectedDate)
      .then((res) => setSlots(res.data.data || []));
    storeApi
      .getMyConsultations()
      .then((res) => setMyBookings(res.data.data || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadData(date);
  }, [date]);

  const handleBook = async (slot) => {
    setBookingId(slot.id);
    try {
      const res = await storeApi.bookConsultationSlot(slot.id, notes);
      showSnackbar(res.data.message || "Consultation booked!", "success");
      setNotes("");
      loadData(date);
    } catch (err) {
      showSnackbar(
        err.response?.data?.message || "Please log in to book a slot.",
        "error",
      );
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div className="container">
      <h2 className="page-title">Book a Video Consultation</h2>
      <div className="custom-box" style={{ maxWidth: "700px" }}>
        <div className="measure-grid">
          <div className="input-group">
            <label>Choose Date</label>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>What would you like to discuss? (Optional)</label>
            <input
              placeholder="e.g., Bridal maggam blouse design & fabric"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {slots.length === 0 ? (
          <div className="empty-state">
            No open slots for {date}. Please try another date.
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {slots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                className="btn-gold"
                disabled={bookingId === slot.id}
                onClick={() => handleBook(slot)}
              >
                {bookingId === slot.id ? "Booking..." : `Book ${slot.timeSlot}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {myBookings.length > 0 && (
        <div style={{ marginTop: "24px", maxWidth: "700px" }}>
          <h3>My Booked Consultations</h3>
          {myBookings.map((b) => (
            <div
              key={b.id}
              className="order-card"
              style={{ marginBottom: "10px" }}
            >
              <strong>
                {b.date} • {b.timeSlot}
              </strong>{" "}
              —{" "}
              <span style={{ color: "#166534", fontWeight: 700 }}>
                {b.status}
              </span>
              {b.meetingLink && (
                <div style={{ marginTop: "6px" }}>
                  <a
                    href={b.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Join Video Consultation ↗
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
