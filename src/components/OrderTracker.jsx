import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/OrderTracker.css";

const STAGES = [
  "CONFIRMED",
  "FABRIC_CUTTING",
  "STITCHING",
  "FINISHING_QC",
  "DISPATCHED",
  "DELIVERED",
];

const HANDOVER_LABELS = {
  STUDIO_DROPOFF: "Manikonda Studio Drop-off",
  HOME_VISIT_PICKUP: "Home Visit Pickup",
  COURIER: "Courier to Boutique",
};

const PAYMENT_LABELS = {
  PENDING_QUOTE: {
    text: "Price Pending Quote (after customisation)",
    color: "#92400E",
  },
  PENDING: { text: "Payment Pending", color: "#B91C1C" },
  ADVANCE_PAID: { text: "Advance Paid", color: "#1D4ED8" },
  PAID: { text: "Full Amount Paid", color: "#166534" },
};

export default function OrderTracker({ order }) {
  const navigate = useNavigate();
  const currentIdx = STAGES.indexOf(order.status);
  const isPendingQuote = order.paymentStatus === "PENDING_QUOTE";
  const paymentMeta = PAYMENT_LABELS[order.paymentStatus];

  return (
    <div className="order-card">
      <div className="order-header">
        <div>
          <strong>Order #{order.orderNumber}</strong>
          <div
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              marginTop: "4px",
            }}
          >
            {isPendingQuote ? (
              <span style={{ color: "#92400E", fontWeight: 600 }}>
                {PAYMENT_LABELS.PENDING_QUOTE.text}
              </span>
            ) : (
              <>
                <div>
                  <span>Total: ₹{order.totalAmount}</span> •{" "}
                  <span
                    style={{
                      fontWeight: 700,
                      color: paymentMeta?.color || "inherit",
                    }}
                  >
                    {paymentMeta?.text || order.paymentStatus}
                  </span>
                </div>

                {order.paymentStatus === "ADVANCE_PAID" && (
                  <div
                    style={{
                      marginTop: "4px",
                      fontSize: "0.82rem",
                      color: "#1D4ED8",
                      fontWeight: 600,
                    }}
                  >
                    Advance Paid: ₹{order.advanceAmount || 0} • Balance Due: ₹
                    {Math.max(
                      0,
                      (order.totalAmount || 0) - (order.advanceAmount || 0),
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <span
          className={`status-pill ${order.status === "CANCELLED" ? "cancelled" : ""}`}
        >
          {order.status.replace("_", " ")}
        </span>
      </div>

      {/* Order Items, Product Link & SAGA Fabric Transparency Photo */}
      {order.items?.length > 0 && (
        <div style={{ margin: "12px 0", display: "grid", gap: "10px" }}>
          {order.items.map((item, idx) => {
            const isCustomerFabric =
              item.measurementSnapshot?.fabricSource === "CUSTOMER_FABRIC";
            const handoverLabel =
              HANDOVER_LABELS[item.measurementSnapshot?.fabricHandover] ||
              "Manikonda Studio Drop-off";
            const fabricImage = item.measurementSnapshot?.fabricImage;
            const frontNeck = item.measurementSnapshot?.frontNeck;
            const backNeck = item.measurementSnapshot?.backNeck;

            return (
              <div
                key={item.id || idx}
                style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  backgroundColor: "var(--bg-page, #FAF8F5)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    fontSize: "0.9rem",
                  }}
                >
                  <strong>{item.product?.name || "Custom Outfit"}</strong>
                  {item.product?.id && (
                    <button
                      type="button"
                      className="addr-action-link"
                      style={{ fontSize: "0.78rem", padding: 0 }}
                      onClick={() =>
                        navigate(`/customize/${item.product.id}`, {
                          state: { product: item.product },
                        })
                      }
                    >
                      View Product ↗
                    </button>
                  )}
                  <span style={{ color: "var(--text-muted)" }}>
                    — Size: <strong>{item.selectedSize}</strong> (Qty:{" "}
                    {item.quantity})
                  </span>
                </div>

                <div
                  style={{
                    marginTop: "6px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "999px",
                      backgroundColor: isCustomerFabric ? "#FEF3C7" : "#DCFCE7",
                      color: isCustomerFabric ? "#92400E" : "#166534",
                    }}
                  >
                    {isCustomerFabric
                      ? `Own Fabric • ${handoverLabel}`
                      : "SAGA Fabric"}
                  </span>

                  {(frontNeck || backNeck) && (
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        padding: "2px 8px",
                        borderRadius: "999px",
                        backgroundColor: "#E7F3EE",
                        color: "var(--emerald-primary)",
                      }}
                    >
                      Front: {frontNeck || "—"} • Back: {backNeck || "—"}
                    </span>
                  )}
                </div>

                {!isCustomerFabric && fabricImage && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginTop: "8px",
                      padding: "8px",
                      borderRadius: "8px",
                      backgroundColor: "#F0FDF4",
                      border: "1px solid #BBF7D0",
                    }}
                  >
                    <a
                      href={fabricImage}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Click to view full fabric photo"
                    >
                      <img
                        src={fabricImage}
                        alt="Selected SAGA Fabric"
                        style={{
                          width: "56px",
                          height: "56px",
                          objectFit: "cover",
                          borderRadius: "6px",
                          border: "1px solid #86EFAC",
                        }}
                      />
                    </a>
                    <div style={{ fontSize: "0.82rem", color: "#166534" }}>
                      <strong>SAGA Fabric Selected</strong>
                      <div>
                        Tap the photo to inspect the exact fabric for your
                        order.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ fontSize: "0.9rem" }}>
        <strong>Delivery Address:</strong> {order.shippingAddress}
      </div>

      {order.status === "CANCELLED" ? (
        <p
          style={{ color: "var(--danger)", fontWeight: 600, marginTop: "10px" }}
        >
          Cancelled: {order.cancellationReason || "Cancelled by boutique"}
        </p>
      ) : (
        <div className="tracker-steps">
          {STAGES.map((stage, idx) => (
            <div
              key={stage}
              className={`step-badge ${idx <= currentIdx ? "completed" : ""}`}
            >
              {stage.replace("_", " ")}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
