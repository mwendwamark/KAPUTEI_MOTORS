import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import styles from "./Button.module.css";

type Variant = "outline" | "solid";
type Tone = "white" | "black" | "purple" | "danger";
type IconPosition = "before" | "after";

type BaseProps = {
  children: ReactNode;
  variant?: Variant;
  tone?: Tone;
  icon?: IconSvgElement;
  iconPosition?: IconPosition;
  fullWidth?: boolean;
  className?: string;
};

type ButtonElementProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  keyof BaseProps
>;

type LinkElementProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof BaseProps | "href"
> & {
  prefetch?: boolean;
};

export type ButtonProps =
  | (BaseProps & { href?: undefined } & ButtonElementProps)
  | (BaseProps & { href: string } & LinkElementProps);

export default function Button({
  variant = "outline",
  tone = "white",
  icon,
  iconPosition = "after",
  fullWidth = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = cn(
    styles.button,
    styles[variant],
    styles[tone],
    fullWidth && styles.fullWidth,
    className,
  );

  const iconNode = icon ? (
    <span className={styles.icon} aria-hidden="true">
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.5} />
    </span>
  ) : null;

  const content = (
    <>
      {iconPosition === "before" ? iconNode : null}
      <span className={styles.label}>{children}</span>
      {iconPosition === "after" ? iconNode : null}
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest as { href: string } & LinkElementProps;

    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const buttonProps = rest as ButtonElementProps;

  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? "button"}
      className={classes}
    >
      {content}
    </button>
  );
}
