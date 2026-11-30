import type { Match } from "@/lib/types";
import { similarityPercent } from "@/lib/types";

type MatchResultProps = {
  match: Match;
  headingLevel?: "h1" | "h2";
};

export function MatchResult({ match, headingLevel = "h2" }: MatchResultProps) {
  const percent = similarityPercent(match.similarity);
  const Heading = headingLevel;

  return (
    <div>
      <Heading className="text-2xl font-semibold tracking-tight text-ink">
        {match.commonName}
      </Heading>
      <p className="mt-1 text-base italic text-muted">{match.scientificName}</p>

      <div className="mt-6">
        <p className="text-sm text-muted">Similarity</p>
        <p className="mt-1 text-xl font-semibold tabular-nums text-ink">
          {percent}%
        </p>
        <div
          className="mt-2 h-2 w-full rounded-sm bg-bar-track"
          role="meter"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${percent} percent visual similarity`}
        >
          <div
            className="h-full rounded-sm bg-forest transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-[13px] leading-snug text-muted">
          How closely this photo matches the reference for that species. A higher
          score is a closer visual match, not a confirmed identification.
        </p>
      </div>

      <p className="mt-5 text-[15px] leading-[1.6] text-ink">{match.summary}</p>

      <div className="mt-6 border-t border-line pt-4">
        <p className="text-[13px] leading-relaxed text-muted">
          For learning only. This score is a visual match, not a confirmed
          identification, and not a reason to eat anything. The identification
          service is not connected yet, so this is a sample match. The same photo
          always returns the same result.
        </p>
      </div>
    </div>
  );
}

export function MatchResultWithPhoto({
  imageUrl,
  imageAlt,
  match,
  headingLevel = "h2",
}: MatchResultProps & {
  imageUrl: string;
  imageAlt: string;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr] md:items-start">
      <div className="flex items-center justify-center rounded-[8px] bg-well p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={imageAlt}
          className="max-h-[360px] w-full object-contain"
        />
      </div>
      <MatchResult match={match} headingLevel={headingLevel} />
    </div>
  );
}