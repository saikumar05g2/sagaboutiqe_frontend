import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MeasurementForm from "../components/MeasurementForm";
import BoutiqueDatePicker from "../components/BoutiqueDatePicker";
import { useFeedback } from "../components/FeedbackContext";
import { storeApi } from "../api/storeApi";
import "../styles/MeasurementForm.css";
import "../styles/CartAndGallery.css";

const SIZE_OPTIONS = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  "CUSTOMISED",
  "ONLINE_CONSULTATION",
];

const SIZE_CHART_DATA = [
  { size: "S", bust: '34"', waist: '28"', hip: '37"', shoulder: '14"' },
  { size: "M", bust: '36"', waist: '30"', hip: '39"', shoulder: '14.5"' },
  { size: "L", bust: '38"', waist: '32"', hip: '41"', shoulder: '15"' },
  { size: "XL", bust: '40"', waist: '34"', hip: '43"', shoulder: '15.5"' },
  { size: "XXL", bust: '42"', waist: '36"', hip: '45"', shoulder: '16"' },
  { size: "XXXL", bust: '44"', waist: '38"', hip: '47"', shoulder: '16.5"' },
];

const FRONT_NECK_OPTIONS = [
  { id: "Round Neck", label: "Round", path: "M 18 14 C 20 34, 40 34, 42 14" },
  { id: "V-Neck", label: "V-Neck", path: "M 18 14 L 30 38 L 42 14" },
  {
    id: "Sweetheart Neck",
    label: "Sweetheart",
    path: "M 16 14 C 18 28, 26 24, 30 32 C 34 24, 42 28, 44 14",
  },
  { id: "Boat Neck", label: "Boat Neck", path: "M 10 18 Q 30 28 50 18" },
  {
    id: "Square Neck",
    label: "Square",
    path: "M 18 14 L 18 32 L 42 32 L 42 14",
  },
  {
    id: "High / Collar Neck",
    label: "Collar / High",
    path: "M 20 14 L 22 20 C 26 24, 34 24, 38 20 L 40 14 M 22 14 Q 30 10 38 14",
  },
  { id: "Custom", label: "Custom", path: "M 20 26 L 40 26 M 30 16 L 30 36" },
];

const BACK_NECK_OPTIONS = [
  {
    id: "Full Top (Closed Back)",
    label: "Full Top",
    path: "M 18 14 Q 30 20 42 14",
  },
  {
    id: "Deep Round",
    label: "Deep Round",
    path: "M 18 14 C 18 44, 42 44, 42 14",
  },
  {
    id: "Deep U-Back",
    label: "Deep U",
    path: "M 18 14 L 18 34 C 18 48, 42 48, 42 34 L 42 14",
  },
  {
    id: "Keyhole Back",
    label: "Keyhole",
    path: "M 20 14 Q 30 18 40 14 M 30 21 C 22 24, 22 40, 30 43 C 38 40, 38 24, 30 21 Z",
  },
  {
    id: "Tie-Back / Dori",
    label: "Tie / Dori",
    path: "M 18 14 C 18 42, 42 42, 42 14 M 19 20 L 41 20 M 30 20 L 26 27 M 30 20 L 34 27",
  },
  {
    id: "Corset / Criss-Cross",
    label: "Corset Back",
    path: "M 18 14 L 22 44 M 42 14 L 38 44 M 20 20 L 40 28 M 40 20 L 20 28 M 21 30 L 39 38 M 39 30 L 21 38",
  },
  {
    id: "Potli / Button Back",
    label: "Potli Button",
    path: "M 20 14 Q 30 18 40 14 M 30 18 L 30 44",
    dots: [23, 29, 35, 41],
  },
  { id: "Custom", label: "Custom", path: "M 20 26 L 40 26 M 30 16 L 30 36" },
];

function NecklineIcon({ path, dots, active }) {
  return (
    <svg
      width="44"
      height="38"
      viewBox="0 0 60 50"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto 4px auto" }}
    >
      <path
        d="M 8 18 L 18 14 L 42 14 L 52 18 L 54 46 L 6 46 Z"
        stroke={active ? "rgba(255,255,255,0.28)" : "#e5e0d8"}
        strokeWidth="1.5"
        fill={active ? "rgba(255,255,255,0.06)" : "#ffffff"}
      />
      <path
        d={path}
        stroke={active ? "#ffffff" : "#1b4332"}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dots?.map((cy) => (
        <circle
          key={cy}
          cx="30"
          cy={cy}
          r="1.8"
          fill={active ? "#ffffff" : "#c5a059"}
        />
      ))}
    </svg>
  );
}

