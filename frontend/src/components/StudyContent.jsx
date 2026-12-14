import { useState } from "react";
import { constitutionTopics } from "../data/constitutionTopics";

function TopicAccordion({ topic }) {
  const [isExpanded, setIsExpanded] = useState(false);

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
        {isExpanded && topic.pages.length > 0 && (
          <div className="study-topic-pages" aria-label={`${topic.title} pages`}>
            {topic.pages.map((page, index) => (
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
