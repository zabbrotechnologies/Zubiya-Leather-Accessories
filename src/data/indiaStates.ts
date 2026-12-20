export const INDIA_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export function validateOrderInput(input: {
  customerName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}): string | null {
  const name = input.customerName?.trim() ?? "";
  if (name.length < 2 || !/^[a-zA-Z\s.'-]{2,80}$/.test(name)) {
    return "Please enter a valid full name (letters only).";
  }

  const email = input.email?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return "Please enter a valid email address.";
  }

  const rawPhone = (input.phone ?? "").replace(/[\s-]/g, "");
  const normalizedPhone = rawPhone.replace(/^(\+91|91|0)/, "");
  if (
    !/^[6-9]\d{9}$/.test(normalizedPhone) ||
    /^(\d)\1{9}$/.test(normalizedPhone)
  ) {
    return "Please enter a valid 10-digit Indian mobile number.";
  }

  const address = input.address?.trim() ?? "";
  if (address.length < 8 || /^(.)\1{5,}$/.test(address)) {
    return "Please enter a complete street address (at least 8 characters).";
  }

  const city = input.city?.trim() ?? "";
  if (city.length < 2 || !/^[a-zA-Z\s.-]{2,60}$/.test(city)) {
    return "Please enter a valid city name.";
  }

  const state = input.state?.trim() ?? "";
  if (!INDIA_STATES_AND_UTS.includes(state as (typeof INDIA_STATES_AND_UTS)[number])) {
    return "Please select a valid Indian State or Union Territory.";
  }

  const pincode = (input.pincode ?? "").trim();
  if (!/^[1-9][0-9]{5}$/.test(pincode) || /^(\d)\1{5}$/.test(pincode)) {
    return "Please enter a valid 6-digit Indian PIN code.";
  }

  return null;
}
