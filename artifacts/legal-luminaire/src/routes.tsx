import React, { Suspense, lazy, useState, type ComponentType, type ReactNode } from "react";
import { Link, Switch, Route, Redirect, useLocation, useParams } from "wouter";
import { useCaseContext } from "@/context/CaseContext";
import { featureFlags } from "@/config/featureFlags";
import { LEGACY_FLAT_PATHS, DEFAULT_CASE_ID } from "@/config/navigation";
import { Layout } from "@/components/layout/Layout";
import type { LpsRoute, FlatRoute } from "@/types";
import { isLpsRoute, LPS_ROUTE_MAP } from "@/types";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { CardSkeleton, Shimmer } from "@/components/ui/skeleton-loaders";

// Lazy load components for code splitting
const NotFound = lazy(() => import("@/pages/not-found"));
// Auth — placeholder route so a 401 redirect lands on a real page (E8)
const LoginPage = lazy(() => import("@/pages/LoginPage"));
// Week 1 — hidden /system/flags dev route (bilingual flag inspector)
// Works under Netlify SPA redirects (/* → /index.html 200).
const SystemFlagsPage = lazy(() => import("@/pages/SystemFlagsPage"));
const Home = lazy(() => import("@/pages/Home"));
const DischargeApplication = lazy(() => import("@/pages/DischargeApplication"));
const CaseResearch = lazy(() => import("@/pages/CaseResearch"));
const CrossReferenceMatrix = lazy(() => import("@/pages/CrossReferenceMatrix"));
const FilingChecklist = lazy(() => import("@/pages/FilingChecklist"));
const OralArguments = lazy(() => import("@/pages/OralArguments"));
const CaseIntakeAssistant = lazy(() => import("@/pages/CaseIntakeAssistant"));
const AIResearchEngine = lazy(() => import("@/pages/AIResearchEngine"));
const AIDraftEngine = lazy(() => import("@/pages/AIDraftEngine"));
const DefenceReply = lazy(() => import("@/pages/DefenceReply"));
const VerificationPanel = lazy(() => import("@/pages/VerificationPanel"));
const ForensicFAQ = lazy(() => import("@/pages/ForensicFAQ"));
const SafeDraftPage = lazy(() => import("@/pages/SafeDraftPage"));
const NoticeReplyPage = lazy(() => import("@/pages/NoticeReplyPage"));
const DischargeApplicationPrint = lazy(() => import("@/pages/DischargeApplicationPrint"));
const InfraArbBrowser = lazy(() => import("@/pages/InfraArbBrowser"));
const DemoCaseBrowser = lazy(() => import("@/pages/DemoCaseBrowser"));
const StandardsValidity = lazy(() => import("@/pages/StandardsValidity"));
const SessionWorkspace = lazy(() => import("@/pages/session-workspace"));
const DraftViewer = lazy(() => import("@/pages/draft-viewer"));
// Week 10: Chronology Studio & Deadline Board
const ChronologyPage = lazy(() => import("@/pages/ChronologyPage"));
const DeadlinePage = lazy(() => import("@/pages/DeadlinePage"));
// Draft Multiplication — derivative drafts (document family)
const DraftFamilyPanel = lazy(() => import("@/pages/DraftFamilyPanel"));
// Pleading Chain Engine — one draft → full connected variant family
const DraftVariantsPage = lazy(() => import("@/pages/DraftVariantsPage"));
// Week 12: Accuracy Academy
const AccuracyAcademyPage = lazy(() => import("@/pages/AccuracyAcademyPage"));
// Brief Drafting Studio — stage-wise drafting with tier-labelled sources (Lovable port)
const BriefDraftPage = lazy(() => import("@/pages/BriefDraftPage"));

