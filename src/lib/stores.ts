"use client";
import { createStore } from "./browser-store";
import { seedState } from "./clearance";
import type { Draft } from "./drafts";
import { seedFieldWork } from "./field-work";
import { seedGrievances } from "./grievance";
import { applications, schemes } from "./mock-data";

export const { use: useClearances, update: updateClearances } = createStore("dnre_clearances_v1", () => seedState());
export const { use: useFieldWork, update: updateFieldWork } = createStore("dnre_field_work_v1", () => seedFieldWork());
export const { use: useGrievances, update: updateGrievances } = createStore("dnre_grievances_v1", () => seedGrievances());
export const { use: useApplications, update: updateApplications } = createStore("dnre_applications_v1", () => applications, applications);
export const { use: useSchemes, update: updateSchemes } = createStore("dnre_schemes_v1", () => schemes, schemes);
export const { use: useDrafts, update: updateDrafts } = createStore<Draft[]>("dnre_drafts_v1", () => []);