export default function CustomizeOrderPage({ onAddToCart }) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { showSnackbar } = useFeedback();
  const product = state?.product;

  const [activeImage, setActiveImage] = useState(0);
  const [fabricSource, setFabricSource] = useState("SAGA_FABRIC");
  const [fabricHandover, setFabricHandover] = useState("STUDIO_DROPOFF");
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState("Royal Emerald");
  const [measurementPayload, setMeasurementPayload] = useState({});
  const [showSizeChart, setShowSizeChart] = useState(false);

  // Neck Type State
  const [frontNeck, setFrontNeck] = useState("Round Neck");
  const [frontNeckCustom, setFrontNeckCustom] = useState("");
  const [backNeck, setBackNeck] = useState("Full Top (Closed Back)");
  const [backNeckCustom, setBackNeckCustom] = useState("");

  // Online Measurement Consultation state
  const [needsConsultation, setNeedsConsultation] = useState(true);
  const [consultationDate, setConsultationDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    if (selectedSize !== "ONLINE_CONSULTATION" || !needsConsultation) return;

    setLoadingSlots(true);
    setSelectedSlot(null);
    storeApi
      .getAvailableConsultationSlots(consultationDate)
      .then((res) => setAvailableSlots(res.data.data || []))
      .catch(() => {
        setAvailableSlots([]);
        showSnackbar("Could not load available consultation slots.", "error");
      })
      .finally(() => setLoadingSlots(false));
  }, [selectedSize, needsConsultation, consultationDate, showSnackbar]);

  if (!product) {
    return (
      <div className="container">
        <div className="empty-state">
          Please select an outfit from New Arrivals first.
        </div>
      </div>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : ["https://placehold.co/500x600/F0ECE3/1E1E1E?text=SAGA+Boutique"];

  const isMen = ["BLAZER", "SHIRT", "PANT"].includes(product.category);
  const isCustomerFabric = fabricSource === "CUSTOMER_FABRIC";
  const hasFabricPrice = product.showPrice !== false && product.basePrice > 0;
  const isQuoteFlow = product.showPrice === false || isCustomerFabric;

  const resolvedFrontNeck =
    frontNeck === "Custom"
      ? frontNeckCustom.trim() || "Custom Front Neck"
      : frontNeck;
  const resolvedBackNeck =
    backNeck === "Custom"
      ? backNeckCustom.trim() || "Custom Back Neck"
      : backNeck;

  const handleAdd = async (e) => {
    e.preventDefault();

    if (
      selectedSize === "CUSTOMISED" &&
      (!measurementPayload.measurements ||
        Object.keys(measurementPayload.measurements).length === 0)
    ) {
      showSnackbar(
        "Please enter your custom body measurements before adding to cart.",
        "error",
      );
      return;
    }

    if (
      selectedSize === "ONLINE_CONSULTATION" &&
      needsConsultation &&
      !selectedSlot
    ) {
      showSnackbar(
        "Please select an available video consultation slot.",
        "error",
      );
      return;
    }

    if (
      selectedSize === "ONLINE_CONSULTATION" &&
      needsConsultation &&
      selectedSlot
    ) {
      try {
        await storeApi.bookConsultationSlot(
          selectedSlot.id,
          `Measurement consultation for ${product.name} | Front: ${resolvedFrontNeck}, Back: ${resolvedBackNeck}`,
        );
      } catch (err) {
        showSnackbar(
          err.response?.data?.message ||
            "Could not book that slot. Please try another.",
          "error",
        );
        return;
      }
    }

    const neckNote = !isMen
      ? `Neck Design — Front: ${resolvedFrontNeck}, Back: ${resolvedBackNeck}`
      : "";
    const combinedNotes = [neckNote, measurementPayload.stitchingNotes || ""]
      .filter(Boolean)
      .join(" | ");

    const neckSnapshot = !isMen
      ? { frontNeck: resolvedFrontNeck, backNeck: resolvedBackNeck }
      : {};

    onAddToCart({
      cartItemId: `${product.id}_${fabricSource}_${Date.now()}`,
      product,
      quantity: Number(quantity),
      fabricSource,
      fabricHandover: isCustomerFabric ? fabricHandover : "",
      selectedSize,
      selectedColor: color,
      frontNeck: !isMen ? resolvedFrontNeck : "",
      backNeck: !isMen ? resolvedBackNeck : "",
      measurementSnapshot:
        selectedSize === "CUSTOMISED"
          ? { ...measurementPayload, ...neckSnapshot }
          : selectedSize === "ONLINE_CONSULTATION" && selectedSlot
            ? {
                ...neckSnapshot,
                consultationSlotId: selectedSlot.id,
                consultationDate: selectedSlot.date,
                consultationTimeSlot: selectedSlot.timeSlot,
              }
            : Object.keys(neckSnapshot).length > 0
              ? neckSnapshot
              : null,
      stitchingNotes: combinedNotes,
    });

    showSnackbar(
      `${product.name} (${isCustomerFabric ? "Own Fabric" : "SAGA Fabric"}) added to your bag!`,
      "success",
    );
    navigate("/cart");
  };

  return (
    <div className="container">
      <div className="product-detail-layout">
        <div className="gallery-left-column">
          <div className="gallery-vertical-thumbs">
            {images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`${product.name} view ${idx + 1}`}
                className={`gallery-thumb ${activeImage === idx ? "active" : ""}`}
                onMouseEnter={() => setActiveImage(idx)}
                onClick={() => setActiveImage(idx)}
              />
            ))}
          </div>

          <div className="gallery-main-stage">
            <img
              className="gallery-main-img"
              src={images[activeImage]}
              alt={product.name}
            />
          </div>
        </div>

        <div className="product-right-column">
          <span className="detail-category-badge">
            {product.category} • SAGA Bespoke Collection
          </span>
          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-price-row">
            {isCustomerFabric ? (
              <span
                className="detail-price"
                style={{ fontSize: "1.05rem", color: "#92400E" }}
              >
                Own Fabric — Stitching price quoted after customisation
              </span>
            ) : hasFabricPrice ? (
              <span className="detail-price">
                ₹{product.basePrice}{" "}
                <small
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    color: "var(--text-muted)",
                  }}
                >
                  (Fabric) + Stitching quoted after customisation
                </small>
              </span>
            ) : (
              <span
                className="detail-price"
                style={{ fontSize: "1.05rem", color: "#92400E" }}
              >
                Price depends on the model (shared after customisation)
              </span>
            )}
            <span className="detail-stock-pill">
              In Stock ({product.stockQuantity} available)
            </span>
          </div>

          <p className="detail-description">
            {product.description ||
              "Crafted with premium boutique fabric and hand-finished detailing. Available in standard sizes or custom-tailored to your exact body measurements."}
          </p>

          <form onSubmit={handleAdd}>
            {/* Fabric Source Selector */}
            <label
              style={{
                fontWeight: 700,
                fontSize: "0.92rem",
                display: "block",
                marginBottom: "8px",
              }}
            >
              Fabric Option:
            </label>
            <div className="size-selector" style={{ marginBottom: "14px" }}>
              <button
                type="button"
                className={`size-btn ${fabricSource === "SAGA_FABRIC" ? "active" : ""}`}
                onClick={() => setFabricSource("SAGA_FABRIC")}
              >
                Buy Fabric from SAGA
              </button>
              <button
                type="button"
                className={`size-btn ${fabricSource === "CUSTOMER_FABRIC" ? "active" : ""}`}
                onClick={() => setFabricSource("CUSTOMER_FABRIC")}
              >
                I&apos;ll Provide My Own Fabric
              </button>
            </div>

            {isCustomerFabric && (
              <div className="input-group" style={{ marginBottom: "16px" }}>
                <label>How will you send your fabric?</label>
                <select
                  value={fabricHandover}
                  onChange={(e) => setFabricHandover(e.target.value)}
                >
                  <option value="STUDIO_DROPOFF">
                    Drop off at Manikonda Studio (Hyderabad)
                  </option>
                  <option value="HOME_VISIT_PICKUP">
                    Hand over during Home Measurement Visit (Hyderabad)
                  </option>
                  <option value="COURIER">Courier to SAGA Boutique</option>
                </select>
              </div>
            )}

            {/* Neck Type Selector (Front & Back) */}
            {!isMen && (
              <div
                style={{
                  marginBottom: "18px",
                  padding: "16px",
                  borderRadius: "12px",
                  backgroundColor: "var(--bg-ivory, #faf8f5)",
                  border: "1px solid var(--border)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "6px",
                    marginBottom: "12px",
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: "0.94rem" }}>
                    Neck Type Customisation
                  </span>
                  <span
                    style={{
                      fontSize: "0.76rem",
                      fontWeight: 600,
                      color: "var(--emerald-primary)",
                      backgroundColor: "#e7f3ee",
                      padding: "3px 9px",
                      borderRadius: "999px",
                    }}
                  >
                    {resolvedFrontNeck} • {resolvedBackNeck}
                  </span>
                </div>

                {/* Front Neck */}
                <label
                  style={{
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                    color: "var(--text-muted)",
                    display: "block",
                    marginBottom: "8px",
                  }}
                >
                  Front Neck Design
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))",
                    gap: "8px",
                    marginBottom: frontNeck === "Custom" ? "10px" : "16px",
                  }}
                >
                  {FRONT_NECK_OPTIONS.map((opt) => {
                    const active = frontNeck === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFrontNeck(opt.id)}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "10px",
                          border: active
                            ? "1.5px solid var(--emerald-primary)"
                            : "1px solid var(--border)",
                          backgroundColor: active
                            ? "var(--emerald-primary)"
                            : "var(--bg-card, #ffffff)",
                          color: active ? "#ffffff" : "var(--text-charcoal)",
                          cursor: "pointer",
                          textAlign: "center",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <NecklineIcon path={opt.path} active={active} />
                        <span
                          style={{
                            fontSize: "0.74rem",
                            fontWeight: 700,
                            lineHeight: 1.2,
                            display: "block",
                          }}
                        >
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {frontNeck === "Custom" && (
                  <div className="input-group" style={{ marginBottom: "16px" }}>
                    <input
                      type="text"
                      placeholder="Describe your front neck style (e.g., Princess cut sweetheart with piping)"
                      value={frontNeckCustom}
                      onChange={(e) => setFrontNeckCustom(e.target.value)}
                    />
                  </div>
                )}

                {/* Back Neck */}
                <label
                  style={{
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                    color: "var(--text-muted)",
                    display: "block",
                    marginBottom: "8px",
                  }}
                >
                  Back Neck Design
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))",
                    gap: "8px",
                    marginBottom: backNeck === "Custom" ? "10px" : 0,
                  }}
                >
                  {BACK_NECK_OPTIONS.map((opt) => {
                    const active = backNeck === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBackNeck(opt.id)}
                        style={{
                          padding: "8px 6px",
                          borderRadius: "10px",
                          border: active
                            ? "1.5px solid var(--emerald-primary)"
                            : "1px solid var(--border)",
                          backgroundColor: active
                            ? "var(--emerald-primary)"
                            : "var(--bg-card, #ffffff)",
                          color: active ? "#ffffff" : "var(--text-charcoal)",
                          cursor: "pointer",
                          textAlign: "center",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <NecklineIcon
                          path={opt.path}
                          dots={opt.dots}
                          active={active}
                        />
                        <span
                          style={{
                            fontSize: "0.74rem",
                            fontWeight: 700,
                            lineHeight: 1.2,
                            display: "block",
                          }}
                        >
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {backNeck === "Custom" && (
                  <div className="input-group" style={{ marginBottom: 0 }}>
                    <input
                      type="text"
                      placeholder="Describe your back neck style (e.g., Leaf cutout with tassels)"
                      value={backNeckCustom}
                      onChange={(e) => setBackNeckCustom(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Select Size Header + Size Chart Link */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "8px",
              }}
            >
              <label style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                Select Size:
              </label>
              <button
                type="button"
                onClick={() => setShowSizeChart(true)}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: "var(--emerald-primary, #1b4332)",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                Size Chart
              </button>
            </div>

            <div className="size-selector" style={{ flexWrap: "wrap" }}>
              {SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`size-btn ${selectedSize === sz ? "active" : ""}`}
                  onClick={() => {
                    setSelectedSize(sz);
                    if (sz === "ONLINE_CONSULTATION") {
                      setNeedsConsultation(true);
                    }
                  }}
                >
                  {sz === "CUSTOMISED"
                    ? "Customised Size"
                    : sz === "ONLINE_CONSULTATION"
                      ? "Online Measurement Consultation"
                      : sz}
                </button>
              ))}
            </div>

            {/* Online Measurement Consultation Panel */}
            {selectedSize === "ONLINE_CONSULTATION" && (
              <div
                style={{
                  marginBottom: "16px",
                  padding: "14px",
                  borderRadius: "10px",
                  backgroundColor: "var(--bg-page, #FAF8F5)",
                  border: "1px solid var(--border)",
                }}
              >
                <label
                  style={{
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    display: "block",
                    marginBottom: "8px",
                  }}
                >
                  Do you need an online video measurement consultation?
                </label>
                <div className="size-selector" style={{ marginBottom: "12px" }}>
                  <button
                    type="button"
                    className={`size-btn ${needsConsultation ? "active" : ""}`}
                    onClick={() => setNeedsConsultation(true)}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className={`size-btn ${!needsConsultation ? "active" : ""}`}
                    onClick={() => {
                      setNeedsConsultation(false);
                      setSelectedSlot(null);
                    }}
                  >
                    No
                  </button>
                </div>

                {needsConsultation && (
                  <>
                    <BoutiqueDatePicker
                      value={consultationDate}
                      minDate={new Date().toISOString().split("T")[0]}
                      onChange={(iso) => setConsultationDate(iso)}
                    />

                    <label
                      style={{
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        display: "block",
                        marginBottom: "8px",
                      }}
                    >
                      Available Slots:
                    </label>
                    {loadingSlots ? (
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        Loading available slots...
                      </p>
                    ) : availableSlots.length === 0 ? (
                      <p style={{ fontSize: "0.85rem", color: "#92400E" }}>
                        No open slots for {consultationDate}. Please choose
                        another date.
                      </p>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "8px",
                        }}
                      >
                        {availableSlots.map((slot) => {
                          const isActive = selectedSlot?.id === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              className={`size-btn ${isActive ? "active" : ""}`}
                              onClick={() => setSelectedSlot(slot)}
                            >
                              {slot.timeSlot}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="options-two-col">
              <div className="input-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={product.stockQuantity}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Fabric Color / Shade Preference</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  required
                />
              </div>
            </div>

            {selectedSize === "CUSTOMISED" && (
              <MeasurementForm
                gender={isMen ? "MEN" : "WOMEN"}
                onChange={setMeasurementPayload}
              />
            )}

            <button
              type="submit"
              className="btn-gold"
              style={{
                width: "100%",
                padding: "14px",
                fontSize: "1rem",
                marginTop: "10px",
              }}
            >
              {isCustomerFabric
                ? "Request Stitching Quote & Add to Cart"
                : isQuoteFlow
                  ? "Request Customisation Quote & Add to Cart"
                  : `Add to Cart — ₹${product.basePrice * quantity} (Fabric)`}
            </button>
          </form>
        </div>
      </div>

      {/* Size Chart Popup Modal */}
      {showSizeChart && (
        <div
          onClick={() => setShowSizeChart(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1300,
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#faf8f5",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "540px",
              padding: "24px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.28)",
              border: "1px solid #e5e0d8",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: "#c5a059",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  SAGA Boutique
                </span>
                <h3 style={{ margin: "2px 0 0 0", color: "#1b4332" }}>
                  Standard Size Chart (Inches)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSizeChart(false)}
                aria-label="Close size chart"
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "1.3rem",
                  cursor: "pointer",
                  color: "#4b5563",
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  backgroundColor: "#ffffff",
                  borderRadius: "10px",
                  overflow: "hidden",
                  border: "1px solid #e5e0d8",
                  fontSize: "0.88rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: "#1b4332",
                      color: "#ffffff",
                      textAlign: "left",
                    }}
                  >
                    <th style={{ padding: "10px 12px" }}>Size</th>
                    <th style={{ padding: "10px 12px" }}>Bust</th>
                    <th style={{ padding: "10px 12px" }}>Waist</th>
                    <th style={{ padding: "10px 12px" }}>Hip</th>
                    <th style={{ padding: "10px 12px" }}>Shoulder</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART_DATA.map((row) => {
                    const isSelected = selectedSize === row.size;
                    return (
                      <tr
                        key={row.size}
                        onClick={() => {
                          setSelectedSize(row.size);
                          setShowSizeChart(false);
                        }}
                        title={`Click to select size ${row.size}`}
                        style={{
                          cursor: "pointer",
                          backgroundColor: isSelected ? "#e7f3ee" : "#ffffff",
                          borderTop: "1px solid #f0ece3",
                          fontWeight: isSelected ? 700 : 500,
                        }}
                      >
                        <td
                          style={{
                            padding: "10px 12px",
                            fontWeight: 700,
                            color: "#1b4332",
                          }}
                        >
                          {row.size}
                        </td>
                        <td style={{ padding: "10px 12px" }}>{row.bust}</td>
                        <td style={{ padding: "10px 12px" }}>{row.waist}</td>
                        <td style={{ padding: "10px 12px" }}>{row.hip}</td>
                        <td style={{ padding: "10px 12px" }}>{row.shoulder}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p
              style={{
                fontSize: "0.78rem",
                color: "#6b7280",
                margin: "12px 0 16px 0",
              }}
            >
              Tap any row to select that size. For a tailored fit between sizes,
              choose <strong>Customised Size</strong>.
            </p>

            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowSizeChart(false)}
              style={{ width: "100%", padding: "10px" }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
