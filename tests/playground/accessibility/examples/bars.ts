/** The tab bar, the ribbon and the player. */

import { ICON } from "./icon.ts";

export const TAB_BAR: string = `<p>Text</p><cuttle-tab-bar label="My app">
  <cuttle-tab-bar-item href="#a" current>${ICON}Home</cuttle-tab-bar-item>
  <cuttle-tab-bar-item href="#b">${ICON}Mail<cuttle-badge slot="end" size="small" intent="danger" aria-label="3 new">3</cuttle-badge></cuttle-tab-bar-item>
  <cuttle-tab-bar-item>${ICON}Me<cuttle-badge slot="end" intent="danger" aria-label="New"></cuttle-badge></cuttle-tab-bar-item>
  <cuttle-tab-bar-item disabled>${ICON}Later</cuttle-tab-bar-item></cuttle-tab-bar>`;

/** Ribbons: with everything in it, in one line, and with a title above only the tabs. */
const RIBBON_TABS = `<cuttle-menu slot="start"><cuttle-button slot="trigger" intent="primary">File</cuttle-button>
    <cuttle-menu-item>New</cuttle-menu-item></cuttle-menu><span slot="title">Report</span>
  <cuttle-button slot="quick" variant="text" icon-only aria-label="Save">${ICON}</cuttle-button>
  <cuttle-button slot="end" intent="primary">Share</cuttle-button>
  <cuttle-ribbon-tab label="Home">
    <cuttle-ribbon-group label="Data">
      <cuttle-ribbon-item large>${ICON}Refresh</cuttle-ribbon-item>
      <cuttle-ribbon-item active description="Ctrl + F">${ICON}Filter</cuttle-ribbon-item>
      <cuttle-ribbon-item disabled>${ICON}Sort</cuttle-ribbon-item>
      <cuttle-menu><cuttle-ribbon-item slot="trigger">${ICON}Group</cuttle-ribbon-item>
        <cuttle-menu-item>By day</cuttle-menu-item></cuttle-menu></cuttle-ribbon-group>
    <cuttle-ribbon-group label="Text" more-label="All about the text">
      <div><cuttle-select aria-label="Font" value="a"><cuttle-option value="a">Inter</cuttle-option></cuttle-select>
        <cuttle-text-field aria-label="Size" value="14"></cuttle-text-field></div>
      <div><cuttle-ribbon-item aria-label="Bold" active>${ICON}</cuttle-ribbon-item>
        <cuttle-ribbon-item aria-label="Italic">${ICON}</cuttle-ribbon-item></div></cuttle-ribbon-group>
  </cuttle-ribbon-tab>
  <cuttle-ribbon-tab label="View" disabled></cuttle-ribbon-tab>
  <cuttle-ribbon-tab label="Chart" context></cuttle-ribbon-tab>`;

export const RIBBON: string = ["", 'layout="line"', 'layout="tabs" title-above']
  .map(
    (more, place) =>
      `<cuttle-ribbon label="Ribbon ${place}" ${more}>${RIBBON_TABS}</cuttle-ribbon>`,
  )
  .join("");

/** Players: closed, skinny, waiting, and open with everything in it. */
export const PLAYER: string = `
  <cuttle-player></cuttle-player>
  <cuttle-player size="small" label="Skinny"><cuttle-button slot="end" variant="text">Report</cuttle-button></cuttle-player>
  <cuttle-player label="Waiting" waiting loop></cuttle-player>
  <cuttle-player label="Open" open>
    <cuttle-menu slot="tools"><cuttle-button slot="trigger" variant="outline" size="small">Stations</cuttle-button>
      <cuttle-menu-item type="radio" checked>All</cuttle-menu-item></cuttle-menu>
    <cuttle-switch slot="content">Compare</cuttle-switch></cuttle-player>
  <script>
    const [min, hour] = [Date.parse("2026-12-29T00:00Z"), 3600000];
    for (const one of document.querySelectorAll("cuttle-player"))
      Object.assign(one, {
        min, max: min + 24 * hour, start: min + 4 * hour, end: min + 20 * hour, time: min + 9 * hour,
        timeZone: "UTC", locale: "en-US", spans: [0, hour], bars: [3, 9, 4, 7, 2, 8],
        marks: ["neutral", "primary", "secondary", "success", "warning", "danger", "info"].map(
          (intent, index) => ({ time: min + (2 + index * 3) * hour, label: intent, intent })),
      });
  </script>`;
