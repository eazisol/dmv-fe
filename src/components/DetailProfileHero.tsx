import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Mail,
  MapPin,
  Phone,
  ScrollText,
  User,
  type LucideIcon,
} from "lucide-react";
import { AppTooltip } from "@/components/AppTooltip";
import { TableImagePreview } from "@/components/TableImagePreview";
import { cn } from "@/lib/utils";

export type DetailProfileHighlight = {
  label: string;
  value: ReactNode;
  /** Span both columns in the highlights grid (e.g. address block). */
  wide?: boolean;
};

export type DetailProfileTag = {
  label: string;
  icon?: LucideIcon;
};

function resolveNameText(name: ReactNode, imageAlt?: string): string {
  if (typeof name === "string") return name;
  return imageAlt?.trim() ?? "";
}

function profileInitials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function MetaText({
  icon: Icon,
  children,
  tooltip,
  className,
}: {
  icon: LucideIcon;
  children: ReactNode;
  tooltip?: string;
  className?: string;
}) {
  const content = (
    <span
      className={cn(
        "inline-flex min-w-0 max-w-full items-center gap-1.5 text-xs text-muted-foreground sm:max-w-[16rem] sm:text-sm lg:max-w-[18rem]",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 truncate leading-none">{children}</span>
    </span>
  );

  if (!tooltip) return content;
  return (
    <AppTooltip content={tooltip} asChild>
      {content}
    </AppTooltip>
  );
}

export function DetailProfileHero({
  title,
  backLabel,
  backTo,
  onBack,
  headerActions,
  leading,
  name,
  subtitle,
  tags,
  imageUrl,
  imageAlt,
  status,
  email,
  phone,
  dateOfBirth,
  joiningDate,
  location,
  description,
  highlights,
  children,
  className,
}: {
  title?: string;
  backLabel?: string;
  backTo?: string;
  onBack?: { label: string; onClick: () => void };
  headerActions?: ReactNode;
  /** Custom leading visual (e.g. property icon). Replaces profile avatar when set. */
  leading?: ReactNode;
  name: ReactNode;
  subtitle?: string;
  /** Designation / trade chips shown under the name (e.g. Decorator). */
  tags?: DetailProfileTag[];
  imageUrl?: string;
  imageAlt?: string;
  status?: ReactNode;
  email?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  joiningDate?: string | null;
  /** Single-line address shown with contact details. */
  location?: string | null;
  /** Multi-line description shown below contact details. */
  description?: string | null;
  highlights?: DetailProfileHighlight[];
  children?: ReactNode;
  className?: string;
}) {
  const nameText = resolveNameText(name, imageAlt);
  const initials = profileInitials(nameText);
  const trimmedEmail = email?.trim();
  const trimmedPhone = phone?.trim();
  const trimmedDob = dateOfBirth?.trim();
  const trimmedJoiningDate = joiningDate?.trim();
  const trimmedLocation = location?.trim();
  const locationLine = trimmedLocation?.replace(/\s*\n+\s*/g, ", ");
  const trimmedDescription = description?.trim();
  const hasMeta = Boolean(
    trimmedEmail || trimmedPhone || trimmedDob || trimmedJoiningDate || locationLine,
  );
  const hasHighlights = Boolean(highlights?.length);
  const hasToolbar = Boolean(title || backTo || onBack || headerActions);

  const backControl = onBack ? (
    <AppTooltip content={onBack.label} asChild>
      <button
        type="button"
        onClick={onBack.onClick}
        aria-label={onBack.label}
        className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-md text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
    </AppTooltip>
  ) : backTo && backLabel ? (
    <AppTooltip content={backLabel} asChild>
      <Link
        to={backTo}
        aria-label={backLabel}
        className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-md text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
    </AppTooltip>
  ) : null;

  return (
    <div className={cn("card-elevated overflow-hidden", className)}>
      {hasToolbar ? (
        <div className="flex flex-col gap-2 border-b border-border px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            {backControl}
            {title ? (
              <h1 className="min-w-0 truncate font-display text-lg font-semibold tracking-tight sm:text-xl">
                {title}
              </h1>
            ) : null}
          </div>
          {headerActions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{headerActions}</div>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          "bg-muted/25 px-4 py-2 sm:px-5",
          children ? "border-b border-border" : undefined,
        )}
      >
        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-row sm:items-start sm:gap-2.5">
            {leading ?? (
              <TableImagePreview
                src={imageUrl ?? ""}
                alt={imageAlt ?? nameText}
                tooltip="View profile photo"
                className="h-11 w-11 shrink-0 rounded-full border-2 border-background shadow-sm sm:h-12 sm:w-12"
                fallback={
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-background bg-accent/90 text-sm font-semibold text-accent-foreground shadow-sm sm:h-12 sm:w-12">
                    {initials || <User className="h-5 w-5" aria-hidden />}
                  </span>
                }
              />
            )}

            <div className="min-w-0 w-full flex-1 text-center sm:text-left">
              <div className="flex min-w-0 flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                <h2 className="min-w-0 max-w-full truncate font-display text-lg font-semibold tracking-tight sm:text-xl">
                  {name}
                </h2>
                {status}
              </div>
              {tags?.length ? (
                <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                  {tags.map((tag, index) => {
                    const Icon = tag.icon;
                    return (
                      <span
                        key={`${tag.label}-${index}`}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                      >
                        {Icon ? <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden /> : null}
                        <span className="truncate">{tag.label}</span>
                      </span>
                    );
                  })}
                </div>
              ) : subtitle ? (
                <p className="mt-0.5 break-words text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
              ) : null}
              {hasMeta ? (
                <div className="mt-1.5 flex min-w-0 flex-col items-center gap-1 sm:items-start">
                  {trimmedEmail || trimmedPhone || trimmedDob || trimmedJoiningDate ? (
                    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-start">
                      {trimmedEmail ? (
                        <MetaText icon={Mail} tooltip={trimmedEmail}>
                          {trimmedEmail}
                        </MetaText>
                      ) : null}
                      {trimmedPhone ? (
                        <MetaText icon={Phone} tooltip={trimmedPhone}>
                          {trimmedPhone}
                        </MetaText>
                      ) : null}
                      {trimmedDob ? (
                        <MetaText icon={Calendar} tooltip={trimmedDob}>
                          {trimmedDob}
                        </MetaText>
                      ) : null}
                      {trimmedJoiningDate ? (
                        <MetaText
                          icon={CalendarCheck}
                          tooltip={`Joined ${trimmedJoiningDate}`}
                        >
                          Joined {trimmedJoiningDate}
                        </MetaText>
                      ) : null}
                    </div>
                  ) : null}
                  {locationLine ? (
                    <div className="flex min-w-0 max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-start">
                      <MetaText
                        icon={MapPin}
                        tooltip={locationLine}
                        className="sm:max-w-md lg:max-w-lg"
                      >
                        {locationLine}
                      </MetaText>
                    </div>
                  ) : null}
                </div>
              ) : null}
              {trimmedDescription ? (
                <div className="mt-1 flex min-w-0 items-start justify-center gap-1.5 text-xs text-muted-foreground sm:justify-start sm:text-sm">
                  <ScrollText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                  <span className="min-w-0 break-words whitespace-pre-line leading-relaxed">
                    {trimmedDescription}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {hasHighlights ? (
            <dl
              className={cn(
                "grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-3",
                "lg:ml-auto lg:w-[min(100%,22rem)] lg:shrink-0 lg:grid-cols-2 lg:border-l lg:border-border lg:pl-4",
                "xl:w-[min(100%,28rem)] xl:grid-cols-3",
              )}
            >
              {highlights!.map((item) => {
                const valueText =
                  typeof item.value === "string" || typeof item.value === "number"
                    ? String(item.value)
                    : undefined;
                const showTip =
                  Boolean(valueText) && valueText !== "—" && !item.wide;

                return (
                  <AppTooltip
                    key={item.label}
                    content={valueText ?? ""}
                    disabled={!showTip}
                    asChild
                  >
                    <div
                      className={cn(
                        "min-w-0 overflow-hidden rounded-md border border-border/80 bg-card px-2.5 py-1.5",
                        item.wide && "col-span-full",
                      )}
                    >
                      <dt className="truncate text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        {item.label}
                      </dt>
                      <dd
                        className={cn(
                          "mt-0.5 truncate text-xs font-semibold text-foreground",
                          item.wide &&
                            "whitespace-pre-line break-words font-normal leading-relaxed text-muted-foreground",
                        )}
                      >
                        {item.value}
                      </dd>
                    </div>
                  </AppTooltip>
                );
              })}
            </dl>
          ) : null}
        </div>
      </div>
      {children ? <div className="space-y-4 p-4 sm:p-5">{children}</div> : null}
    </div>
  );
}
