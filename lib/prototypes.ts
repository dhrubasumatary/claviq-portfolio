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
    industry: "Healthcare",
    valueProp: "A patient is due back. The reminder arrives with a slot already held.",
    url: "",
    preview: "",
    mock: "recall",
  },
  {
    id: "real-estate",
    industry: "Real Estate",
    valueProp: "An enquiry lands on Saturday. The reply, with viewing times, is already out.",
    url: "",
    preview: "",
    mock: "enquiry",
  },
  {
    id: "consumer-d2c",
    industry: "Consumer / D2C",
    valueProp: "The coffee is nearly gone. One tap reorders it.",
    url: "",
    preview: "",
    mock: "reorder",
  },
  {
    id: "financial-services",
    industry: "Financial Services",
    valueProp: "New enquiries move to a booked meeting, with the next call flagged.",
    url: "",
    preview: "",
    mock: "pipeline",
  },
  {
    id: "government",
    industry: "Government Services",
    valueProp: "A citizen asks how to apply. The reply lists the documents and routes the request.",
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
    if (p.url !== "" && !/^https:\/\/[^/\s]+/.test(p.url)) throw new Error(`${p.id}: url must be empty or an absolute https:// URL with a host`);
    if (p.preview !== "" && !p.preview.startsWith("/previews/")) throw new Error(`${p.id}: preview must be empty or start with /previews/`);
    if (p.preview !== "" && !p.previewSize) throw new Error(`${p.id}: previewSize is required when preview is set`);
    if (p.previewSize && !(Number.isInteger(p.previewSize.width) && p.previewSize.width > 0 && Number.isInteger(p.previewSize.height) && p.previewSize.height > 0))
      throw new Error(`${p.id}: previewSize width and height must be positive integers`);
  });
}

validate(prototypes);
