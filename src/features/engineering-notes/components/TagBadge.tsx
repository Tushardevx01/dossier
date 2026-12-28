import type {
  ArticleCategory,
  ArticleDifficulty,
} from "@/features/engineering-notes/types/article";

type TagBadgeType = "category" | "level";

interface TagBadgeProps {
  type: TagBadgeType;
  label: ArticleCategory | ArticleDifficulty | string;
}

const DEFAULT_CATEGORY_TONE = "border-border/80 bg-muted/75 text-foreground/90";

const categoryClasses: Record<ArticleCategory, string> = {
  Architecture: DEFAULT_CATEGORY_TONE,
  DevOps: DEFAULT_CATEGORY_TONE,
  Performance: DEFAULT_CATEGORY_TONE,
  "Full-Stack": DEFAULT_CATEGORY_TONE,
  Infrastructure: DEFAULT_CATEGORY_TONE,
  Data: DEFAULT_CATEGORY_TONE,
  Engineering: DEFAULT_CATEGORY_TONE,
  Systems: DEFAULT_CATEGORY_TONE,
};

const levelClasses: Record<ArticleDifficulty, string> = {
  Beginner:
    "border-emerald-600/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Intermediate:
    "border-blue-600/35 bg-blue-500/10 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  Advanced:
    "border-amber-600/35 bg-amber-500/10 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
};

export function TagBadge({ type, label }: TagBadgeProps) {
  const toneClass =
    type === "category"
      ? (categoryClasses[label as ArticleCategory] ?? DEFAULT_CATEGORY_TONE)
      : (levelClasses[label as ArticleDifficulty] ?? DEFAULT_CATEGORY_TONE);

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wide leading-none whitespace-nowrap transition-opacity duration-200 hover:opacity-90 ${toneClass}`}
    >
      {label}
    </span>
  );
}