// Statutory Competition Features (statutory feature parity)
const CourtCaseTrackerPage    = lazy(() => import("@/pages/CourtCaseTrackerPage"));
const ClientMatterPage        = lazy(() => import("@/pages/ClientMatterPage"));
const LitigationWorkflowPage  = lazy(() => import("@/pages/LitigationWorkflowPage"));
const AIAgentsDashboardPage   = lazy(() => import("@/pages/AIAgentsDashboardPage"));
const HowToUsePage            = lazy(() => import("@/pages/HowToUsePage"));
const AboutCreatorPage        = lazy(() => import("@/pages/AboutCreatorPage"));
// Bilingual Generator
const BilingualGeneratorPage  = lazy(() => import("@/pages/BilingualGeneratorPage"));
// Bilingual Draft Studio — side-by-side Hindi+English with discrepancy checking + citation gate
const BilingualDraftPage      = lazy(() => import("@/pages/BilingualDraftPage"));
// Chamber Mode — multi-lawyer role-based access (Phase 4)
const ChamberModePage         = lazy(() => import("@/pages/ChamberModePage"));
// Court Formatter — court-specific caption + cause title generator (Phase 5)
const CourtFormatterPage      = lazy(() => import("@/pages/CourtFormatterPage"));
// LDR Common — shared LDR section component used as standalone route
const LDR_CommonPage          = lazy(() => import("@/pages/LDR_CommonPage"));
const UserManualPrintPage     = lazy(() => import("@/pages/UserManualPrintPage"));
// Week 01 Kiro — Drafting Intake Examples EX-001..EX-011
const IntakeExamplesPage      = lazy(() => import("@/pages/IntakeExamplesPage"));
// Rajasthan Tutorial Samples — 30 intake → repository-draw pairs (tutorial-data/)
const TutorialPairsPage       = lazy(() => import("@/pages/TutorialPairsPage"));
const TutorialPairDraftPage   = lazy(() => import("@/pages/TutorialPairDraftPage"));

// Week 04 Drafting Intake Examples EX-033..EX-041 — one data-driven page (D-3)
const ExamplePage = lazy(() => import("@/pages/ExamplePage"));

// Phase 3-6 Intelligence Pages
const CitationGraphPage = lazy(() => import("@/pages/CitationGraphPage"));
const CaseSimilarityPage = lazy(() => import("@/pages/CaseSimilarityPage"));
const JudgeAnalyticsPage = lazy(() => import("@/pages/JudgeAnalyticsPage"));
const CopilotPage = lazy(() => import("@/pages/CopilotPage").then(m => ({ default: m.CopilotPage })));

// Citation-Explorer merge
const CitationSearchPage = lazy(() => import("@/pages/CitationSearchPage"));
const CitationAuthorityPage = lazy(() => import("@/pages/CitationAuthorityPage"));

// Defense Master Pages
const CrossCheckReport = lazy(() => import("@/pages/CrossCheckReport"));
const DefenseBrief = lazy(() => import("@/pages/DefenseBrief"));
const FslAnalysis = lazy(() => import("@/pages/FslAnalysis"));
const StandardsIndex = lazy(() => import("@/pages/StandardsIndex"));

// Document Review Pages
const LDR_ComparisonPage = lazy(() => import("@/pages/LDR_ComparisonPage"));
const LDR_HomePage = lazy(() => import("@/pages/LDR_HomePage"));
const LDR_MotionPage = lazy(() => import("@/pages/LDR_MotionPage"));
const LDR_PacketPage = lazy(() => import("@/pages/LDR_PacketPage"));
const LDR_PrecedentsPage = lazy(() => import("@/pages/LDR_PrecedentsPage"));
const LDR_PrintPage = lazy(() => import("@/pages/LDR_PrintPage"));
const LDR_ReplyPage = lazy(() => import("@/pages/LDR_ReplyPage"));
const LDR_StandardsPage = lazy(() => import("@/pages/LDR_StandardsPage"));
const LDR_TimelinePage = lazy(() => import("@/pages/LDR_TimelinePage"));
const LDR_VerificationPage = lazy(() => import("@/pages/LDR_VerificationPage"));

// Precedent Search Pages
const LPS_DefencePage = lazy(() => import("@/pages/LPS_DefencePage"));
const LPS_HomePage = lazy(() => import("@/pages/LPS_HomePage"));
const LPS_PrecedentsPage = lazy(() => import("@/pages/LPS_PrecedentsPage"));
const LPS_PrintLetterPage = lazy(() => import("@/pages/LPS_PrintLetterPage"));
const LPS_SampleAnalysisPage = lazy(() => import("@/pages/LPS_SampleAnalysisPage"));
const LPS_StandardsPage = lazy(() => import("@/pages/LPS_StandardsPage"));

