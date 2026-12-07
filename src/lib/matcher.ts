import type {
  FounderRecord,
  RankedFounder,
  ScoreBreakdown,
  StartupInfo,
  UserProfile
} from "./types";

function tokenize(items: string[]): Set<string> {
  const tokens = new Set<string>();
  for (const item of items) {
    const lower = item.toLowerCase();
    tokens.add(lower.trim());
    for (const part of lower.split(/[^a-z0-9+.#]+/)) {
      const clean = part.trim();
      if (clean.length >= 2) tokens.add(clean);
    }
  }
  return tokens;
}

function cleanCompanyName(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, "")
    .replace(/\b(swe|intern|engineer|pm|lead|software|developer|contributor)\b/gi, "")
    .trim()
    .toLowerCase();
}

export function rankFoundersForUser(
  profile: UserProfile,
  founders: FounderRecord[],
  startupMap: Map<string, StartupInfo>
): RankedFounder[] {
  const hasProfileFacts =
    profile.education.length > 0 ||
    profile.pastCompanies.length > 0 ||
    profile.skills.length > 0 ||
    profile.interests.length > 0 ||
    Boolean(profile.resumeFilename);

  const userSchools = profile.education.map((e) => e.institution.toLowerCase());
  const userCompanies = profile.pastCompanies.map(cleanCompanyName).filter(Boolean);
  const userInterests = tokenize([...profile.interests, ...profile.targetRoles]);
  const userLocations = profile.targetLocations.map((l) => l.toLowerCase());
  const userPrimaryCity = profile.location.toLowerCase();
  const userOpenSource =
    profile.clubsAndActivities.some((c) => /open[-\s]*source/i.test(c)) ||
    profile.interests.some((i) => /open[-\s]*source/i.test(i));

  const scored = founders
    .map((founder) => {
      const startup = startupMap.get(founder.companyId);
      if (!startup) return null;

      const reasons: string[] = [];
      const connectionTags: string[] = [];

      // 1. Education / Alma Mater Overlap (0 - 25)
      let educationScore = 0;
      const founderUniLower = founder.university.toLowerCase();
      const matchedSchool = userSchools.find(
        (s) =>
          s.length >= 3 &&
          (founderUniLower.includes(s) ||
            (s.includes("iit") && founderUniLower.includes("iit")) ||
            (s.includes("bits") && founderUniLower.includes("bits")) ||
            (s.includes("nit") && founderUniLower.includes("nit")) ||
            (s.includes("iiit") && founderUniLower.includes("iiit")))
      );

      if (matchedSchool) {
        const exactMatch = founderUniLower.includes(matchedSchool);
        educationScore = exactMatch ? 25 : 15;
        const label = exactMatch
          ? profile.education.find((e) => e.institution.toLowerCase() === matchedSchool)?.institution ||
            founder.university
          : "IIT/NIT/BITS Alumni Network";
        connectionTags.push(label);
        reasons.push(
          exactMatch
            ? `Shared alma mater: both you and ${founder.name} studied at ${label}.`
            : `Shared engineering alumni ecosystem (${founder.university}).`
        );
      }

      // 2. Past Company & Ecosystem Overlap (0 - 20)
      let companyScore = 0;
      const founderPast = founder.pastCompanies.map((c) => c.toLowerCase());
      const sharedPast = userCompanies.find((uc) =>
        founderPast.some((fp) => fp.includes(uc) || uc.includes(fp))
      );

      if (sharedPast) {
        companyScore = 20;
        const displayName =
          founder.pastCompanies.find((fp) => fp.toLowerCase().includes(sharedPast)) || sharedPast;
        connectionTags.push(`ex-${displayName}`);
        reasons.push(`Shared past company experience (${displayName}).`);
      } else if (
        userOpenSource &&
        (founder.topics.some((t) => /open[-\s]*source/i.test(t)) ||
          startup.techStack.some((t) => /open[-\s]*source/i.test(t)))
      ) {
        companyScore = 14;
        connectionTags.push("Open Source");
        reasons.push(`Both care deeply about open-source software (${startup.name} builds in the open).`);
      }

      // 3. Skills & Tech Stack Fit (0 - 25)
      const stackTokens = tokenize([...startup.techStack, ...founder.topics]);
      const matchedSkills: string[] = [];
      for (const skill of profile.skills) {
        const sLower = skill.toLowerCase();
        if (
          stackTokens.has(sLower) ||
          startup.techStack.some((t) => t.toLowerCase().includes(sLower) || sLower.includes(t.toLowerCase()))
        ) {
          matchedSkills.push(skill);
        }
      }
      // Bonus if projects mention keywords from startup hooks
      const hookText = startup.productHooks.join(" ").toLowerCase();
      const projectMatch = profile.projects.some((p) => {
        const words = p.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
        return words.some((w) => hookText.includes(w));
      });

      const skillScore = Math.min(25, matchedSkills.length * 6 + (projectMatch ? 6 : 0));
      if (matchedSkills.length > 0) {
        connectionTags.push(matchedSkills[0]);
        reasons.push(
          `Direct stack overlap on ${matchedSkills.slice(0, 3).join(", ")} with ${startup.name}.`
        );
      }

      // 4. Domain & Stage Affinity (0 - 20)
      let domainScore = 0;
      const sectorLower = `${startup.sector} ${startup.summary} ${founder.topics.join(" ")}`.toLowerCase();
      const matchedInterests: string[] = [];
      for (const interest of profile.interests) {
        const tokens = interest.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
        if (tokens.some((t) => sectorLower.includes(t))) {
          matchedInterests.push(interest);
        }
      }
      const stageMatch =
        hasProfileFacts &&
        profile.targetStages.some((st) =>
          startup.stage.toLowerCase().includes(st.toLowerCase())
        );
      domainScore = hasProfileFacts
        ? Math.min(20, matchedInterests.length * 8 + (stageMatch ? 6 : 2))
        : 0;
      if (matchedInterests.length > 0) {
        connectionTags.push(matchedInterests[0]);
        reasons.push(
          `Strong domain alignment in ${matchedInterests.slice(0, 2).join(" & ")} (${startup.stage}).`
        );
      } else if (stageMatch) {
        reasons.push(`Matches your target ${startup.stage} startup stage.`);
      }

      // 5. Location Fit (0 - 10)
      let locationScore = hasProfileFacts ? 2 : 0;
      const cityLower = startup.hqCity.toLowerCase();
      if (
        (userPrimaryCity.length >= 2 && cityLower.includes(userPrimaryCity)) ||
        userLocations.some((l) => l.length >= 2 && cityLower.includes(l))
      ) {
        locationScore = 10;
        if (!connectionTags.includes(startup.hqCity)) {
          connectionTags.push(startup.hqCity);
        }
        reasons.push(`Based in ${startup.hqCity}, matching your location preference.`);
      } else if (hasProfileFacts && (userInterests.has("remote") || cityLower.includes("remote"))) {
        locationScore = 8;
      }

      const breakdown: ScoreBreakdown = {
        education: educationScore,
        pastCompanies: companyScore,
        skills: skillScore,
        domainAndStage: domainScore,
        location: locationScore
      };

      const rawTotal =
        educationScore + companyScore + skillScore + domainScore + locationScore;
      const totalScore = hasProfileFacts
        ? Math.min(99, Math.max(8, rawTotal))
        : 0;

      if (reasons.length === 0) {
        reasons.push(
          hasProfileFacts
            ? `${startup.name} (${startup.sector}) is building high-velocity products in ${startup.hqCity}.`
            : `Upload your CV or add skills/interests in Background to calculate a personalized match for ${startup.name}.`
        );
      }

      const primaryConnection =
        connectionTags[0] || startup.sector.split("/")[0].trim();

      return {
        rank: 0,
        founder,
        startup,
        score: totalScore,
        breakdown,
        primaryConnection,
        connectionTags: Array.from(new Set(connectionTags)).slice(0, 4),
        relevanceReasons: reasons.slice(0, 4)
      };
    })
    .filter((item): item is RankedFounder => item !== null)
    .sort((a, b) => b.score - a.score || a.founder.name.localeCompare(b.founder.name));

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1
  }));
}
