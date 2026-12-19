"use client";

import { useState } from "react";

import {
  CAMPUS_OPTIONS,
  isCampusKey,
  type CampusKey,
} from "@/lib/profile/campuses";

export function CampusSelector({
  campus,
  campusOther,
}: {
  campus: CampusKey | null;
  campusOther: string | null;
}) {
  const [selectedCampus, setSelectedCampus] = useState<CampusKey | "">(
    campus ?? "",
  );
  const [otherCampusName, setOtherCampusName] = useState(campusOther ?? "");

  return (
    <div>
      <label
        htmlFor="campus"
        className="block text-sm font-medium text-zinc-900"
      >
        Campus
      </label>
      <select
        id="campus"
        name="campus"
        required
        value={selectedCampus}
        onChange={(event) => {
          const value = event.currentTarget.value;
          setSelectedCampus(isCampusKey(value) ? value : "");
        }}
        className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
      >
        <option value="">Select your campus</option>
        {CAMPUS_OPTIONS.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>

      {selectedCampus === "OTHER" ? (
        <div className="mt-4">
          <label
            htmlFor="campusOther"
            className="block text-sm font-medium text-zinc-900"
          >
            Enter your campus
          </label>
          <input
            id="campusOther"
            name="campusOther"
            type="text"
            required
            maxLength={120}
            value={otherCampusName}
            onChange={(event) => setOtherCampusName(event.currentTarget.value)}
            placeholder="Your campus name"
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-zinc-950 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      ) : null}
    </div>
  );
}