const InfraArbClaimPage = lazy(() => import("@/pages/InfraArbClaimPage"));

// Lazy load heavy view components
const DynamicDashboardView = lazy(() => import("@/components/views/DynamicDashboardView").then(module => ({ default: module.DynamicDashboardView })));
const CaseSelector = lazy(() => import("@/components/case-selector").then(module => ({ default: module.CaseSelector })));
const CaseLawView = lazy(() => import("@/components/views/CaseLawView").then(module => ({ default: module.CaseLawView })));
const StandardsView = lazy(() => import("@/components/views/StandardsView").then(module => ({ default: module.StandardsView })));
const TimelineView = lazy(() => import("@/components/views/TimelineView").then(module => ({ default: module.TimelineView })));
const DocumentsView = lazy(() => import("@/components/views/DocumentsView").then(module => ({ default: module.DocumentsView })));
const UploadView = lazy(() => import("@/components/views/UploadView").then(module => ({ default: module.UploadView })));
const ChatView = lazy(() => import("@/components/views/ChatView").then(module => ({ default: module.ChatView })));
const OmniDropzone = lazy(() => import("@/components/views/OmniDropzone").then(module => ({ default: module.OmniDropzone })));
const DraftingView = lazy(() => import("@/components/views/DraftingView").then(module => ({ default: module.DraftingView })));
const MatterDraftingStudio = lazy(() => import("@/pages/MatterDraftingStudio"));
const BriefWorkspacePage = lazy(() => import("@/pages/BriefWorkspacePage"));
const DraftTemplateLibraryPage = lazy(() => import("@/pages/DraftTemplateLibraryPage"));
const ReviewQueueView = lazy(() => import("@/components/views/ReviewQueueView").then(module => ({ default: module.ReviewQueueView })));
const ResearchImprovementView = lazy(() => import("@/components/views/ResearchImprovementView").then(module => ({ default: module.ResearchImprovementView })));

// Loading fallback component — content-aware bilingual skeleton layout
// (W14 §6b hardening: replaces bare spinner with multi-row shimmer cards)
const LoadingFallback = (): React.JSX.Element => (
  <div
    className="p-6 space-y-6"
    role="status"
    aria-label="पेज लोड हो रहा है… / Loading page content…"
  >
    {/* Header row: title + action chips */}
    <div className="flex flex-wrap items-center gap-3 justify-between">
      <div className="space-y-2">
        <Shimmer className="h-7 w-72 sm:w-96" />
        <Shimmer className="h-4 w-56 sm:w-80" />
      </div>
      <div className="flex gap-2">
        <Shimmer className="h-9 w-24 rounded-md" />
        <Shimmer className="h-9 w-20 rounded-md" />
      </div>
    </div>

    {/* Stat / metric cards row */}
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border rounded-xl p-4 text-center space-y-2">
          <Shimmer className="h-8 w-10 mx-auto" />
          <Shimmer className="h-3 w-16 mx-auto" />
        </div>
      ))}
    </div>

    {/* Tab / filter bar */}
    <div className="flex gap-2 flex-wrap border-b border-border pb-2 overflow-x-auto">
      {Array.from({ length: 5 }).map((_, i) => (
        <Shimmer key={i} className="h-8 w-28 rounded-full" />
      ))}
    </div>

    {/* Main content: two-column card skeleton layout */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <CardSkeleton rows={5} />
        <CardSkeleton rows={4} />
      </div>
      <div className="space-y-4">
        <CardSkeleton rows={6} />
        <CardSkeleton rows={3} />
      </div>
    </div>

    {/* Bottom hint for screen readers */}
    <span className="sr-only">Loading — please wait… / लोड हो रहा है — कृपया प्रतीक्षा करें…</span>
  </div>
);

