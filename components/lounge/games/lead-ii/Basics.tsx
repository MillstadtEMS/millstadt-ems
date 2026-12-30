"use client";

import { answerFeedback, Verdict, choiceFeedback } from "./AnswerFeedback";
import { useEffect, useRef, useState } from "react";
import { BASICS_CONCEPTS, BASICS_QUESTIONS, BASICS_CONCEPT_BY_ID } from "@/lib/lounge/games/lead-ii/ecg/basics";
import { BASICS_TOPICS, BASICS_TOPIC_LABELS, type BasicsTopic } from "@/lib/lounge/games/lead-ii/ecg/basicsTypes";
import { buildBasicsQuiz, isBasicsAnswerCorrect, type BuiltBasicsQuestion } from "@/lib/lounge/games/lead-ii/quiz/basicsQuiz";
import styles from "./Study.module.css";

export default function Basics({ onExit }: { onExit: () => void }) {
  const [topic, setTopic] = useState<BasicsTopic | "all">("all");
  const [questions, setQuestions] = useState<BuiltBasicsQuestion[]>();
  const lessons = BASICS_CONCEPTS.filter(item => topic === "all" || item.topic === topic);
  const count = BASICS_QUESTIONS.filter(item => topic === "all" || item.topic === topic).length;

  function start() {
    setQuestions(buildBasicsQuiz({ topic: topic === "all" ? undefined : topic }).questions);
  }

  if (questions) return (
    <Practice key={questions[0].question.id} questions={questions} back={() => setQuestions(undefined)} />
  );

  return (
    <section className={styles.page} aria-label="ECG Basics">
      <div className={styles.row}>
        <h2 data-focus tabIndex={-1}>ECG Basics</h2>
        <button onClick={onExit}>All modes</button>
      </div>
      <div className={styles.picker}>
        <select aria-label="Study topic" value={topic} onChange={e => setTopic(e.target.value as typeof topic)}>
          <option value="all">All topics</option>
          {BASICS_TOPICS.map(id => <option key={id} value={id}>{BASICS_TOPIC_LABELS[id]}</option>)}
        </select>
        {count > 0 && <button className={styles.primary} onClick={start}>Practice ({count})</button>}
      </div>
      <h3>{lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}</h3>
      {lessons.map(item => (
        <details key={item.id}>
          <summary>{item.title}</summary>
          <p>{item.summary}</p>
          <ul>{item.keyPoints.map(point => <li key={point}>{point}</li>)}</ul>
        </details>
      ))}
    </section>
  );
}

function Practice({ questions, back }: { questions: BuiltBasicsQuestion[]; back: () => void }) {
  const [list, setList] = useState(questions);
  const [misses, setMisses] = useState<BuiltBasicsQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const answered = useRef(false);

  useEffect(() => {
    if (answer) next.current?.focus();
    else title.current?.focus();
  }, [index, answer]);

  if (index === list.length) {
    return (
      <section className={styles.page} aria-label="Practice results">
        <h2 ref={title} tabIndex={-1}>{list.length - misses.length} of {list.length} correct</h2>
        <div className={styles.row}>
          <button onClick={back}>Lessons</button>
          <button className={styles.primary} onClick={() => {
            setList(misses.length ? misses : questions);
            setMisses([]);
            setIndex(0);
          }}>{misses.length ? "Retry missed" : "Practice again"}</button>
        </div>
        {misses.map(({ question }) => (
          <details key={question.id}>
            <summary>{question.prompt}</summary>
            <p>{question.explanation}</p>
          </details>
        ))}
      </section>
    );
  }

  const { question, presentedChoices } = list[index];
  const correct = isBasicsAnswerCorrect(question.id, answer);
  function choose(id: string) {
    if (answered.current || document.hidden) return;
    answered.current = true;
    const passed = isBasicsAnswerCorrect(question.id,id);
    answerFeedback(passed,{inline:true});
    setAnswer(id);
    if (!passed) setMisses([...misses, list[index]]);
  }

  return (
    <section className={styles.page} aria-label="ECG practice">
      <div className={styles.row}>
        <b>Question {index + 1} / {list.length}</b>
        <button onClick={back}>Lessons</button>
      </div>
      <h3 ref={title} tabIndex={-1}>{question.prompt}</h3>
      <div className={styles.choices}>
        {presentedChoices.map(choice => (
          <button key={choice.id} onClick={() => choose(choice.id)}
            className={choiceFeedback(answer === choice.id ? correct : undefined)}
            aria-pressed={answer === choice.id} disabled={!!answer}>{choice.text}</button>
        ))}
      </div>
      <div role="status">
        {answer && (
          <>
            <h3><Verdict passed={correct}/>{!correct && " · " + question.choices.find(c => c.id === question.correctChoiceId)?.text}</h3>
            <p>{question.explanation}</p>
            <small>{BASICS_CONCEPT_BY_ID.get(question.conceptId)?.title}</small>
          </>
        )}
      </div>
      {answer && <button ref={next} className={styles.primary}
        onClick={() => { answered.current = false; setAnswer(""); setIndex(index + 1); }}>
        {index + 1 === list.length ? "View results" : "Next question"}
      </button>}
    </section>
  );
}
