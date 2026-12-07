import {
  getAllFounders,
  getDatasetMeta,
  getStartupMap,
  readAppState
} from "@/lib/database";
import { readServerSession } from "@/lib/auth";
import { rankFoundersForUser } from "@/lib/matcher";
import { ScoutMailApp } from "@/components/ScoutMailApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await readServerSession();
  const [state, founders, startupMap, meta] = await Promise.all([
    readAppState(session?.workspaceId),
    getAllFounders(),
    getStartupMap(),
    getDatasetMeta()
  ]);

  const rankedFounders = rankFoundersForUser(state.profile, founders, startupMap);

  return (
    <ScoutMailApp
      initialData={{
        meta,
        profile: state.profile,
        drafts: state.drafts,
        schedule: state.schedule,
        rankedFounders,
        session: session ?? { workspaceId: "", isLoggedIn: false }
      }}
    />
  );
}