type SafePageProps = Record<string, unknown>;
function SafePage<T extends SafePageProps>(
  Comp: ComponentType<T>,
  componentName?: string
): (props: T) => ReactNode {
  return (props: T) => (
    <AppErrorBoundary
      componentName={componentName || Comp.displayName || Comp.name || "PageComponent"}
    >
      <Suspense fallback={<LoadingFallback />}>
        <Comp {...props} />
      </Suspense>
    </AppErrorBoundary>
  );
}
function Wrap<T extends SafePageProps>(
  node: ReactNode,
  componentName: string
): ReactNode {
  return (
    <AppErrorBoundary key={componentName} componentName={componentName}>
      <Suspense fallback={<LoadingFallback />}>{node}</Suspense>
    </AppErrorBoundary>
  );
}

/**
 * Case-scoped pages must never render a blank body. Loading → skeleton,
 * no case → explicit empty state with a recovery action, otherwise the page.
 * Mirrors `Wrap` but adds the case-availability gate ahead of the boundaries.
 */
function CaseScoped(node: ReactNode, componentName: string): ReactNode {
  return <CaseGate componentName={componentName}>{node}</CaseGate>;
}

function UnavailableFeature({ name }: { name: string }) {
  return (
    <section className="max-w-xl space-y-3 p-6">
      <h1 className="text-2xl font-semibold">{name}</h1>
      <p>This feature is disabled in this deployment.</p>
      <Link href="/" className="font-medium underline">Return to Home</Link>
    </section>
  );
}

function CaseGate({ componentName, children }: { componentName: string; children: ReactNode }) {
  const { id } = useParams();
  const { cases, isLoading, loadDemoCase } = useCaseContext();

  if (isLoading) return <LoadingFallback />;

  if (cases.length === 0) {
    return (
      <div className="p-6 max-w-lg space-y-4" role="status">
        <h2 className="text-lg font-semibold">No case loaded / कोई केस लोड नहीं है</h2>
        <p className="text-sm text-muted-foreground">
          Load the seeded demo case to continue. / जारी रखने के लिए डेमो केस लोड करें।
        </p>
        <button
          type="button"
          onClick={() => void loadDemoCase("TC-01")}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold"
        >
          Load demo case / डेमो केस लोड करें
        </button>
        <Link href="/cases" className="block font-medium underline">Choose a case</Link>
      </div>
    );
  }

  return (
    <AppErrorBoundary key={`${componentName}:${id ?? ""}`} componentName={componentName}>
      <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
    </AppErrorBoundary>
  );
}

