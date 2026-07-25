type Step = {
  title: string;
  body: string;
  visual?: string;
  challenge?: string;
};

type LessonStepsProps = {
  steps: Step[];
};

export function LessonSteps({ steps }: LessonStepsProps) {
  return (
    <section className="lessonStack">
      {steps.map((step, index) => (
        <article className="lessonStep card" key={step.title}>
          <div className="stepNumber">{index + 1}</div>
          <div>
            <p className="eyebrow">Lesson step</p>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
            {step.visual ? <pre className="diagram">{step.visual}</pre> : null}
            {step.challenge ? <div className="challengeBox"><strong>Challenge:</strong> {step.challenge}</div> : null}
          </div>
        </article>
      ))}
    </section>
  );
}
