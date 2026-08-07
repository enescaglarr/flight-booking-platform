// Mirrors the server-side pricing in Backend/ApiManager/routes/generalRoutes/bookTicket.js
// The backend is authoritative; this is only used for live estimates shown before submitting.

export const RATE_PER_KM = 0.35;
export const BUSINESS_MULTIPLIER = 2.2;
export const BAGGAGE_FEE_PER_BAG = 150;
export const MAX_EXTRA_BAGGAGE = 3; // matches real airlines' online checked-bag caps (e.g. American Airlines)
export const SEAT_TYPE_FEES = { window: 150, aisle: 100, middle: 50 };
export const WINDOW_AISLE_ROWS = {
  A: "window",
  F: "window",
  C: "aisle",
  D: "aisle",
  B: "middle",
  E: "middle",
};
export const EXIT_ROWS = [1, 6];
export const EXIT_ROW_FEE = 150;

export function baseFareFor(distance, isBusiness) {
  if (!distance) return null;
  return Math.round(distance * RATE_PER_KM * (isBusiness ? BUSINESS_MULTIPLIER : 1));
}

export function seatFeeFor(selectedSeat) {
  if (!selectedSeat) return 0;
  const match = selectedSeat.match(/^(\d+)([A-Za-z])$/);
  if (!match) return 0;
  const seatNumber = parseInt(match[1]);
  const seatLetter = match[2].toUpperCase();
  let fee = SEAT_TYPE_FEES[WINDOW_AISLE_ROWS[seatLetter]] || 0;
  if (EXIT_ROWS.includes(seatNumber)) fee += EXIT_ROW_FEE;
  return fee;
}

export function priceBreakdown({ distance, isBusiness, selectedSeat, extraBaggage }) {
  const baseFare = baseFareFor(distance, isBusiness);
  if (baseFare == null) return null;
  const baggageFee = (extraBaggage || 0) * BAGGAGE_FEE_PER_BAG;
  const seatFee = seatFeeFor(selectedSeat);
  return {
    baseFare,
    baggageFee,
    seatFee,
    total: Math.round(baseFare + baggageFee + seatFee),
  };
}