export function Router() {
  const { selectedCaseId } = useCaseContext();
  const caseId = selectedCaseId || DEFAULT_CASE_ID;
  const [location, setLocation] = useLocation();
  const [ldrLang, setLdrLang] = useState<"en" | "hi" | "both">("both");

  const handleLpsNavigate = (route: string) => {
    // isLpsRoute narrows to LpsRoute — no unsafe `as` cast needed
    if (isLpsRoute(route)) {
      const dest: FlatRoute = LPS_ROUTE_MAP[route];
      setLocation(dest);
    }
    // Unknown route values are silently ignored (defensive — callers should
    // only pass LpsRoute values but external data cannot be guaranteed)
  };

  return (
    <AppErrorBoundary componentName="RootLayout">
      <Layout>
        {/*
         * E10 — key={caseId} remounts ALL case-scoped pages exactly when the
         * active case changes, and nothing else.  Without this key, a context
         * update that touches CaseContext (a toast, isLoading flip, etc.)
         * previously caused Router to reconcile against a new anonymous arrow
         * component type and unmount/remount every live page, destroying local
         * state, in-flight fetches, scroll positions and open panels.
         *
         * Stable per-route component identities (render props or module-scope
         * functions) prevent the type-identity churn.  The key here is the
         * deliberate remount on case switch.
         */}
        <Switch key={caseId}>
          <Route path="/">{() => Wrap(<Home />, "HomePage")}</Route>
          {/* Week 1 — hidden dev route: bilingual feature-flag inspector */}
          <Route path="/system/flags">{() => Wrap(<SystemFlagsPage />, "SystemFlagsPage")}</Route>
          <Route path="/cases">{() => <div className="p-6">{Wrap(<CaseSelector />, "CaseSelector")}</div>}</Route>
          <Route path="/intake">{() => Wrap(<CaseIntakeAssistant />, "CaseIntakeAssistant")}</Route>
          <Route path="/new-case-ingest">{() => Wrap(<OmniDropzone />, "OmniDropzone")}</Route>
          <Route path="/review-queue">{() => <div className="p-0">{Wrap(<ReviewQueueView />, "ReviewQueueView")}</div>}</Route>
          <Route path="/improvement-lab">{() => <div className="p-0">{Wrap(<ResearchImprovementView />, "ResearchImprovementView")}</div>}</Route>
          <Route path="/forensic-faq">{() => Wrap(<ForensicFAQ />, "ForensicFAQ")}</Route>
          <Route path="/infra-arb">{() => Wrap(<InfraArbBrowser />, "InfraArbBrowser")}</Route>
          <Route path="/infra-arb-claims">{() => Wrap(<InfraArbClaimPage />, "InfraArbClaimPage")}</Route>
          <Route path="/demo-browser">{() => Wrap(<DemoCaseBrowser />, "DemoCaseBrowser")}</Route>
          <Route path="/brief-workspace">{() => Wrap(<BriefWorkspacePage />, "BriefWorkspacePage")}</Route>
          <Route path="/citation-search">{() => Wrap(<CitationSearchPage />, "CitationSearchPage")}</Route>
          <Route path="/authority/:id">{() => Wrap(<CitationAuthorityPage />, "CitationAuthorityPage")}</Route>
          <Route path="/copilot">{() => Wrap(<CopilotPage />, "CopilotPage")}</Route>
          <Route path="/standards">{() => <div className="p-0">{Wrap(<StandardsView />, "StandardsView")}</div>}</Route>

          {/* Defense Master Routes */}
          <Route path="/cross-check-report">{() => Wrap(<CrossCheckReport />, "CrossCheckReport")}</Route>
          <Route path="/verification-report">{() => Wrap(<CrossCheckReport />, "CrossCheckReport")}</Route>
          <Route path="/defense-brief">{() => Wrap(<DefenseBrief />, "DefenseBrief")}</Route>
          <Route path="/fsl-analysis">{() => Wrap(<FslAnalysis />, "FslAnalysis")}</Route>
          <Route path="/standards-index">{() => Wrap(<StandardsIndex />, "StandardsIndex")}</Route>
          <Route path="/filing-checklist">{() => Wrap(<FilingChecklist />, "FilingChecklist")}</Route>

          {/* Legacy flat case routes (e.g. /dashboard) → redirect into the active case. */}
          {LEGACY_FLAT_PATHS.map((p) => (
            <Route key={p} path={p}>{() => <Redirect to={`/case/${caseId}${p}`} replace />}</Route>
          ))}

          {/* Cold-link normalisation: /case/undefined/* → /case/case-01/* */}
          <Route path="/case/undefined/*">
            {() => (
              <Redirect to={`/case/${DEFAULT_CASE_ID}${location.replace("/case/undefined", "")}`} replace />
            )}
          </Route>

          {/* Document Review Routes */}
          <Route path="/ldr-home">{() => Wrap(<LDR_HomePage lang={ldrLang} />, "LDR_HomePage")}</Route>
          <Route path="/ldr-comparison">{() => Wrap(<LDR_ComparisonPage lang={ldrLang} />, "LDR_ComparisonPage")}</Route>
          <Route path="/ldr-motion">{() => Wrap(<LDR_MotionPage lang={ldrLang} />, "LDR_MotionPage")}</Route>
          <Route path="/ldr-packet">{() => Wrap(<LDR_PacketPage packetId="A" lang={ldrLang} />, "LDR_PacketPage")}</Route>
          <Route path="/ldr-precedents">{() => Wrap(<LDR_PrecedentsPage lang={ldrLang} />, "LDR_PrecedentsPage")}</Route>
          <Route path="/ldr-print">{() => Wrap(<LDR_PrintPage lang={ldrLang} />, "LDR_PrintPage")}</Route>
          <Route path="/ldr-reply">{() => Wrap(<LDR_ReplyPage lang={ldrLang} />, "LDR_ReplyPage")}</Route>
          <Route path="/ldr-standards">{() => Wrap(<LDR_StandardsPage />, "LDR_StandardsPage")}</Route>
          <Route path="/ldr-timeline">{() => Wrap(<LDR_TimelinePage lang={ldrLang} />, "LDR_TimelinePage")}</Route>
          <Route path="/ldr-verification">{() => Wrap(<LDR_VerificationPage />, "LDR_VerificationPage")}</Route>

          {/* Precedent Search Routes */}
          <Route path="/lps-home">{() => Wrap(<LPS_HomePage onNavigate={handleLpsNavigate} />, "LPS_HomePage")}</Route>
          <Route path="/lps-defence">{() => Wrap(<LPS_DefencePage />, "LPS_DefencePage")}</Route>
          <Route path="/lps-precedents">{() => Wrap(<LPS_PrecedentsPage />, "LPS_PrecedentsPage")}</Route>
          <Route path="/lps-print">{() => Wrap(<LPS_PrintLetterPage />, "LPS_PrintLetterPage")}</Route>
          <Route path="/lps-sample-analysis">{() => Wrap(<LPS_SampleAnalysisPage />, "LPS_SampleAnalysisPage")}</Route>
          <Route path="/lps-standards">{() => Wrap(<LPS_StandardsPage />, "LPS_StandardsPage")}</Route>

          {/* Case-scoped routes */}
          <Route path="/case/:id/copilot"              >{() => CaseScoped(<CopilotPage />, "CopilotPage")}</Route>
          <Route path="/case/:id/citation-search"      >{() => CaseScoped(<CitationSearchPage />, "CitationSearchPage")}</Route>
          <Route path="/case/:id/dashboard"            >{() => <div className="p-6">{CaseScoped(<DynamicDashboardView />, "DynamicDashboardView")}</div>}</Route>
          <Route path="/case/:id/chat"                 >{() => <div className="flex flex-col h-full">{CaseScoped(<ChatView />, "ChatView")}</div>}</Route>
          <Route path="/case/:id/case-law"             >{() => <div className="p-0">{CaseScoped(<CaseLawView />, "CaseLawView")}</div>}</Route>
          <Route path="/case/:id/case-research"        >{() => CaseScoped(<CaseResearch />, "CaseResearch")}</Route>
          <Route path="/case/:id/cross-reference"      >{() => CaseScoped(<CrossReferenceMatrix />, "CrossReferenceMatrix")}</Route>
          <Route path="/case/:id/ai-research"          >{() => CaseScoped(<AIResearchEngine />, "AIResearchEngine")}</Route>
          <Route path="/case/:id/ai-draft-engine"      >{() => CaseScoped(<AIDraftEngine />, "AIDraftEngine")}</Route>
          <Route path="/case/:id/standards"            >{() => <div className="p-0">{CaseScoped(<StandardsView />, "StandardsView")}</div>}</Route>
          <Route path="/case/:id/timeline"             >{() => <div className="p-0">{CaseScoped(<TimelineView />, "TimelineView")}</div>}</Route>
          <Route path="/case/:id/documents"            >{() => <div className="p-0">{CaseScoped(<DocumentsView />, "DocumentsView")}</div>}</Route>
          <Route path="/case/:id/upload"               >{() => <div className="p-0">{CaseScoped(<UploadView />, "UploadView")}</div>}</Route>
          <Route path="/case/:id/drafting"             >{() => <div className="p-0">{CaseScoped(<DraftingView />, "DraftingView")}</div>}</Route>
          <Route path="/case/:id/draft-family"         >{() => CaseScoped(<DraftFamilyPanel />, "DraftFamilyPanel")}</Route>
          {/* Pleading Chain retired (ADR-011): keep this case-scoped route
              reachable so legacy bookmarks still get the bilingual retirement
              page and a Safe Draft link. It makes no variants API calls. */}
          <Route path="/case/:id/draft-variants"       >{() => CaseScoped(<DraftVariantsPage />, "DraftVariantsPage")}</Route>
          <Route path="/case/:id/matter-drafting-studio">{() => <div className="p-0">{CaseScoped(<MatterDraftingStudio />, "MatterDraftingStudio")}</div>}</Route>
          <Route path="/case/:id/draft-template-library">{() => CaseScoped(<DraftTemplateLibraryPage />, "DraftTemplateLibraryPage")}</Route>
          <Route path="/case/:id/safe-draft"           >{() => CaseScoped(<SafeDraftPage />, "SafeDraftPage")}</Route>
          <Route path="/case/:id/notice-reply"         >{() => CaseScoped(<NoticeReplyPage />, "NoticeReplyPage")}</Route>
          <Route path="/case/:id/discharge-print"      >{() => CaseScoped(<DischargeApplicationPrint />, "DischargeApplicationPrint")}</Route>
          <Route path="/case/:id/verification"         >{() => CaseScoped(<VerificationPanel />, "VerificationPanel")}</Route>
          <Route path="/case/:id/filing-checklist"     >{() => CaseScoped(<FilingChecklist />, "FilingChecklist")}</Route>
          <Route path="/case/:id/discharge-application">{() => CaseScoped(<DischargeApplication />, "DischargeApplication")}</Route>
          <Route path="/case/:id/defence-reply"        >{() => CaseScoped(<DefenceReply />, "DefenceReply")}</Route>
          <Route path="/case/:id/oral-arguments"       >{() => CaseScoped(<OralArguments />, "OralArguments")}</Route>
          {/* Week 10: Chronology Studio & Deadline Board */}
          <Route path="/case/:id/chronology"          >{() => CaseScoped(<ChronologyPage />, "ChronologyPage")}</Route>
          <Route path="/case/:id/deadlines"           >{() => CaseScoped(<DeadlinePage />, "DeadlinePage")}</Route>
          {/* Week 12: Accuracy Academy */}
          <Route path="/academy"                      >{() => Wrap(<AccuracyAcademyPage />, "AccuracyAcademyPage")}</Route>
          <Route path="/accuracy-academy"             >{() => Wrap(<AccuracyAcademyPage />, "AccuracyAcademyPage")}</Route>
          <Route path="/case/:id/academy"             >{() => CaseScoped(<AccuracyAcademyPage />, "AccuracyAcademyPage")}</Route>
          {/* Brief Drafting Studio — stage-wise brief with tier-labelled sources */}
          <Route path="/brief-draft"                  >{() => Wrap(<BriefDraftPage />, "BriefDraftPage")}</Route>
          {/* Statutory Competition Features */}
          <Route path="/court-tracker"       >{() => Wrap(<CourtCaseTrackerPage />,   "CourtCaseTrackerPage")}</Route>
          <Route path="/client-matter"       >{() => Wrap(<ClientMatterPage />,        "ClientMatterPage")}</Route>
          <Route path="/litigation-workflow" >{() => Wrap(<LitigationWorkflowPage />,  "LitigationWorkflowPage")}</Route>
          <Route path="/ai-agents"           >{() => Wrap(<AIAgentsDashboardPage />,   "AIAgentsDashboardPage")}</Route>
          <Route path="/how-to-use"          >{() => Wrap(<HowToUsePage />,            "HowToUsePage")}</Route>
          <Route path="/about"              >{() => Wrap(<AboutCreatorPage />,        "AboutCreatorPage")}</Route>
          {/* Bilingual Generator */}
          <Route path="/bilingual-generator" >{() => Wrap(<BilingualGeneratorPage />,  "BilingualGeneratorPage")}</Route>
          {/* Bilingual Draft Studio — side-by-side editing with discrepancy check + citation gate */}
          <Route path="/bilingual-draft"     >{() => Wrap(<BilingualDraftPage />,       "BilingualDraftPage")}</Route>
          <Route path="/case/:id/bilingual-draft">{() => CaseScoped(<BilingualDraftPage />,   "BilingualDraftPage")}</Route>
          {/* Chamber Mode — multi-lawyer role-based access */}
          <Route path="/chamber"             >{() => Wrap(<ChamberModePage />,          "ChamberModePage")}</Route>
          {/* Court Formatter — court-specific caption + cause title */}
          <Route path="/court-formatter"     >{() => Wrap(<CourtFormatterPage />,       "CourtFormatterPage")}</Route>
          <Route path="/case/:id/court-formatter">{() => CaseScoped(<CourtFormatterPage />,   "CourtFormatterPage")}</Route>
          {/* LDR Common — shared LDR section (legacy alias) */}
          <Route path="/ldr-common"          >{() => Wrap(<LDR_CommonPage lang="both" />, "LDR_CommonPage")}</Route>
          <Route path="/manual"              >{() => Wrap(<HowToUsePage />,            "HowToUsePage")}</Route>
          <Route path="/creator"             >{() => Wrap(<AboutCreatorPage />,         "AboutCreatorPage")}</Route>
          <Route path="/user-manual-pdf"     >{() => Wrap(<UserManualPrintPage />,      "UserManualPrintPage")}</Route>
          <Route path="/manual-pdf"          >{() => Wrap(<UserManualPrintPage />,      "UserManualPrintPage")}</Route>
          {/* Week 01 Kiro — Drafting Intake Examples */}
          <Route path="/intake-examples"     >{() => Wrap(<IntakeExamplesPage />,       "IntakeExamplesPage")}</Route>
          <Route path="/drafting-examples"   >{() => Wrap(<IntakeExamplesPage />,       "IntakeExamplesPage")}</Route>
          {/* Rajasthan Tutorial Samples — 30 intake → repository-draw pairs */}
          <Route path="/tutorial-pairs"      >{() => Wrap(<TutorialPairsPage />,        "TutorialPairsPage")}</Route>
          <Route path="/tutorial-pairs/:id"  >{() => Wrap(<TutorialPairDraftPage />,   "TutorialPairDraftPage")}</Route>
          {/* Week 04 Drafting Intake Examples — one page; old URLs kept as redirects */}
          <Route path="/example/:id">{() => Wrap(<ExamplePage />, "ExamplePage")}</Route>
          {["33", "34", "35", "36", "37", "38", "39", "40", "41"].map((n) => (
            <Route key={n} path={`/example-${n}`}>{() => <Redirect to={`/example/${n}`} replace />}</Route>
          ))}
          {featureFlags.hybridStandardsValidity && (
            <Route path="/case/:id/standards-validity">{() => CaseScoped(<StandardsValidity />, "StandardsValidity")}</Route>
          )}
          {featureFlags.hybridSessionWorkspace && (
            <Route path="/case/:id/session-workspace">{() => CaseScoped(<SessionWorkspace />, "SessionWorkspace")}</Route>
          )}
          {featureFlags.hybridDraftViewer && (
            <Route path="/draft/:id">{() => Wrap(<DraftViewer />, "DraftViewer")}</Route>
          )}
          <Route path="/case/:id/citation-graph">
            {() => featureFlags.enableCitationGraph || featureFlags.enableCitationExtraction
              ? CaseScoped(<CitationGraphPage />, "CitationGraphPage") : <UnavailableFeature name="Citation Graph" />}
          </Route>
          <Route path="/case/:id/case-similarity">
            {() => featureFlags.enableCaseSimilarity || featureFlags.enableQueryUnderstanding
              ? CaseScoped(<CaseSimilarityPage />, "CaseSimilarityPage") : <UnavailableFeature name="Case Similarity" />}
          </Route>
          <Route path="/case/:id/judge-analytics">
            {() => featureFlags.enableJudgeAnalytics || featureFlags.enableCourtAnalytics
              ? CaseScoped(<JudgeAnalyticsPage />, "JudgeAnalyticsPage") : <UnavailableFeature name="Judge Analytics" />}
          </Route>
          <Route path="/login">{() => Wrap(<LoginPage />, "LoginPage")}</Route>
          <Route>{() => Wrap(<NotFound />, "NotFound")}</Route>
        </Switch>
      </Layout>
    </AppErrorBoundary>
  );
}
