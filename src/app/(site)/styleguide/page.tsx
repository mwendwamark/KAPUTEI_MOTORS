import type { Metadata } from "next";
import { ArrowRight01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import Button from "@/components/Button/Button";
import Container from "@/components/Container/Container";
import Navbar from "@/components/Navbar/Navbar";
import Pill from "@/components/Pill/Pill";
import BottomTabs from "@/components/admin/BottomTabs";
import EmptyState from "@/components/admin/EmptyState";
import PageHeader from "@/components/admin/PageHeader";
import Panel from "@/components/admin/Panel";
import Sidebar from "@/components/admin/Sidebar";
import StatTile from "@/components/admin/StatTile";
import StatusPill from "@/components/admin/StatusPill";
import VehicleStatusFilter from "@/components/admin/VehicleStatusFilter";
import { cn } from "@/lib/cn";
import styles from "./styleguide.module.css";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: {
    index: false,
    follow: false,
  },
};

const PALETTE = [
  { token: "--black", hex: "#090909" },
  { token: "--ink", hex: "#222222" },
  { token: "--cream", hex: "#f5f4ef" },
  { token: "--white", hex: "#ffffff" },
  { token: "--slate", hex: "#464d52" },
  { token: "--purple", hex: "#383c8f" },
  { token: "--purple-bright", hex: "#5a5fd1" },
  { token: "--purple-tint", hex: "#8a8ee0" },
  { token: "--grey-light", hex: "#e6e5df" },
] as const;

const SEMANTIC_TOKENS = [
  "--surface",
  "--text",
  "--text-muted",
  "--accent",
  "--accent-fill",
  "--border",
] as const;

const LIGHT_BUTTONS = [
  { variant: "outline", tone: "black", label: "Outline / Black" },
  { variant: "solid", tone: "black", label: "Solid / Black" },
  { variant: "outline", tone: "purple", label: "Outline / Purple" },
  { variant: "solid", tone: "purple", label: "Solid / Purple" },
  { variant: "outline", tone: "danger", label: "Outline / Danger" },
  { variant: "solid", tone: "danger", label: "Solid / Danger" },
] as const;

const DARK_BUTTONS = [
  { variant: "outline", tone: "white", label: "Outline / White" },
  { variant: "solid", tone: "white", label: "Solid / White" },
  { variant: "outline", tone: "purple", label: "Outline / Purple" },
  { variant: "solid", tone: "purple", label: "Solid / Purple" },
] as const;

const ICON_POSITIONS = [
  { key: "none", position: undefined },
  { key: "before", position: "before" },
  { key: "after", position: "after" },
] as const;

function SectionHeader({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description?: string;
}) {
  return (
    <div className={styles.sectionHead}>
      <p className={styles.index}>{index}</p>
      <div>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {description ? (
          <p className={styles.sectionDescription}>{description}</p>
        ) : null}
      </div>
    </div>
  );
}

