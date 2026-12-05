/**
 * The four prototype cards. Edit this file to go live:
 *   url:     "" until the demo is live, then an absolute https:// URL. The card becomes a link.
 *   preview: "" to show the built-in sample mock, or "/previews/<file>.png" (file in public/previews/).
 * Everything else on the page reads from here. The order below is the order on the page.
 */

export type PrototypeId = "healthcare" | "real-estate" | "consumer-d2c" | "financial-services";
export type MockKind = "recall" | "enquiry" | "reorder" | "pipeline";

export interface Prototype {
  id: PrototypeId;
  index: "01" | "02" | "03" | "04";
  industry: string;
  valueProp: string;
  url: string;
  preview: string;
  /** Pixel size of the preview image, required once `preview` is set. */
  previewSize?: { width: number; height: number };
  mock: MockKind;
}

export const prototypes: Prototype[] = [
  {
    id: "healthcare",
    index: "01",
    industry: "Healthcare",
    valueProp: "Recall and enquiry follow-up for dental practices and clinics.",
    url: "",
    preview: "",
    mock: "recall",
  },
  {
    id: "real-estate",
    index: "02",
    industry: "Real Estate",
    valueProp: "Instant lead response for developers, brokerages and agents.",
    url: "",
    preview: "",
    mock: "enquiry",
  },
  {
    id: "consumer-d2c",
    index: "03",
    industry: "Consumer / D2C",
    valueProp: "Reorder reminders that bring customers back.",
    url: "",
    preview: "",
    mock: "reorder",
  },
  {
    id: "financial-services",
    index: "04",
    industry: "Financial Services",
    valueProp: "Enquiry follow-up for advisors, distributors and firms.",
    url: "",
    preview: "",
    mock: "pipeline",
  },
];

const IDS: PrototypeId[] = ["healthcare", "real-estate", "consumer-d2c", "financial-services"];

/** Fails `next build` if the data drifts from the contract. */
function validate(list: Prototype[]) {
  if (list.length !== 4) throw new Error(`Expected exactly 4 prototypes, got ${list.length}`);
  list.forEach((p, i) => {
    if (p.id !== IDS[i]) throw new Error(`Prototype ${i + 1} must be "${IDS[i]}", got "${p.id}"`);
    if (p.url !== "" && !p.url.startsWith("https://")) throw new Error(`${p.id}: url must be empty or start with https://`);
    if (p.preview !== "" && !p.preview.startsWith("/previews/")) throw new Error(`${p.id}: preview must be empty or start with /previews/`);
    if (p.preview !== "" && !p.previewSize) throw new Error(`${p.id}: previewSize is required when preview is set`);
  });
}

validate(prototypes);
