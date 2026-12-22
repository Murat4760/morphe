export interface StarReview {
  rating: number;
  title: string;
  body: string;
  author: string;
  date: string;
  verified?: boolean;
}

export interface StarReviewStackProps {
  reviews: StarReview[];
}

function Star({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={active ? "size-4" : "size-4 text-gray-200"}
    >
      <path
        d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.8L10 14.9l-5.2 2.62.99-5.8-4.21-4.1 5.82-.85z"
      />
    </svg>
  );
}

export default function StarReviewStack({ reviews }: StarReviewStackProps) {
  return (
    <ul className="mx-auto max-w-2xl space-y-4">
      {reviews.map((review) => {
        const rating = Math.max(0, Math.min(5, Math.round(review.rating)));
        return (
          <li className="rounded-lg border border-gray-200 p-6" key={`${review.author}-${review.title}`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-0.5 text-amber-500">
                <span className="sr-only">Rated {rating} out of 5 stars</span>
                {Array.from({ length: 5 }, (_, index) => (
                  <Star active={index < rating} key={index} />
                ))}
              </div>

              {review.verified ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="size-3.5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Verified booking
                </span>
              ) : null}
            </div>

            <p className="mt-3 text-sm font-medium text-gray-900">{review.title}</p>

            <p className="mt-1 text-sm text-gray-600">{review.body}</p>

            <p className="mt-3 text-xs text-gray-500">{review.author} · {review.date}</p>
          </li>
        );
      })}
    </ul>
  );
}
