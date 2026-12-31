/**
 * The only module that imports d3-array. An app that shows a chart installs it itself, so the build
 * does not bundle it. The types are our own, so that our published types do not need those of d3.
 */
import { nice as d3Nice, ticks as d3Ticks } from "d3-array";

/** The range, made larger until it has round ends. */
export const nice: (low: number, high: number, count: number) => readonly [number, number] = d3Nice;

/** About `count` round values in a range. */
export const ticks: (low: number, high: number, count: number) => readonly number[] = d3Ticks;
