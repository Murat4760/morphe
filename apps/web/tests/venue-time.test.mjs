import assert from "node:assert/strict";
import test from "node:test";
import { formatVenueTime } from "../library/items/orig-01-221/venue-time.ts";

test("venue and visitor clocks keep the same deadline across calendar dates", () => {
  const instant = Date.UTC(2027, 0, 15, 6, 30);
  assert.deepEqual(formatVenueTime(instant, "Asia/Tokyo"), {
    day: "Fri, 15 Jan 2027", time: "15:30", offset: "UTC+9", dateTime: "2027-01-15T06:30:00.000Z",
  });
  assert.deepEqual(formatVenueTime(instant, "America/Los_Angeles"), {
    day: "Thu, 14 Jan 2027", time: "22:30", offset: "UTC-8", dateTime: "2027-01-15T06:30:00.000Z",
  });
});

test("the visitor time uses the UTC offset in effect on the event date", () => {
  const winter = formatVenueTime(Date.UTC(2027, 0, 15, 6, 30), "America/Los_Angeles");
  const summer = formatVenueTime(Date.UTC(2027, 6, 15, 6, 30), "America/Los_Angeles");
  assert.equal(winter.offset, "UTC-8");
  assert.equal(summer.offset, "UTC-7");
});

test("missing or invalid time data has no formatted value", () => {
  assert.equal(formatVenueTime(0, ""), null);
  assert.equal(formatVenueTime(0, "Not/AZone"), null);
  assert.equal(formatVenueTime(NaN, "UTC"), null);
});
