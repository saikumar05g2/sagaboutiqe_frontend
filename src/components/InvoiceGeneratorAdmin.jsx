import React, { useRef, useState } from "react";
import html2canvas from "html2canvas";
import "../styles/SagaInvoice.css";

const formatINR = (num) => {
  const n = Number(num) || 0;
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatPrettyDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(isoDate + "T00:00:00");
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = d.toLocaleString("en-US", { month: "short" });
  return `${String(day).padStart(2, "0")}${suffix} ${month} ${d.getFullYear()}`;
};

const INVOICE_SEQ_KEY = "saga_last_invoice_seq";
const DEFAULT_START_SEQ = 100; // First auto-generated invoice will be 101

const getFinancialYearLabel = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear).slice(-2)}-${String(endYear).slice(-2)}`;
};

const formatInvoiceNumber = (seq) => `SAGA/${getFinancialYearLabel()}/${seq}`;

const getNextInvoiceSeq = () => {
  const saved = parseInt(localStorage.getItem(INVOICE_SEQ_KEY), 10);
  if (Number.isNaN(saved) || saved < DEFAULT_START_SEQ) {
    return DEFAULT_START_SEQ + 1;
  }
  return saved + 1;
};

const DEFAULT_ITEMS = [];

/* Ornamental Floral Corner SVG */
const FloralCorner = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 180 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Stems */}
    <path
      d="M-5 20 C35 45, 70 80, 95 145"
      stroke="#8d6242"
      strokeWidth="1.5"
      opacity="0.7"
    />
    <path
      d="M-5 65 C40 70, 85 95, 130 115"
      stroke="#8d6242"
      strokeWidth="1.3"
      opacity="0.65"
    />
    <path
      d="M25 -5 C35 40, 48 90, 42 165"
      stroke="#7b5235"
      strokeWidth="1.4"
      opacity="0.6"
    />
    {/* Leaves */}
    <ellipse
      cx="98"
      cy="112"
      rx="18"
      ry="8"
      transform="rotate(28 98 112)"
      fill="#b88d68"
      opacity="0.55"
    />
    <ellipse
      cx="78"
      cy="145"
      rx="16"
      ry="7"
      transform="rotate(55 78 145)"
      fill="#8f6342"
      opacity="0.5"
    />
    <ellipse
      cx="122"
      cy="82"
      rx="15"
      ry="6"
      transform="rotate(-18 122 82)"
      fill="#c9a582"
      opacity="0.6"
    />
    <ellipse
      cx="48"
      cy="162"
      rx="14"
      ry="6"
      transform="rotate(75 48 162)"
      fill="#a67956"
      opacity="0.5"
    />
    <ellipse
      cx="22"
      cy="135"
      rx="16"
      ry="7"
      transform="rotate(-35 22 135)"
      fill="#7d5336"
      opacity="0.45"
    />
    {/* Large Flower 1 */}
    <g transform="translate(52, 46)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-22"
          rx="12"
          ry="20"
          transform={`rotate(${deg})`}
          fill="#f2e2d2"
          stroke="#b38866"
          strokeWidth="0.9"
          opacity="0.92"
        />
      ))}
      <circle r="10" fill="#8b5a34" opacity="0.85" />
      <circle r="5" fill="#d4aa7d" />
    </g>
    {/* Medium Flower 2 */}
    <g transform="translate(18, 108)">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-15"
          rx="9"
          ry="14"
          transform={`rotate(${deg})`}
          fill="#f5e9dc"
          stroke="#a97d5a"
          strokeWidth="0.8"
          opacity="0.92"
        />
      ))}
      <circle r="7" fill="#7c4e2d" opacity="0.85" />
    </g>
    {/* Small Flower 3 */}
    <g transform="translate(106, 36)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-11"
          rx="6.5"
          ry="10"
          transform={`rotate(${deg})`}
          fill="#eedbcb"
          stroke="#a97d5a"
          strokeWidth="0.7"
          opacity="0.9"
        />
      ))}
      <circle r="4.5" fill="#8b5a34" opacity="0.8" />
    </g>
  </svg>
);

/* Ornamental Filigree Divider */
const FiligreeDivider = ({ maxWidth = "100%" }) => (
  <div className="saga-filigree" style={{ maxWidth }}>
    <span className="saga-filigree-line" />
    <svg width="26" height="14" viewBox="0 0 26 14" fill="none">
      <path
        d="M1 7 L7 2 L13 7 L19 2 L25 7 L19 12 L13 7 L7 12 Z"
        stroke="#7a4c28"
        strokeWidth="1"
        fill="none"
      />
      <circle cx="13" cy="7" r="2" fill="#5c3114" />
    </svg>
    <span className="saga-filigree-line" />
  </div>
);

/* Custom Line Icons matching template */
const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#5c3114">
    <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z" />
  </svg>
);

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#5c3114">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z" />
  </svg>
);

const ReceiptCircleIcon = () => (
  <span className="saga-icon-circle">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#5c3114"
      strokeWidth="2"
    >
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <line x1="8" y1="8" x2="16" y2="8" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="8" y1="16" x2="13" y2="16" />
    </svg>
  </span>
);

const CalendarCircleIcon = () => (
  <span className="saga-icon-circle">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#5c3114"
      strokeWidth="2"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
    </svg>
  </span>
);

const ClockCircleIcon = () => (
  <span className="saga-icon-circle">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#5c3114"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  </span>
);

const SewingMachineIcon = () => (
  <svg
    width="36"
    height="30"
    viewBox="0 0 48 40"
    fill="none"
    stroke="#5c3114"
    strokeWidth="2"
  >
    <rect x="4" y="30" width="40" height="5" rx="2" fill="#5c3114" />
    <path d="M36 30 V12 H16 C12 12 10 14 10 18 V22" />
    <rect x="8" y="18" width="6" height="8" rx="1" fill="#fff" />
    <line x1="11" y1="26" x2="11" y2="30" />
    <circle cx="36" cy="16" r="4" fill="#fff" />
    <circle cx="42" cy="18" r="3" />
    <line x1="22" y1="12" x2="22" y2="8" />
    <line x1="19" y1="8" x2="25" y2="8" />
  </svg>
);

const DressFormIcon = () => (
  <svg width="26" height="38" viewBox="0 0 32 48" fill="#5c3114">
    <rect x="13" y="3" width="6" height="5" rx="2" />
    <path d="M10 9 C10 9 7 13 8 18 C9 21 11 23 11 25 C11 27 8 31 8 35 H24 C24 31 21 27 21 25 C21 23 23 21 24 18 C25 13 22 9 22 9 H10 Z" />
    <rect x="15" y="35" width="2" height="9" />
    <path
      d="M10 45 L16 42 L22 45"
      stroke="#5c3114"
      strokeWidth="2"
      fill="none"
    />
  </svg>
);

const SpoolIcon = () => (
  <svg
    width="26"
    height="34"
    viewBox="0 0 32 42"
    fill="none"
    stroke="#5c3114"
    strokeWidth="1.8"
  >
    <ellipse cx="16" cy="7" rx="10" ry="3.5" fill="#fffdfb" />
    <ellipse cx="16" cy="34" rx="10" ry="3.5" fill="#fffdfb" />
    <rect x="8" y="7" width="16" height="27" fill="#fffdfb" />
    {[11, 15, 19, 23, 27, 31].map((y) => (
      <line key={y} x1="8" y1={y} x2="24" y2={y} strokeWidth="1.2" />
    ))}
  </svg>
);

export default function InvoiceGeneratorAdmin({ orders = [] }) {
  const printRef = useRef(null);

  const [invoiceNo, setInvoiceNo] = useState(() =>
    formatInvoiceNumber(getNextInvoiceSeq()),
  );
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split("T")[0];
  });
  const [customerName, setCustomerName] = useState("Kiran");
  const [customerPhone, setCustomerPhone] = useState("+91 9000 341 857");
  const [customerCity, setCustomerCity] = useState("Hyderabad");
  const [advancePaid, setAdvancePaid] = useState(50000);
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [downloadingImg, setDownloadingImg] = useState(false);

  const subtotal = items.reduce(
    (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0),
    0,
  );
  const balanceDue = Math.max(0, subtotal - (Number(advancePaid) || 0));

  const incrementInvoiceSeq = () => {
    const match = String(invoiceNo).match(/(\d+)\s*$/);
    if (match) {
      const usedSeq = parseInt(match[1], 10);
      const saved =
        parseInt(localStorage.getItem(INVOICE_SEQ_KEY), 10) ||
        DEFAULT_START_SEQ;
      if (usedSeq > saved) {
        localStorage.setItem(INVOICE_SEQ_KEY, String(usedSeq));
      }
      setInvoiceNo(formatInvoiceNumber(Math.max(usedSeq, saved) + 1));
    }
  };

  const handlePrint = () => {
    window.print();
    incrementInvoiceSeq();
  };

  const handleDownloadImage = async () => {
    if (!printRef.current) return;
    setDownloadingImg(true);
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2, // High-resolution PNG
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      const safeFileName = (invoiceNo || "SAGA-Invoice").replace(
        /[\/\\:*?"<>|]/g,
        "-",
      );
      link.download = `${safeFileName}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      incrementInvoiceSeq();
    } catch (err) {
      console.error("Failed to export invoice image:", err);
    } finally {
      setDownloadingImg(false);
    }
  };

  const handleLoadFromOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    setInvoiceNo(`SAGA/${order.orderNumber?.replace("SAGA-", "") || "101"}`);
    setCustomerName(order.user?.name || "");
    setCustomerPhone(order.user?.phone || "");
    setCustomerCity("Hyderabad");
    setAdvancePaid(
      order.paymentStatus === "PAID"
        ? Number(order.totalAmount) || 0
        : Number(order.advanceAmount) || 0,
    );

    const mapped = (order.items || []).map((it, idx) => ({
      id: Date.now() + idx,
      description: it.product?.name || "Custom Outfit",
      note:
        it.measurementSnapshot?.fabricSource === "CUSTOMER_FABRIC"
          ? "(Own Fabric + Stitching)"
          : "(Fabric + Stitching)",
      qty: Number(it.quantity) || 1,
      rate: Number(it.price) || 0,
    }));
    if (mapped.length > 0) setItems(mapped);
  };

  const updateItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    );
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), description: "", note: "", qty: 1, rate: 0 },
    ]);
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <div className="saga-invoice-workspace">
      {/* LEFT: Admin Editor (hidden when printing) */}
      <div className="saga-invoice-form no-print">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "14px",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <h3 style={{ margin: 0, color: "var(--emerald-primary)" }}>
            Generate Invoice
          </h3>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={handleDownloadImage}
              disabled={downloadingImg}
              style={{ padding: "8px 14px" }}
            >
              {downloadingImg ? "Saving..." : "Download Image"}
            </button>
            <button
              type="button"
              className="btn-gold"
              onClick={handlePrint}
              style={{ padding: "8px 14px" }}
            >
              Print / Download PDF
            </button>
          </div>
        </div>

        {orders.length > 0 && (
          <div className="input-group">
            <label>Auto-fill from Online Order (Optional)</label>
            <select
              defaultValue=""
              onChange={(e) => handleLoadFromOrder(e.target.value)}
            >
              <option value="">-- Select an order --</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} — {o.user?.name} (₹{o.totalAmount})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="measure-grid">
          <div className="input-group">
            <label>Invoice No.</label>
            <input
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="measure-grid">
          <div className="input-group">
            <label>Customer Name</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>Phone</label>
            <input
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>City / Address</label>
            <input
              value={customerCity}
              onChange={(e) => setCustomerCity(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: "10px", marginBottom: "10px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <strong style={{ fontSize: "0.9rem" }}>Line Items</strong>
            <button
              type="button"
              className="btn-primary"
              onClick={addItem}
              style={{ padding: "5px 12px", fontSize: "0.8rem" }}
            >
              + Add Item
            </button>
          </div>

          {items.map((it, idx) => (
            <div key={it.id} className="saga-item-editor">
              <span className="saga-item-sr">{idx + 1}.</span>
              <div className="saga-item-fields">
                <input
                  placeholder="Description (e.g., Lehanga)"
                  value={it.description}
                  onChange={(e) =>
                    updateItem(it.id, "description", e.target.value)
                  }
                />
                <input
                  placeholder="Sub-note (e.g., Fabric + Hand work + stitching)"
                  value={it.note}
                  onChange={(e) => updateItem(it.id, "note", e.target.value)}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={it.qty}
                    onChange={(e) => updateItem(it.id, "qty", e.target.value)}
                    style={{ width: "70px" }}
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Rate (₹)"
                    value={it.rate}
                    onChange={(e) => updateItem(it.id, "rate", e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => removeItem(it.id)}
                    style={{ padding: "6px 10px" }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="input-group" style={{ maxWidth: "220px" }}>
          <label>Advance Paid (₹)</label>
          <input
            type="number"
            min="0"
            value={advancePaid}
            onChange={(e) => setAdvancePaid(e.target.value)}
          />
        </div>
      </div>

      {/* RIGHT: Exact SAGA Boutique Invoice Sheet */}
      <div
        className={`saga-invoice-sheet ${items.length > 8 ? "saga-compact" : ""}`}
        ref={printRef}
      >
        <FloralCorner className="saga-floral-top" />
        <FloralCorner className="saga-floral-bottom" />

        <div className="saga-inv-content">
          {/* Header */}
          <div className="saga-inv-header">
            <div className="saga-inv-brand">
              <img
                src="/sagalogo.jpg"
                alt="SAGA Boutique"
                className="saga-inv-logo"
              />
              <div className="saga-inv-subbrand">
                <span className="saga-line" />
                <span className="saga-boutiqe-text">BOUTIQE</span>
                <span className="saga-line" />
              </div>
              <div
                className="saga-diamond-divider"
                style={{ maxWidth: "260px" }}
              >
                <span className="saga-thin-line" />
                <span className="saga-diamond" />
                <span className="saga-thin-line" />
              </div>
            </div>

            <div className="saga-inv-title-wrap">
              <h1 className="saga-inv-title">INVOICE</h1>
              <FiligreeDivider maxWidth="190px" />
            </div>
          </div>

          {/* Billed To & Meta */}
          <div className="saga-inv-meta-row">
            <div className="saga-inv-billed">
              <div className="saga-inv-label">BILLED TO</div>
              <div className="saga-inv-customer">{customerName || "—"}</div>
              <div className="saga-inv-contact">
                <PhoneIcon /> <span>{customerPhone || "—"}</span>
              </div>
              <div className="saga-inv-contact">
                <PinIcon /> <span>{customerCity || "—"}</span>
              </div>
            </div>

            <div className="saga-inv-vline" />

            <div className="saga-inv-meta">
              <div className="saga-inv-meta-item">
                <ReceiptCircleIcon />
                <span className="saga-inv-meta-key">Invoice No.</span>
                <span className="saga-inv-meta-val">{invoiceNo}</span>
              </div>
              <div className="saga-inv-meta-item">
                <CalendarCircleIcon />
                <span className="saga-inv-meta-key">Date</span>
                <span className="saga-inv-meta-val">
                  {formatPrettyDate(date)}
                </span>
              </div>
              <div className="saga-inv-meta-item">
                <ClockCircleIcon />
                <span className="saga-inv-meta-key">Due Date</span>
                <span className="saga-inv-meta-val">
                  {formatPrettyDate(dueDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Rounded Bordered Items Table */}
          <div className="saga-inv-table-wrap">
            <table className="saga-inv-table">
              <thead>
                <tr>
                  <th style={{ width: "80px" }}>SR. NO.</th>
                  <th style={{ textAlign: "left" }}>DESCRIPTION</th>
                  <th style={{ width: "68px" }}>QTY.</th>
                  <th style={{ width: "120px" }}>RATE (₹)</th>
                  <th style={{ width: "130px" }}>AMOUNT (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => {
                  const amount = (Number(it.qty) || 0) * (Number(it.rate) || 0);
                  return (
                    <tr key={it.id}>
                      <td style={{ textAlign: "center" }}>{idx + 1}</td>
                      <td>
                        <div className="saga-inv-desc">{it.description}</div>
                        {it.note && (
                          <div className="saga-inv-note">{it.note}</div>
                        )}
                      </td>
                      <td style={{ textAlign: "center" }}>{it.qty}</td>
                      <td style={{ textAlign: "right" }}>
                        {formatINR(it.rate)}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {formatINR(amount)}
                      </td>
                    </tr>
                  );
                })}

                {/* Pad with empty rows so the invoice always looks full & balanced */}
                {Array.from({ length: Math.max(0, 7 - items.length) }).map(
                  (_, emptyIdx) => (
                    <tr
                      key={`empty-${emptyIdx}`}
                      className="saga-inv-empty-row"
                    >
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          {/* Keeps Thank You, Totals, Taglines & Footer together on print */}
          <div className="saga-inv-keep-together">
            {/* Thank You & Totals */}
            <div className="saga-inv-bottom">
              <div className="saga-inv-thanks">
                <div className="saga-inv-script">Thank You ♡</div>
                <FiligreeDivider maxWidth="190px" />
                <p className="saga-inv-thanks-sub">
                  FOR CHOOSING SAGA BOUTIQE.
                  <br />
                  WE TRULY APPRECIATE YOUR TRUST
                  <br />
                  AND SUPPORT.
                </p>
              </div>

              <div className="saga-inv-totals">
                <div className="saga-inv-total-row">
                  <span>SUBTOTAL</span>
                  <span>₹ {formatINR(subtotal)}</span>
                </div>
                <div className="saga-inv-total-row">
                  <span>ADVANCE PAID</span>
                  <span>₹ {formatINR(advancePaid)}</span>
                </div>
                <div className="saga-inv-total-row saga-inv-balance">
                  <span>BALANCE</span>
                  <span>₹ {formatINR(balanceDue)}</span>
                </div>
              </div>
            </div>

            {/* Taglines Strip */}
            <div className="saga-inv-taglines">
              <div className="saga-inv-tagline-item">
                <SewingMachineIcon />
                <span>
                  TAILORED WITH CARE,
                  <br />
                  MADE JUST FOR YOU.
                </span>
              </div>
              <div className="saga-inv-tagline-div" />
              <DressFormIcon />
              <div className="saga-inv-tagline-div" />
              <div className="saga-inv-tagline-item">
                <SpoolIcon />
                <span>
                  STITCHING DREAMS,
                  <br />
                  CREATING ELEGANCE.
                </span>
              </div>
            </div>

            {/* Footer Bar */}
            <div className="saga-inv-footer">
              <span className="saga-footer-line" />
              <span className="saga-footer-text">
                Thank you for being a part of the SAGA family. ♥
              </span>
              <span className="saga-footer-line" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
