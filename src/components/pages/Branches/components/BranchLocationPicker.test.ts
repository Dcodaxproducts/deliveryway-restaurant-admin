import { describe, expect, it } from "vitest";

import {
  mapPlaceToAddressFields,
  selectBestGeocodeResult,
} from "@/components/pages/Branches/components/BranchLocationPicker";

describe("mapPlaceToAddressFields", () => {
  it("separates Google street_number into shopNumber and keeps street as route", () => {
    const fields = mapPlaceToAddressFields(
      {
        address_components: [
          { long_name: "7-9", short_name: "7-9", types: ["street_number"] },
          {
            long_name: "Katernberger Straße",
            short_name: "Katernberger Str.",
            types: ["route"],
          },
          { long_name: "45327", short_name: "45327", types: ["postal_code"] },
          { long_name: "Essen", short_name: "Essen", types: ["locality"] },
          {
            long_name: "Nordrhein-Westfalen",
            short_name: "NRW",
            types: ["administrative_area_level_1"],
          },
          { long_name: "Deutschland", short_name: "DE", types: ["country"] },
        ],
        formatted_address: "Katernberger Str. 7-9, 45327 Essen-Stadtbezirke VI, Deutschland",
      },
      { lat: 51.496504, lng: 7.048057 }
    );

    expect(fields.street).toBe("Katernberger Straße");
    expect(fields.shopNumber).toBe("7-9");
    expect(fields.postalCode).toBe("45327");
    expect(fields.city).toBe("Essen");
    expect(fields.state).toBe("Nordrhein-Westfalen");
    expect(fields.country).toBe("Deutschland");
    expect(fields.lat).toBe("51.496504");
    expect(fields.lng).toBe("7.048057");
  });

  it("strips the house number from formatted-address fallback when route is unavailable", () => {
    const fields = mapPlaceToAddressFields(
      {
        address_components: [
          { long_name: "40", short_name: "40", types: ["street_number"] },
        ],
        formatted_address: "Musterstraße 40, 10115 Berlin",
      },
      { lat: 1, lng: 2 }
    );

    expect(fields.street).toBe("Musterstraße");
    expect(fields.shopNumber).toBe("40");
  });

  it("uses postal town and sublocality fallbacks for complete address autofill", () => {
    const fields = mapPlaceToAddressFields(
      {
        address_components: [
          { long_name: "12", short_name: "12", types: ["street_number"] },
          { long_name: "Hauptstraße", short_name: "Hauptstr.", types: ["route"] },
          { long_name: "Berlin", short_name: "Berlin", types: ["postal_town"] },
          {
            long_name: "Mitte",
            short_name: "Mitte",
            types: ["sublocality_level_1"],
          },
          { long_name: "10115", short_name: "10115", types: ["postal_code"] },
        ],
      },
      { lat: 52.52, lng: 13.405 },
    );

    expect(fields.city).toBe("Berlin");
    expect(fields.area).toBe("Mitte");
    expect(fields.postalCode).toBe("10115");
  });

  it("prefers a street-level reverse-geocode result over a plus-code result", () => {
    const plusCodeResult = {
      address_components: [
        { long_name: "Hamburg", short_name: "Hamburg", types: ["locality"] },
      ],
      formatted_address: "20095 Hamburg",
    };
    const streetResult = {
      address_components: [
        { long_name: "12", short_name: "12", types: ["street_number"] },
        { long_name: "Musterstraße", short_name: "Musterstraße", types: ["route"] },
        { long_name: "20095", short_name: "20095", types: ["postal_code"] },
      ],
      formatted_address: "Musterstraße, Hamburg",
    };

    expect(selectBestGeocodeResult([plusCodeResult, streetResult])).toBe(streetResult);
  });
});
