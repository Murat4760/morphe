export interface NumberedStep {
  title: string;
  description: string;
}

export interface NumberedStepsProps {
  title: string;
  description: string;
  steps: NumberedStep[];
  headingId?: string;
  className?: string;
}

export default function NumberedSteps({
  title,
  description,
  steps,
  headingId = "how-title",
  className = "",
}: NumberedStepsProps) {
  return (
    <section aria-labelledby={headingId} className={`@container w-full bg-white text-gray-900 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id={headingId} className="text-3xl font-bold text-gray-900 sm:text-4xl">
            {title}
          </h2>

          <p className="mt-4 text-lg text-pretty text-gray-600">
            {description}
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 @md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="relative rounded-lg border border-gray-200 p-6">
              <span
                className="inline-flex size-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white"
                aria-hidden="true"
              >
                {index + 1}
              </span>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">{step.title}</h3>

              <p className="mt-2 text-pretty text-gray-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
