/**
 * The five prototype cards. Edit this file to go live:
 *   url:     "" until the demo is live, then an absolute https:// URL. The card becomes a link.
 *   preview: "" to show the built-in sample mock, or "/previews/<file>.png" (file in public/previews/).
 * Everything else on the page reads from here. The order below is the order on the page.
 */

export type PrototypeId = "healthcare" | "real-estate" | "consumer-d2c" | "financial-services" | "government";
export type MockKind = "recall" | "enquiry" | "reorder" | "pipeline" | "desk";

export interface Prototype {
  id: PrototypeId;
  index: "01" | "02" | "03" | "04" | "05";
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
    valueProp: "Sends recall reminders and offers the next free slot.",
    url: "",
    preview: "",
    mock: "recall",
  },
  {
    id: "real-estate",
    index: "02",
    industry: "Real Estate",
    valueProp: "Replies to new enquiries and offers viewing times.",
    url: "",
    preview: "",
    mock: "enquiry",
  },
  {
    id: "consumer-d2c",
    index: "03",
    industry: "Consumer / D2C",
    valueProp: "A reorder nudge when the last order is running low.",
    url: "",
    preview: "",
    mock: "reorder",
  },
  {
    id: "financial-services",
    index: "04",
    industry: "Financial Services",
    valueProp: "Follows up enquiries and books the advisor meeting.",
    url: "",
    preview: "",
    mock: "pipeline",
  },
  {
    id: "government",
    index: "05",
    industry: "Government",
    valueProp: "Answers service requests and lists the documents needed.",
    url: "",
    preview: "",
    mock: "desk",
  },
];

const IDS: PrototypeId[] = ["healthcare", "real-estate", "consumer-d2c", "financial-services", "government"];

/** Fails `next build` if the data drifts from the contract. */
function validate(list: Prototype[]) {
  if (list.length !== 5) throw new Error(`Expected exactly 5 prototypes, got ${list.length}`);
  list.forEach((p, i) => {
    if (p.id !== IDS[i]) throw new Error(`Prototype ${i + 1} must be "${IDS[i]}", got "${p.id}"`);
    if (p.index !== String(i + 1).padStart(2, "0")) throw new Error(`${p.id}: index must match position, expected "${String(i + 1).padStart(2, "0")}"`);
    if (p.url !== "" && !/^https:\/\/[^/\s]+/.test(p.url)) throw new Error(`${p.id}: url must be empty or an absolute https:// URL with a host`);
    if (p.preview !== "" && !p.preview.startsWith("/previews/")) throw new Error(`${p.id}: preview must be empty or start with /previews/`);
    if (p.preview !== "" && !p.previewSize) throw new Error(`${p.id}: previewSize is required when preview is set`);
  });
}

validate(prototypes);