function SwatchGrid({
  tokens,
  showHex = false,
}: {
  tokens: ReadonlyArray<{ token: string; hex?: string }>;
  showHex?: boolean;
}) {
  return (
    <div className={styles.swatchGrid}>
      {tokens.map((item) => (
        <div key={item.token} className={styles.swatch}>
          <div
            className={styles.swatchColour}
            style={{ backgroundColor: `var(${item.token})` }}
          />
          <p className={styles.swatchName}>{item.token}</p>
          {showHex && item.hex ? (
            <p className={styles.swatchValue}>{item.hex}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function StyleguidePage() {
  return (
    <>
      <Navbar variant="dark-links" pathname="/styleguide" />
      <main id="main" tabIndex={-1}>
        <div className={styles.page}>
      <header className={styles.header}>
        <Container>
          <p className={styles.meta}>Temporary page</p>
          <h1 className={styles.title}>Styleguide</h1>
          <p className={styles.lede}>
            Design system and shell reference. Delete this page before launch.
          </p>
        </Container>
      </header>

      <section className={styles.section} data-surface="light">
        <Container>
          <SectionHeader
            index="01"
            title="Typography"
            description="Barlow Condensed for hero and display titles. DM Sans for body and links. Georgia for sub-section titles."
          />

          <div className={styles.typeList}>
            <div className={styles.typeRow}>
              <p className={styles.meta}>Barlow Condensed / Display XL / 600</p>
              <p className={styles.displayXl}>Kapute Motors</p>
            </div>
            <div className={styles.typeRow}>
              <p className={styles.meta}>Barlow Condensed / Display LG / 600</p>
              <p className={styles.displayLg}>Display heading</p>
            </div>
            <div className={styles.typeRow}>
              <p className={styles.meta}>Barlow Condensed / Display MD / 600</p>
              <p className={styles.displayMd}>Section heading</p>
            </div>
            <div className={styles.typeRow}>
              <p className={styles.meta}>DM Sans / Body / 16px / 400</p>
              <p className={styles.bodyText}>
                Body text is set in DM Sans at 16px. Links use the same family
                and inherit the surrounding colour.
              </p>
            </div>
            <div className={styles.typeRow}>
              <p className={styles.meta}>Georgia / Sub-section title</p>
              <p className={styles.serifTitle}>Sub-section title</p>
            </div>
          </div>
        </Container>
      </section>

      <section
        className={cn(styles.section, styles.lightSection)}
        data-surface="light"
      >
        <Container>
          <SectionHeader
            index="02"
            title="Buttons — light surface"
            description="12px type at every viewport, with compact padding and a 40px minimum height on small screens. Three icon positions for each colour variant."
          />

          <div className={styles.matrix}>
            {LIGHT_BUTTONS.map((colour) => (
              <div
                key={`${colour.variant}-${colour.tone}`}
                className={styles.matrixRow}
              >
                <p className={styles.rowLabel}>{colour.label}</p>
                <div className={styles.buttonGrid}>
                  {ICON_POSITIONS.map((item) => (
                    <Button
                      key={item.key}
                      variant={colour.variant}
                      tone={colour.tone}
                      icon={item.position ? ArrowRight01Icon : undefined}
                      iconPosition={item.position}
                    >
                      Call us
                    </Button>
                  ))}
                </div>
              </div>
            ))}
            <div className={styles.matrixRow}>
              <p className={styles.rowLabel}>Disabled / Outline</p>
              <div className={styles.buttonGrid}>
                <Button variant="outline" tone="black" disabled>
                  Call us
                </Button>
                <Button variant="solid" tone="black" disabled>
                  Call us
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section
        className={cn(styles.section, styles.darkSection)}
        data-surface="dark"
      >
        <Container>
          <SectionHeader
            index="03"
            title="Buttons — dark surface"
            description="White variants sit on photography and black pages. Purple is repeated to confirm it reads on both surfaces."
          />

          <div className={styles.matrix}>
            {DARK_BUTTONS.map((colour) => (
              <div
                key={`${colour.variant}-${colour.tone}`}
                className={styles.matrixRow}
              >
                <p className={styles.rowLabel}>{colour.label}</p>
                <div className={styles.buttonGrid}>
                  {ICON_POSITIONS.map((item) => (
                    <Button
                      key={item.key}
                      variant={colour.variant}
                      tone={colour.tone}
                      icon={item.position ? ArrowRight01Icon : undefined}
                      iconPosition={item.position}
                    >
                      Call us
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className={styles.section} data-surface="light">
        <Container>
          <SectionHeader
            index="04"
            title="Pills"
            description="Small uppercase labels with a 1px border, 11px type and no radius."
          />

          <h3 className={styles.subTitle}>Light surface</h3>
          <div className={styles.pillGrid}>
            <Pill variant="purple">Purple</Pill>
            <Pill variant="grey">Grey</Pill>
            <Pill variant="white">White</Pill>
            <Pill variant="black">Black</Pill>
          </div>

          <h3 className={cn(styles.subTitle, styles.subTitleSpaced)}>
            Dark surface
          </h3>
          <div className={styles.darkPanel} data-surface="dark">
            <div className={styles.pillGrid}>
              <Pill variant="purple">Purple</Pill>
              <Pill variant="grey">Grey</Pill>
              <Pill variant="white">White</Pill>
              <Pill variant="black">Black</Pill>
            </div>
          </div>
        </Container>
      </section>

      <section className={styles.section} data-surface="light">
        <Container>
          <SectionHeader
            index="05"
            title="Navigation"
            description="The dark-links variant sits in normal flow with a 1px bottom border. The light-links variant is absolute, transparent and needs a positioned dark parent."
          />

          <div className={styles.navBlock}>
            <p className={styles.meta}>dark-links / light surface</p>
            <div className={styles.navFrameLight} data-surface="light">
              <Navbar variant="dark-links" pathname="/styleguide" />
              <div className={styles.navFrameSpacer} />
            </div>
          </div>

          <div className={styles.navBlock}>
            <p className={styles.meta}>light-links / dark surface</p>
            <div className={styles.navFrameDark} data-surface="dark">
              <Navbar variant="light-links" pathname="/styleguide" />
              <div className={styles.navFrameSpacerDark}>
                <span>Hero image placeholder</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section
        className={cn(styles.section, styles.lightSection)}
        data-surface="light"
      >
        <Container>
          <SectionHeader
            index="06"
            title="Colour — light surface"
            description="Palette and semantic tokens on the default light surface."
          />

          <h3 className={styles.subTitle}>Palette</h3>
          <SwatchGrid tokens={PALETTE} showHex />

          <h3 className={cn(styles.subTitle, styles.subTitleSpaced)}>
            Semantic
          </h3>
          <SwatchGrid tokens={SEMANTIC_TOKENS.map((token) => ({ token }))} />

          <div className={styles.readability}>
            <p className={styles.accentText}>Accent text</p>
            <Pill variant="purple">Purple fill</Pill>
            <Button variant="outline" tone="purple">
              Purple outline
            </Button>
            <Button variant="solid" tone="purple">
              Purple solid
            </Button>
          </div>
        </Container>
      </section>

      <section
        className={cn(styles.section, styles.darkSection)}
        data-surface="dark"
      >
        <Container>
          <SectionHeader
            index="07"
            title="Colour — dark surface"
            description="The same palette and semantic tokens with the dark surface remap."
          />

          <h3 className={styles.subTitle}>Palette</h3>
          <SwatchGrid tokens={PALETTE} showHex />

          <h3 className={cn(styles.subTitle, styles.subTitleSpaced)}>
            Semantic
          </h3>
          <SwatchGrid tokens={SEMANTIC_TOKENS.map((token) => ({ token }))} />

          <div className={styles.readability}>
            <p className={styles.accentText}>Accent text</p>
            <Pill variant="purple">Purple fill</Pill>
            <Button variant="outline" tone="purple">
              Purple outline
            </Button>
            <Button variant="solid" tone="purple">
              Purple solid
            </Button>
          </div>
        </Container>
      </section>

      <section className={styles.section} data-surface="light">
        <Container>
          <SectionHeader
            index="08"
            title="Admin components"
            description="The showroom ledger shell and its editorial building blocks. Displayed in a preview frame so they can be reviewed without signing in."
          />

          <div className={styles.adminNavFrame}>
            <figure className={styles.adminPreview}>
              <figcaption className={styles.adminPreviewLabel}>
                Desktop sidebar
              </figcaption>
              <div className={styles.adminSidebarFrame}>
                <Sidebar
                  email="owner@kaputeimotors.co.ke"
                  preview
                  activeHref="/admin"
                />
              </div>
            </figure>
            <figure className={styles.adminPreview}>
              <figcaption className={styles.adminPreviewLabel}>
                Mobile bottom tabs
              </figcaption>
              <div className={styles.adminTabsFrame}>
                <BottomTabs preview activeHref="/admin/vehicles" />
              </div>
            </figure>
          </div>

          <div className={styles.adminSample} data-surface="light">
            <PageHeader
              eyebrow="Admin"
              title="Dashboard"
              headingLevel={2}
              action={
                <Button
                  href="/admin/vehicles/new"
                  variant="solid"
                  tone="black"
                  icon={PlusSignIcon}
                  iconPosition="before"
                >
                  Add vehicle
                </Button>
              }
            />

            <div className={styles.adminStats}>
              <StatTile
                label="Available"
                value={12}
                note="Ready to sell"
              />
              <StatTile
                label="Reserved"
                value={4}
                note="Held for a buyer"
              />
              <StatTile label="Sold" value={38} note="Completed sales" />
              <StatTile label="Drafts" value={3} note="Not yet published" />
            </div>

            <VehicleStatusFilter active="available" />

            <div className={styles.adminPanels}>
              <Panel title="Needs attention">
                <p className={styles.adminAttention}>
                  3 draft listings are waiting to be finished.
                </p>
                <div className={styles.adminDivider} />
                <EmptyState
                  title="No enquiries yet"
                  text="Enquiries will appear here as soon as someone contacts you from the showroom."
                />
              </Panel>

              <Panel title="Last 30 days">
                <EmptyState
                  title="Analytics appear once visitors browse"
                  text="Visitor and enquiry trends will appear here after the showroom gets traffic."
                />
              </Panel>
            </div>

            <div className={styles.adminStatusRow}>
              <StatusPill status="available" />
              <StatusPill status="reserved" />
              <StatusPill status="sold" />
              <StatusPill status="draft" />
            </div>

            <div className={styles.adminDangerRow}>
              <Button variant="outline" tone="danger">
                Delete
              </Button>
              <Button variant="solid" tone="danger">
                Delete
              </Button>
            </div>
          </div>
        </Container>
      </section>
        </div>
      </main>
    </>
  );
}
