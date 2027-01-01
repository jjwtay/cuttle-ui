/** The heights of a sheet, and the places where a carousel stops. */
import { describe, expect, it } from "vitest";

import { areSamePlaces, nearestPlace, placesOf } from "../src/internal/carousel/places.js";
import { cssOf, nearestTo, pixelsOf, stopsFrom } from "../src/internal/sheet/stops.js";

describe("the heights of a sheet", () => {
  it("are percentages or pixels, and anything else is left out", () => {
    expect(stopsFrom("20 50, 95%  96px high -4 1e3")).toEqual(["20", "50", "95%", "96px"]);
    expect(stopsFrom("")).toEqual([]);
  });

  it("never get higher than the room", () => {
    expect(["50", "50%", "120", "96px", "900px"].map((stop) => pixelsOf(stop, 600))).toEqual([
      300, 300, 600, 96, 600,
    ]);
    expect(["50", "50%", "96px"].map(cssOf)).toEqual(["50%", "50%", "96px"]);
  });

  it("knows the nearest", () => {
    const stops = ["96px", "50", "95"];
    expect([0, 190, 210, 400, 900].map((height) => nearestTo(height, stops, 600))).toEqual([
      0, 0, 1, 1, 2,
    ]);
    expect(nearestTo(100, [], 600)).toBe(0);
  });
});

describe("the places of a carousel", () => {
  it("are fewer than the things in it when several show", () => {
    expect(placesOf([0, 320, 640], 640)).toEqual([0, 320, 640]);
    expect(placesOf([0, 120, 240, 360, 480], 280)).toEqual([0, 120, 240, 280]);
  });

  it("are one when everything fits, and none without anything", () => {
    expect(placesOf([0, 30, 60], 0)).toEqual([0]);
    expect(placesOf([], 0)).toEqual([]);
  });

  it("knows the nearest", () => {
    expect([0, 170, 400, 9999].map((left) => nearestPlace([0, 320, 640], left))).toEqual([
      0, 1, 1, 2,
    ]);
    expect(nearestPlace([], 10)).toBe(0);
  });

  it("are the same when only the rounding of the browser differs", () => {
    expect(areSamePlaces([0, 320, 640], [0, 320.00001525878906, 639.9999847412109])).toBe(true);
    expect(areSamePlaces([0, 320, 640], [0, 322, 644])).toBe(false);
    expect(areSamePlaces([0, 320], [0, 320, 640])).toBe(false);
    expect(areSamePlaces([], [])).toBe(true);
  });
});
