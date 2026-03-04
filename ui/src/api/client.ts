import type { Address, Skip } from "../types";

const BASE = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export async function lookupPostcode(postcode: string) {
  return request<{ postcode: string; addresses: Address[] }>("/postcode/lookup", {
    method: "POST",
    body: JSON.stringify({ postcode }),
  });
}

export async function submitWasteTypes(data: {
  heavyWaste: boolean;
  plasterboard: boolean;
  plasterboardOption: string | null;
}) {
  return request<{ ok: boolean }>("/waste-types", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function fetchSkips(postcode: string, heavyWaste: boolean) {
  const params = new URLSearchParams({
    postcode: postcode.replace(/\s/g, ""),
    heavyWaste: String(heavyWaste),
  });
  return request<{ skips: Skip[] }>(`/skips?${params}`);
}

export async function confirmBooking(data: {
  postcode: string;
  addressId: string;
  heavyWaste: boolean;
  plasterboard: boolean;
  plasterboardOption?: string | null;
  skipSize: string;
  price: number;
}) {
  return request<{ status: string; bookingId: string }>("/booking/confirm", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
