// Individual advisor records (DA-01 §5). One record each; the pages hold no copy.
// Only facts James or Miriam have stated are recorded. A null field means "not supplied":
// the page says so on the preview and publishes nothing in its place.
// publicationState "inReview" keeps the page out of search and out of the sitemap.

export type AgentKey = "james" | "miriam";

export type AgentRecord = {
  _id: string;
  key: AgentKey;
  path: string;
  name: string;
  role: string;
  publicationState: "inReview" | "approved";
  seo: { title: string; description: string; status: "proposed" | "approved" };
  facts: string[]; // stated by the person; shown as written
  biography: string | null;
  portrait: null; // Cloudinary public ID once a portrait is supplied and the repository is private
  focus: { status: "ownerSupplied" | "proposed"; items: string[] };
  appointmentUrl: string | null;
  lending: { nmls: string; note: string; noteStatus: "proposed" | "approved" } | null;
};

export const agents: Record<AgentKey, AgentRecord> = {
  james: {
    _id: "agent-james-papagno",
    key: "james",
    path: "/james/",
    name: "James Papagno",
    role: "Real Estate Associate, Brown Harris Stevens",
    publicationState: "inReview",
    seo: {
      title: "James Papagno | Real Estate Associate | Brown Harris Stevens",
      description:
        "James Papagno, Real Estate Associate with Brown Harris Stevens. South Florida, the Florida Keys, Sanibel, Captiva, North Captiva and Useppa Island.",
      status: "proposed",
    },
    facts: ["36 years representing buyers, sellers and investors."],
    biography: null,
    portrait: null,
    // DA-01 §5, as supplied by the owner.
    focus: {
      status: "ownerSupplied",
      items: ["Real estate", "Investments", "Waterfront and second homes", "Land", "Construction", "Mortgage education"],
    },
    appointmentUrl: null,
    // The mortgage licence is shown by ID only and kept apart from brokerage services.
    lending: {
      nmls: "461234",
      note: "James also holds a mortgage loan originator licence. Mortgage services are separate from the real estate brokerage services of Brown Harris Stevens.",
      noteStatus: "proposed",
    },
  },
  miriam: {
    _id: "agent-miriam-papagno",
    key: "miriam",
    path: "/miriam/",
    name: "Miriam Papagno",
    role: "Real Estate Associate, Brown Harris Stevens",
    publicationState: "inReview",
    seo: {
      title: "Miriam Papagno | Real Estate Associate | Brown Harris Stevens",
      description:
        "Miriam Papagno, Real Estate Associate with Brown Harris Stevens. South Florida, the Florida Keys, Sanibel, Captiva, North Captiva and Useppa Island. Se habla español.",
      status: "proposed",
    },
    facts: [],
    biography: null,
    portrait: null,
    // DA-01 §5: proposed categories only. Miriam confirms before release.
    focus: {
      status: "proposed",
      items: ["Residential buying and selling", "Relocation", "Lifestyle and community guidance"],
    },
    appointmentUrl: null,
    lending: null,
  },
};

export const agentList: AgentRecord[] = [agents.james, agents.miriam];
