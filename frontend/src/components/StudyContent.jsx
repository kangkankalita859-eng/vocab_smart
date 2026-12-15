import { useEffect, useState } from "react";
import { constitutionTopics } from "../data/constitutionTopics";

function TopicAccordion({ topic }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [pages, setPages] = useState(null);
  const [isLoadingPages, setIsLoadingPages] = useState(false);

  useEffect(() => {
    if (!isExpanded || pages !== null) return undefined;

    let isActive = true;
    const numberedPages = [];
    let pageNumber = 1;
    setIsLoadingPages(true);

    const loadNextPage = () => {
      const src = `/data/general-studies/constitution/pages/${topic.id}/${pageNumber}.png`;
      const image = new Image();

      image.onload = () => {
        if (!isActive) return;
        numberedPages.push({
          src,
          alt: `${topic.title} - page ${pageNumber}`,
        });
        pageNumber += 1;
        loadNextPage();
      };

      image.onerror = () => {
        if (!isActive) return;
        setPages(numberedPages.length > 0 ? numberedPages : topic.pages);
        setIsLoadingPages(false);
      };

      image.src = src;
    };

    loadNextPage();
    return () => {
      isActive = false;
    };
  }, [isExpanded, pages, topic.id, topic.pages, topic.title]);

  return (
    <article className="study-topic-accordion">
      <h2 className="study-topic-accordion-heading">
        <button
          className="study-topic-accordion-trigger"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={`${topic.id}-pages`}
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          <span>{topic.title}</span>
          <span className="study-topic-accordion-action" aria-hidden="true">
            {isExpanded ? "Hide pages −" : "View pages +"}
          </span>
        </button>
      </h2>
      <div
        className="study-topic-accordion-content"
        id={`${topic.id}-pages`}
        hidden={!isExpanded}
      >
        {isExpanded && isLoadingPages && <p>Loading pages…</p>}
        {isExpanded && pages?.length > 0 && (
          <div className="study-topic-pages" aria-label={`${topic.title} pages`}>
            {pages.map((page, index) => (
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
        {isExpanded && !isLoadingPages && pages?.length === 0 && (
          <p>No pages found yet. Add numbered PNGs to this topic’s pages folder.</p>
        )}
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
      <p className="study-topic-intro">Open a topic to view its scanned pages.</p>
      <div className="study-topic-list">
        {constitutionTopics.map((topic) => (
          <TopicAccordion key={topic.id} topic={topic} />
        ))}
      </div>
    </section>
  );
}
