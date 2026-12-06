"use client";

import { useEffect, useState } from "react";

type Target = {
  tag: string;
  label: string;
  width: number;
  height: number;
};

export default function PreviewMeasurements() {
  const [report, setReport] = useState("");

  useEffect(() => {
    const measure = () => {
      const shell = document.querySelector("[data-admin-shell]");
      const page = document.querySelector<HTMLElement>("[data-add-vehicle]");
      const actions = document.querySelector<HTMLElement>(
        "[data-vehicle-actions]",
      );
      const targets: Target[] = shell
        ? Array.from(
            shell.querySelectorAll<HTMLElement>(
              "button, input, select, textarea, a[href]",
            ),
          )
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              return (
                rect.width > 0 &&
                rect.height > 0 &&
                style.display !== "none" &&
                style.visibility !== "hidden"
              );
            })
            .map((element) => {
              const rect = element.getBoundingClientRect();
              return {
                tag: element.tagName.toLowerCase(),
                label:
                  element.getAttribute("aria-label") ||
                  element.getAttribute("name") ||
                  element.textContent?.trim().slice(0, 40) ||
                  "",
                width: Math.round(rect.width),
                height: Math.round(rect.height),
              };
            })
        : [];

      const small = targets.filter(
        (target) => target.width < 44 || target.height < 44,
      );
      const actionsStyle = actions ? getComputedStyle(actions) : null;
      const actionsRect = actions?.getBoundingClientRect();

      setReport(
        JSON.stringify(
          {
            viewport: {
              width: window.innerWidth,
              height: window.innerHeight,
            },
            overflow: {
              html:
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth,
              body:
                document.body.scrollWidth - document.body.clientWidth,
            },
            page: page
              ? {
                  width: Math.round(page.getBoundingClientRect().width),
                  left: Math.round(page.getBoundingClientRect().left),
                }
              : null,
            actions: actionsRect
              ? {
                  position: actionsStyle?.position,
                  top: Math.round(actionsRect.top),
                  bottom: Math.round(actionsRect.bottom),
                  height: Math.round(actionsRect.height),
                }
              : null,
            bottomTabs: document.querySelectorAll(
              "[data-admin-bottom-tabs]",
            ).length,
            targetCount: targets.length,
            smallTargets: small,
          },
          null,
          2,
        ),
      );
    };

    measure();
    const timer = window.setTimeout(measure, 500);
    window.addEventListener("resize", measure);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <pre
      id="preview-measurements"
      style={{
        margin: "24px 0",
        padding: 16,
        border: "1px solid #b3261e",
        background: "#fff",
        fontSize: 12,
        whiteSpace: "pre-wrap",
      }}
    >
      {report}
    </pre>
  );
}
