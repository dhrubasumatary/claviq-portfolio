import Image from "next/image";
import type { Prototype } from "@/lib/prototypes";
import { RecallMock } from "./mocks/RecallMock";
import { EnquiryMock } from "./mocks/EnquiryMock";
import { ReorderMock } from "./mocks/ReorderMock";
import { PipelineMock } from "./mocks/PipelineMock";

const MOCKS = { recall: RecallMock, enquiry: EnquiryMock, reorder: ReorderMock, pipeline: PipelineMock };

export function PrototypeCard({ p }: { p: Prototype }) {
  const Mock = MOCKS[p.mock];
  const live = p.url !== "";

  const body = (
    <>
      <div className="preview" data-preview>
        <span className="mono preview-tag">Illustrative</span>
        {p.preview && p.previewSize ? (
          <Image src={p.preview} alt="" width={p.previewSize.width} height={p.previewSize.height} className="preview-img" />
        ) : (
          <Mock />
        )}
      </div>
      <div className="card-body">
        <p className="mono card-label">
          {p.index} / {p.industry}
        </p>
        <h3 className="card-title" id={`title-${p.id}`}>
          {p.industry}
        </h3>
        <p className="card-copy">{p.valueProp}</p>
      </div>
      <div className="card-action">
        {live ? (
          <span className="mono-ui card-launch">
            Launch prototype <span className="arrow" aria-hidden="true">↗</span>
          </span>
        ) : (
          <span className="mono-ui card-soon">
            <span className="card-soon-mark" aria-hidden="true" />
            Demo link shared on request
          </span>
        )}
      </div>
    </>
  );

  if (live) {
    return (
      <li>
        <article id={`card-${p.id}`} className="card card-live" data-reveal="up" data-card>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card-link"
            aria-label={`Launch ${p.industry} prototype, opens in a new tab`}
          >
            {body}
          </a>
        </article>
      </li>
    );
  }

  return (
    <li>
      <article id={`card-${p.id}`} className="card" data-reveal="up" data-card aria-labelledby={`title-${p.id}`}>
        {body}
      </article>
    </li>
  );
}
