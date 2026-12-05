"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface CountryDialCode {
  iso: string;
  name: string;
  dialCode: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { iso: "LK", name: "Sri Lanka", dialCode: "+94" },
  { iso: "GB", name: "United Kingdom", dialCode: "+44" },
  { iso: "US", name: "United States", dialCode: "+1" },
  { iso: "AU", name: "Australia", dialCode: "+61" },
  { iso: "DE", name: "Germany", dialCode: "+49" },
  { iso: "FR", name: "France", dialCode: "+33" },
  { iso: "NL", name: "Netherlands", dialCode: "+31" },
  { iso: "IN", name: "India", dialCode: "+91" },
  { iso: "CH", name: "Switzerland", dialCode: "+41" },
  { iso: "IT", name: "Italy", dialCode: "+39" },
  { iso: "ES", name: "Spain", dialCode: "+34" },
  { iso: "CA", name: "Canada", dialCode: "+1" },
  { iso: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { iso: "AF", name: "Afghanistan", dialCode: "+93" },
  { iso: "AR", name: "Argentina", dialCode: "+54" },
  { iso: "AT", name: "Austria", dialCode: "+43" },
  { iso: "BD", name: "Bangladesh", dialCode: "+880" },
  { iso: "BE", name: "Belgium", dialCode: "+32" },
  { iso: "BR", name: "Brazil", dialCode: "+55" },
  { iso: "CN", name: "China", dialCode: "+86" },
  { iso: "CZ", name: "Czech Republic", dialCode: "+420" },
  { iso: "DK", name: "Denmark", dialCode: "+45" },
  { iso: "EG", name: "Egypt", dialCode: "+20" },
  { iso: "FI", name: "Finland", dialCode: "+358" },
  { iso: "GR", name: "Greece", dialCode: "+30" },
  { iso: "HK", name: "Hong Kong", dialCode: "+852" },
  { iso: "HU", name: "Hungary", dialCode: "+36" },
  { iso: "ID", name: "Indonesia", dialCode: "+62" },
  { iso: "IE", name: "Ireland", dialCode: "+353" },
  { iso: "IL", name: "Israel", dialCode: "+972" },
  { iso: "JP", name: "Japan", dialCode: "+81" },
  { iso: "KE", name: "Kenya", dialCode: "+254" },
  { iso: "KR", name: "South Korea", dialCode: "+82" },
  { iso: "KW", name: "Kuwait", dialCode: "+965" },
  { iso: "MV", name: "Maldives", dialCode: "+960" },
  { iso: "MY", name: "Malaysia", dialCode: "+60" },
  { iso: "MX", name: "Mexico", dialCode: "+52" },
  { iso: "NP", name: "Nepal", dialCode: "+977" },
  { iso: "NZ", name: "New Zealand", dialCode: "+64" },
  { iso: "NO", name: "Norway", dialCode: "+47" },
  { iso: "OM", name: "Oman", dialCode: "+968" },
  { iso: "PK", name: "Pakistan", dialCode: "+92" },
  { iso: "PH", name: "Philippines", dialCode: "+63" },
  { iso: "PL", name: "Poland", dialCode: "+48" },
  { iso: "PT", name: "Portugal", dialCode: "+351" },
  { iso: "QA", name: "Qatar", dialCode: "+974" },
  { iso: "RO", name: "Romania", dialCode: "+40" },
  { iso: "RU", name: "Russia", dialCode: "+7" },
  { iso: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { iso: "SG", name: "Singapore", dialCode: "+65" },
  { iso: "ZA", name: "South Africa", dialCode: "+27" },
  { iso: "SE", name: "Sweden", dialCode: "+46" },
  { iso: "TW", name: "Taiwan", dialCode: "+886" },
  { iso: "TH", name: "Thailand", dialCode: "+66" },
  { iso: "TR", name: "Turkey", dialCode: "+90" },
  { iso: "UA", name: "Ukraine", dialCode: "+380" },
  { iso: "VN", name: "Vietnam", dialCode: "+84" }
];

// Sort longest dial codes first so "+971" matches before "+97" or "+1"
const DIAL_CODES_BY_LENGTH = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length
);

function findCountryByPhone(phone: string): {
  country: CountryDialCode | null;
  localNumber: string;
} {
  const trimmed = phone.trim();
  if (!trimmed.startsWith("+")) {
    return { country: null, localNumber: phone };
  }

  for (const entry of DIAL_CODES_BY_LENGTH) {
    if (trimmed.startsWith(entry.dialCode)) {
      const rest = trimmed.slice(entry.dialCode.length).replace(/^\s+/, "");
      return { country: entry, localNumber: rest };
    }
  }

  return { country: null, localNumber: phone };
}

interface CountryPhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  id?: string;
}

export function CountryPhoneInput({
  value,
  onChange,
  required = false,
  placeholder = "77 123 4567",
  id
}: CountryPhoneInputProps) {
  const [selectedIso, setSelectedIso] = useState<string>("LK");

  const parsed = findCountryByPhone(value);
  const activeCountry =
    parsed.country ||
    COUNTRY_DIAL_CODES.find((c) => c.iso === selectedIso) ||
    COUNTRY_DIAL_CODES[0];

  useEffect(() => {
    if (parsed.country && parsed.country.iso !== selectedIso) {
      setSelectedIso(parsed.country.iso);
    }
  }, [parsed.country, selectedIso]);

  const localNumber = parsed.country ? parsed.localNumber : value;

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextIso = e.target.value;
    setSelectedIso(nextIso);
    const nextCountry = COUNTRY_DIAL_CODES.find((c) => c.iso === nextIso);
    if (!nextCountry) return;

    const cleanLocal = localNumber.trim();
    if (cleanLocal) {
      onChange(`${nextCountry.dialCode} ${cleanLocal}`);
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextRaw = e.target.value;

    // If user pastes a full international number starting with '+', detect its country code
    if (nextRaw.trim().startsWith("+")) {
      const pasted = findCountryByPhone(nextRaw);
      if (pasted.country) {
        setSelectedIso(pasted.country.iso);
        onChange(
          pasted.localNumber
            ? `${pasted.country.dialCode} ${pasted.localNumber}`
            : ""
        );
        return;
      }
      onChange(nextRaw);
      return;
    }

    if (!nextRaw.trim()) {
      onChange("");
      return;
    }

    onChange(`${activeCountry.dialCode} ${nextRaw.replace(/^\s+/, "")}`);
  };

  return (
    <div className="flex items-stretch rounded-xl bg-gray-50 border border-gray-200 focus-within:border-[#164B35] focus-within:bg-white overflow-hidden transition-colors">
      <div className="relative flex items-center gap-1 pl-2.5 pr-2 border-r border-gray-200 bg-gray-100/70 hover:bg-gray-100 text-xs font-semibold text-[#164B35] shrink-0 select-none">
        <span>{activeCountry.iso}</span>
        <span>{activeCountry.dialCode}</span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        <select
          aria-label="Country code"
          value={activeCountry.iso}
          onChange={handleCountryChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          {COUNTRY_DIAL_CODES.map((c) => (
            <option key={`${c.iso}-${c.dialCode}`} value={c.iso}>
              {c.name} ({c.dialCode})
            </option>
          ))}
        </select>
      </div>
      <input
        id={id}
        type="tel"
        value={localNumber}
        onChange={handleNumberChange}
        placeholder={placeholder}
        className="w-full min-w-0 px-3 py-2.5 bg-transparent text-sm text-[#202820] focus:outline-none"
        required={required}
      />
    </div>
  );
}

