import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { scoreTone, shortOpponent, seasonGroups } from "../src/dashboard/discoveryModel.ts";
import { summarize, groupArchive, archiveCsv } from "../src/dashboard/insights.ts";
import { formatLabel, number, displayDate } from "../src/dashboard/model.ts";

const row = (over = {}) => ({
  id: "1", date: "2024-01-15", format: "ODI", opponent: "Australia",
  venue: "MCG, Melbourne", event: "Series", stage: "bilateral", innings: 2,
  runs: 50, balls: 40, notOut: false, fours: 4, sixes: 1, dots: 10,
  dismissal: "caught", result: "won", target: 200, playerOfMatch: false,
  ...over,
});

describe("discovery helpers", () => {
  it("scoreTone uses 100/50/30 boundaries", () => {
    assert.equal(scoreTone(100), "hundred");
    assert.equal(scoreTone(99), "fifty");
    assert.equal(scoreTone(50), "fifty");
    assert.equal(scoreTone(49), "start");
    assert.equal(scoreTone(30), "start");
    assert.equal(scoreTone(29), "low");
    assert.equal(scoreTone(0), "low");
  });

  it("shortOpponent maps known teams and abbreviates unknown ones", () => {
    assert.equal(shortOpponent("Royal Challengers Bangalore"), "RCB");
    assert.equal(shortOpponent("Rising Pune Supergiants"), "RPS");
    assert.equal(shortOpponent("West Indies"), "WI");
    assert.equal(shortOpponent("Zimbabwe"), "ZIM");
  });

  it("seasonGroups orders seasons chronologically", () => {
    const groups = seasonGroups([
      row({ id: "a", date: "2024-05-01", runs: 10 }),
      row({ id: "b", date: "2016-05-01", runs: 90 }),
      row({ id: "c", date: "2024-06-01", runs: 20 }),
    ]);
    assert.deepEqual(groups.map((g) => g.label), ["2016", "2024"]);
    assert.equal(groups[1].innings, 2);
    assert.equal(groups[1].runs, 30);
  });
});

describe("archive summaries", () => {
  it("summarize handles empty, not-out and zero-ball rows without dividing by zero", () => {
    const empty = summarize([]);
    assert.equal(empty.innings, 0);
    assert.equal(empty.average, null);
    assert.equal(empty.strikeRate, null);
    assert.equal(empty.highest, null);

    const notOut = summarize([row({ runs: 80, balls: 0, notOut: true })]);
    assert.equal(notOut.average, null);
    assert.equal(notOut.strikeRate, null);
    assert.equal(notOut.notOuts, 1);
    assert.equal(notOut.fifties, 1);
  });

  it("summarize counts centuries, boundaries and wins", () => {
    const s = summarize([
      row({ runs: 120, balls: 100, fours: 10, sixes: 2 }),
      row({ id: "2", runs: 30, balls: 30, notOut: true, result: "lost", fours: 3, sixes: 0 }),
    ]);
    assert.equal(s.runs, 150);
    assert.equal(s.average, 150);
    assert.equal(s.centuries, 1);
    assert.equal(s.boundaryRuns, 10 * 4 + 2 * 6 + 3 * 4);
    assert.equal(s.won, 1);
    assert.equal(s.highest, 120);
  });

  it("groupArchive labels situations and sorts non-year groups by runs", () => {
    const groups = groupArchive([
      row({ innings: 1, runs: 10 }),
      row({ id: "2", innings: 2, runs: 70 }),
    ], "situation");
    assert.deepEqual(groups.map((g) => g.label), ["Chasing", "Batting first"]);
  });

  it("archiveCsv quotes commas and embedded quotes with BOM and CRLF", () => {
    const csv = archiveCsv([row({ venue: 'Ground "A", City' })]);
    assert.ok(csv.startsWith("\ufeff"));
    assert.ok(csv.includes('"Ground ""A"", City"'));
    assert.equal(csv.split("\r\n").length, 2);
  });
});

describe("dashboard formatting", () => {
  it("formatLabel, number and displayDate format for display", () => {
    assert.equal(formatLabel("ALL"), "All international");
    assert.equal(formatLabel("IPL"), "IPL");
    assert.equal(number(1234567), "12,34,567");
    assert.equal(number(88.286, 2), "88.29");
    assert.equal(displayDate("2024-06-29"), "29 Jun 2024");
  });
});
