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
      <section className="study-quick-notes" aria-label={`${topic.title} quick notes`}>
        <h3>Quick notes</h3>
        <ul>
          {topic.quickNotes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </section>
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
              {document.blocks.map((block, index) => (
                <ContentBlock key={`${document.title}-${block.type}-${index}`} block={block} />
              ))}
            </div>
          ))}
        </>}
      </div>
    </article>
  );
}

export default function StudyContent({ onBack }) {
  return (
    <section className="study-content-page">
      <button className="study-back-button" onClick={onBack}>← General Studies subjects</button>
      <p className="study-breadcrumb">General Studies <span>›</span> Constitution of India</p>
      <h1>Constitution of India</h1>
      <p className="study-topic-intro">Quick notes are shown for revision. Open a topic to read its detailed notes.</p>
      <div className="study-topic-list">
        {constitutionTopics.map((topic) => <TopicAccordion key={topic.id} topic={topic} />)}
      </div>
    </section>
  );
}
