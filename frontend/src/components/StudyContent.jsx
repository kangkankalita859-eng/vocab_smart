import { useEffect, useState } from "react";
import { constitutionDiagrams, constitutionTopics } from "../data/constitutionTopics";

function ContentBlock({ block }) {
  switch (block.type) {
    case "heading": {
      const Tag = block.level === 3 ? "h4" : "h3";
      return <Tag className="study-content-heading">{block.text}</Tag>;
    }
    case "paragraph":
      return <p className="study-content-paragraph">{block.text}</p>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className="study-content-list">
          {block.items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
        </List>
      );
    }
    case "table":
      return (
        <div className="study-table-wrap">
          <table className="study-table">
            <thead><tr>{block.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
            <tbody>
              {block.rows.map((row, index) => (
                <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "diagram": {
      const diagram = constitutionDiagrams[block.id];
      return diagram ? (
        <figure className="study-diagram">
          <img src={diagram.src} alt={block.alt || diagram.alt} />
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      ) : <p className="study-content-warning">Diagram “{block.id}” was not found.</p>;
    }
    case "callout":
      return <aside className="study-callout"><strong>{block.title}</strong><p>{block.text}</p></aside>;
    default:
      return null;
  }
}

function TopicAccordion({ topic }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [documents, setDocuments] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isExpanded || documents) return undefined;
    const controller = new AbortController();
    let isActive = true;
    setIsLoading(true);
    setLoadError("");

    Promise.all(topic.contentIds.map(async (contentId) => {
      const response = await fetch(`/data/general-studies/constitution/topics/${contentId}.json`, {
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Unable to load ${contentId}`);
      return response.json();
    }))
      .then((loadedDocuments) => {
        if (isActive) setDocuments(loadedDocuments);
      })
      .catch((error) => {
        if (isActive && error.name !== "AbortError") {
          setLoadError("Could not load these notes. Please try again.");
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [documents, isExpanded, retryCount, topic.contentIds]);

  return (
    <article className="study-topic-accordion">
      <h2 className="study-topic-accordion-heading">
        <button
          className="study-topic-accordion-trigger"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={`${topic.id}-notes`}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          <span>{topic.title}</span>
          <span className="study-topic-accordion-action" aria-hidden="true">
            {isExpanded ? "Hide detailed notes −" : "View detailed notes +"}
          </span>
        </button>
      </h2>
      <div
        className="study-topic-accordion-content"
        id={`${topic.id}-notes`}
        hidden={!isExpanded}
      >
        {isExpanded && <>
          {isLoading && <p>Loading notes…</p>}
          {loadError && (
            <div className="study-content-warning" role="alert">
              <p>{loadError}</p>
              <button
                className="study-retry-button"
                type="button"
                onClick={() => {
                  setDocuments(null);
                  setRetryCount((count) => count + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}
          {documents && documents.map((document, documentIndex) => (
            <div className="study-content-body" key={`${topic.id}-${documentIndex}`}>
              {documents.length > 1 && <h3 className="study-content-heading">{document.title}</h3>}
              {document.pages?.length > 0 && (
                <div className="study-topic-pages" aria-label={`${topic.title} pages`}>
                  {document.pages.map((page, index) => (
                    <figure className="study-topic-page" key={page.src}>
                      <img
                        src={page.src}
                        alt={page.alt || `${topic.title} - page ${index + 1}`}
                        loading={index === 0 ? "eager" : "lazy"}
                      />
                    </figure>
                  ))}
                </div>
              )}
              {(document.blocks || []).map((block, index) => (
                <ContentBlock key={`${document.title}-${block.type}-${index}`} block={block} />
              ))}
            </div>
          ))}
        </>}
      </div>
    </article>
  );
}

function ReferenceNote({ note, topicId }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = `${topicId}-${note.id}-details`;

  return (
    <article className="study-reference-note">
      <h3 className="study-reference-note-heading">
        <button
          className="study-reference-note-trigger"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          <span>{note.quickNote}</span>
          <span className="study-reference-note-action" aria-hidden="true">
            {isExpanded ? "Hide details −" : "Show details +"}
          </span>
        </button>
      </h3>
      <div className="study-reference-note-content" id={detailsId} hidden={!isExpanded}>
        {note.blocks.map((block, index) => (
          <ContentBlock key={`${note.id}-${block.type}-${index}`} block={block} />
        ))}
      </div>
    </article>
  );
}

function ReferenceNoteGroup({ topic }) {
  const [document, setDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;
    setIsLoading(true);
    setLoadError("");

    fetch(`/data/general-studies/constitution/topics/${topic.contentIds[0]}.json`, {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load ${topic.contentIds[0]}`);
        return response.json();
      })
      .then((loadedDocument) => {
        if (isActive) setDocument(loadedDocument);
      })
      .catch((error) => {
        if (isActive && error.name !== "AbortError") {
          setLoadError("Could not load these notes. Please try again.");
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [retryCount, topic.contentIds]);

  return (
    <section className="study-reference-group" aria-labelledby={`${topic.id}-heading`}>
      <h2 className="study-reference-group-heading" id={`${topic.id}-heading`}>{topic.title}</h2>
      {document?.pages?.length > 0 && (
        <div className="study-topic-pages" aria-label={`${topic.title} pages`}>
          {document.pages.map((page, index) => (
            <figure className="study-topic-page" key={page.src}>
              <img
                src={page.src}
                alt={page.alt || `${topic.title} - page ${index + 1}`}
                loading={index === 0 ? "eager" : "lazy"}
              />
            </figure>
          ))}
        </div>
      )}
      {document?.sections?.length > 0 && (
        <p className="study-reference-group-intro">Select a red-box topic to open its detailed notes.</p>
      )}
      {isLoading && <p>Loading notes…</p>}
      {loadError && (
        <div className="study-content-warning" role="alert">
          <p>{loadError}</p>
          <button
            className="study-retry-button"
            type="button"
            onClick={() => {
              setDocument(null);
              setRetryCount((count) => count + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      {document && (
        <div className="study-reference-note-list">
          {document.sections.map((note) => (
            <ReferenceNote key={note.id} note={note} topicId={topic.id} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function StudyContent({ onBack }) {
  return (
    <section className="study-content-page">
      <button className="study-back-button" onClick={onBack}>← General Studies subjects</button>
      <p className="study-breadcrumb">General Studies <span>›</span> Constitution of India</p>
      <h1>Constitution of India</h1>
      <p className="study-topic-intro">Open a topic to view its notes.</p>
      <div className="study-topic-list">
        {constitutionTopics.map((topic) => topic.layout === "reference-boxes"
          ? <ReferenceNoteGroup key={topic.id} topic={topic} />
          : <TopicAccordion key={topic.id} topic={topic} />)}
      </div>
    </section>
  );
}
