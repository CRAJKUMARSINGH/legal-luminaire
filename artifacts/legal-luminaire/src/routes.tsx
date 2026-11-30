import React, { Suspense, lazy, useState, type ComponentType, type ReactNode } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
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

// Week 04 Drafting Intake Examples EX-033..EX-041
const Example33Page = lazy(() => import("@/pages/Example33Page"));
const Example34Page = lazy(() => import("@/pages/Example34Page"));
const Example35Page = lazy(() => import("@/pages/Example35Page"));
const Example36Page = lazy(() => import("@/pages/Example36Page"));
const Example37Page = lazy(() => import("@/pages/Example37Page"));
const Example38Page = lazy(() => import("@/pages/Example38Page"));
const Example39Page = lazy(() => import("@/pages/Example39Page"));
const Example40Page = lazy(() => import("@/pages/Example40Page"));
const Example41Page = lazy(() => import("@/pages/Example41Page"));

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
    <AppErrorBoundary componentName={componentName}>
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

function CaseGate({ componentName, children }: { componentName: string; children: ReactNode }) {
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
      </div>
    );
  }

  return (
    <AppErrorBoundary componentName={componentName}>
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
        <Switch>
          <Route path="/" component={() => Wrap(<Home />, "HomePage")} />
          {/* Week 1 — hidden dev route: bilingual feature-flag inspector */}
          <Route path="/system/flags" component={() => Wrap(<SystemFlagsPage />, "SystemFlagsPage")} />
          <Route path="/cases" component={() => <div className="p-6">{Wrap(<CaseSelector />, "CaseSelector")}</div>} />
          <Route path="/intake" component={() => Wrap(<CaseIntakeAssistant />, "CaseIntakeAssistant")} />
          <Route path="/new-case-ingest" component={() => Wrap(<OmniDropzone />, "OmniDropzone")} />
          <Route path="/review-queue" component={() => <div className="p-0">{Wrap(<ReviewQueueView />, "ReviewQueueView")}</div>} />
          <Route path="/improvement-lab" component={() => <div className="p-0">{Wrap(<ResearchImprovementView />, "ResearchImprovementView")}</div>} />
          <Route path="/forensic-faq" component={() => Wrap(<ForensicFAQ />, "ForensicFAQ")} />
          <Route path="/infra-arb" component={() => Wrap(<InfraArbBrowser />, "InfraArbBrowser")} />
          <Route path="/infra-arb-claims" component={() => Wrap(<InfraArbClaimPage />, "InfraArbClaimPage")} />
          <Route path="/demo-browser" component={() => Wrap(<DemoCaseBrowser />, "DemoCaseBrowser")} />
          <Route path="/citation-search" component={() => Wrap(<CitationSearchPage />, "CitationSearchPage")} />
          <Route path="/authority/:id" component={() => Wrap(<CitationAuthorityPage />, "CitationAuthorityPage")} />
          <Route path="/copilot" component={() => Wrap(<CopilotPage />, "CopilotPage")} />
          <Route path="/standards" component={() => <div className="p-0">{Wrap(<StandardsView />, "StandardsView")}</div>} />

          {/* Defense Master Routes */}
          <Route path="/cross-check-report" component={() => Wrap(<CrossCheckReport />, "CrossCheckReport")} />
          <Route path="/verification-report" component={() => Wrap(<CrossCheckReport />, "CrossCheckReport")} />
          <Route path="/defense-brief" component={() => Wrap(<DefenseBrief />, "DefenseBrief")} />
          <Route path="/fsl-analysis" component={() => Wrap(<FslAnalysis />, "FslAnalysis")} />
          <Route path="/standards-index" component={() => Wrap(<StandardsIndex />, "StandardsIndex")} />
          <Route path="/filing-checklist" component={() => Wrap(<FilingChecklist />, "FilingChecklist")} />

          {/* Legacy flat case routes (e.g. /dashboard) → redirect into the active case. */}
          {LEGACY_FLAT_PATHS.map((p) => (
            <Route key={p} path={p} component={() => <Redirect to={`/case/${caseId}${p}`} replace />} />
          ))}

          {/* Cold-link normalisation: /case/undefined/* → /case/case-01/* */}
          <Route
            path="/case/undefined/*"
            component={() => (
              <Redirect to={`/case/${DEFAULT_CASE_ID}${location.replace("/case/undefined", "")}`} replace />
            )}
          />

          {/* Document Review Routes */}
          <Route path="/ldr-home" component={() => Wrap(<LDR_HomePage lang={ldrLang} />, "LDR_HomePage")} />
          <Route path="/ldr-comparison" component={() => Wrap(<LDR_ComparisonPage lang={ldrLang} />, "LDR_ComparisonPage")} />
          <Route path="/ldr-motion" component={() => Wrap(<LDR_MotionPage lang={ldrLang} />, "LDR_MotionPage")} />
          <Route path="/ldr-packet" component={() => Wrap(<LDR_PacketPage packetId="A" lang={ldrLang} />, "LDR_PacketPage")} />
          <Route path="/ldr-precedents" component={() => Wrap(<LDR_PrecedentsPage lang={ldrLang} />, "LDR_PrecedentsPage")} />
          <Route path="/ldr-print" component={() => Wrap(<LDR_PrintPage lang={ldrLang} />, "LDR_PrintPage")} />
          <Route path="/ldr-reply" component={() => Wrap(<LDR_ReplyPage lang={ldrLang} />, "LDR_ReplyPage")} />
          <Route path="/ldr-standards" component={() => Wrap(<LDR_StandardsPage />, "LDR_StandardsPage")} />
          <Route path="/ldr-timeline" component={() => Wrap(<LDR_TimelinePage lang={ldrLang} />, "LDR_TimelinePage")} />
          <Route path="/ldr-verification" component={() => Wrap(<LDR_VerificationPage />, "LDR_VerificationPage")} />

          {/* Precedent Search Routes */}
          <Route path="/lps-home" component={() => Wrap(<LPS_HomePage onNavigate={handleLpsNavigate} />, "LPS_HomePage")} />
          <Route path="/lps-defence" component={() => Wrap(<LPS_DefencePage />, "LPS_DefencePage")} />
          <Route path="/lps-precedents" component={() => Wrap(<LPS_PrecedentsPage />, "LPS_PrecedentsPage")} />
          <Route path="/lps-print" component={() => Wrap(<LPS_PrintLetterPage />, "LPS_PrintLetterPage")} />
          <Route path="/lps-sample-analysis" component={() => Wrap(<LPS_SampleAnalysisPage />, "LPS_SampleAnalysisPage")} />
          <Route path="/lps-standards" component={() => Wrap(<LPS_StandardsPage />, "LPS_StandardsPage")} />

          {/* Case-scoped routes */}
          <Route path="/case/:id/copilot"               component={() => CaseScoped(<CopilotPage />, "CopilotPage")} />
          <Route path="/case/:id/citation-search"       component={() => CaseScoped(<CitationSearchPage />, "CitationSearchPage")} />
          <Route path="/case/:id/dashboard"             component={() => <div className="p-6">{CaseScoped(<DynamicDashboardView />, "DynamicDashboardView")}</div>} />
          <Route path="/case/:id/chat"                  component={() => <div className="flex flex-col h-full">{CaseScoped(<ChatView />, "ChatView")}</div>} />
          <Route path="/case/:id/case-law"              component={() => <div className="p-0">{CaseScoped(<CaseLawView />, "CaseLawView")}</div>} />
          <Route path="/case/:id/case-research"         component={() => CaseScoped(<CaseResearch />, "CaseResearch")} />
          <Route path="/case/:id/cross-reference"       component={() => CaseScoped(<CrossReferenceMatrix />, "CrossReferenceMatrix")} />
          <Route path="/case/:id/ai-research"           component={() => CaseScoped(<AIResearchEngine />, "AIResearchEngine")} />
          <Route path="/case/:id/ai-draft-engine"       component={() => CaseScoped(<AIDraftEngine />, "AIDraftEngine")} />
          <Route path="/case/:id/standards"             component={() => <div className="p-0">{CaseScoped(<StandardsView />, "StandardsView")}</div>} />
          <Route path="/case/:id/timeline"              component={() => <div className="p-0">{CaseScoped(<TimelineView />, "TimelineView")}</div>} />
          <Route path="/case/:id/documents"             component={() => <div className="p-0">{CaseScoped(<DocumentsView />, "DocumentsView")}</div>} />
          <Route path="/case/:id/upload"                component={() => <div className="p-0">{CaseScoped(<UploadView />, "UploadView")}</div>} />
          <Route path="/case/:id/drafting"              component={() => <div className="p-0">{CaseScoped(<DraftingView />, "DraftingView")}</div>} />
          <Route path="/case/:id/draft-family"          component={() => CaseScoped(<DraftFamilyPanel />, "DraftFamilyPanel")} />
          {/* Pleading Chain retired (ADR-011): keep this case-scoped route
              reachable so legacy bookmarks still get the bilingual retirement
              page and a Safe Draft link. It makes no variants API calls. */}
          <Route path="/case/:id/draft-variants"        component={() => CaseScoped(<DraftVariantsPage />, "DraftVariantsPage")} />
          <Route path="/case/:id/matter-drafting-studio" component={() => <div className="p-0">{CaseScoped(<MatterDraftingStudio />, "MatterDraftingStudio")}</div>} />
          <Route path="/case/:id/draft-template-library" component={() => CaseScoped(<DraftTemplateLibraryPage />, "DraftTemplateLibraryPage")} />
          <Route path="/case/:id/safe-draft"            component={() => CaseScoped(<SafeDraftPage />, "SafeDraftPage")} />
          <Route path="/case/:id/notice-reply"          component={() => CaseScoped(<NoticeReplyPage />, "NoticeReplyPage")} />
          <Route path="/case/:id/discharge-print"       component={() => CaseScoped(<DischargeApplicationPrint />, "DischargeApplicationPrint")} />
          <Route path="/case/:id/verification"          component={() => CaseScoped(<VerificationPanel />, "VerificationPanel")} />
          <Route path="/case/:id/filing-checklist"      component={() => CaseScoped(<FilingChecklist />, "FilingChecklist")} />
          <Route path="/case/:id/discharge-application" component={() => CaseScoped(<DischargeApplication />, "DischargeApplication")} />
          <Route path="/case/:id/defence-reply"         component={() => CaseScoped(<DefenceReply />, "DefenceReply")} />
          <Route path="/case/:id/oral-arguments"        component={() => CaseScoped(<OralArguments />, "OralArguments")} />
          {/* Week 10: Chronology Studio & Deadline Board */}
          <Route path="/case/:id/chronology"           component={() => CaseScoped(<ChronologyPage />, "ChronologyPage")} />
          <Route path="/case/:id/deadlines"            component={() => CaseScoped(<DeadlinePage />, "DeadlinePage")} />
          {/* Week 12: Accuracy Academy */}
          <Route path="/academy"                       component={() => Wrap(<AccuracyAcademyPage />, "AccuracyAcademyPage")} />
          <Route path="/accuracy-academy"              component={() => Wrap(<AccuracyAcademyPage />, "AccuracyAcademyPage")} />
          <Route path="/case/:id/academy"              component={() => CaseScoped(<AccuracyAcademyPage />, "AccuracyAcademyPage")} />
          {/* Statutory Competition Features */}
          <Route path="/court-tracker"        component={() => Wrap(<CourtCaseTrackerPage />,   "CourtCaseTrackerPage")} />
          <Route path="/client-matter"        component={() => Wrap(<ClientMatterPage />,        "ClientMatterPage")} />
          <Route path="/litigation-workflow"  component={() => Wrap(<LitigationWorkflowPage />,  "LitigationWorkflowPage")} />
          <Route path="/ai-agents"            component={() => Wrap(<AIAgentsDashboardPage />,   "AIAgentsDashboardPage")} />
          <Route path="/how-to-use"           component={() => Wrap(<HowToUsePage />,            "HowToUsePage")} />
          <Route path="/about"                component={() => Wrap(<AboutCreatorPage />,        "AboutCreatorPage")} />
          {/* Bilingual Generator */}
          <Route path="/bilingual-generator"  component={() => Wrap(<BilingualGeneratorPage />,  "BilingualGeneratorPage")} />
          {/* Bilingual Draft Studio — side-by-side editing with discrepancy check + citation gate */}
          <Route path="/bilingual-draft"      component={() => Wrap(<BilingualDraftPage />,       "BilingualDraftPage")} />
          <Route path="/case/:id/bilingual-draft" component={() => CaseScoped(<BilingualDraftPage />,   "BilingualDraftPage")} />
          {/* Chamber Mode — multi-lawyer role-based access */}
          <Route path="/chamber"              component={() => Wrap(<ChamberModePage />,          "ChamberModePage")} />
          {/* Court Formatter — court-specific caption + cause title */}
          <Route path="/court-formatter"      component={() => Wrap(<CourtFormatterPage />,       "CourtFormatterPage")} />
          <Route path="/case/:id/court-formatter" component={() => CaseScoped(<CourtFormatterPage />,   "CourtFormatterPage")} />
          {/* LDR Common — shared LDR section (legacy alias) */}
          <Route path="/ldr-common"           component={() => Wrap(<LDR_CommonPage lang="both" />, "LDR_CommonPage")} />
          <Route path="/manual"               component={() => Wrap(<HowToUsePage />,            "HowToUsePage")} />
          <Route path="/creator"              component={() => Wrap(<AboutCreatorPage />,         "AboutCreatorPage")} />
          <Route path="/user-manual-pdf"      component={() => Wrap(<UserManualPrintPage />,      "UserManualPrintPage")} />
          <Route path="/manual-pdf"           component={() => Wrap(<UserManualPrintPage />,      "UserManualPrintPage")} />
          {/* Week 01 Kiro — Drafting Intake Examples */}
          <Route path="/intake-examples"      component={() => Wrap(<IntakeExamplesPage />,       "IntakeExamplesPage")} />
          <Route path="/drafting-examples"    component={() => Wrap(<IntakeExamplesPage />,       "IntakeExamplesPage")} />
          {/* Rajasthan Tutorial Samples — 30 intake → repository-draw pairs */}
          <Route path="/tutorial-pairs"       component={() => Wrap(<TutorialPairsPage />,        "TutorialPairsPage")} />
          <Route path="/tutorial-pairs/:id"   component={() => Wrap(<TutorialPairDraftPage />,   "TutorialPairDraftPage")} />
          {/* Week 04 Drafting Intake Examples */}
          <Route path="/example-33" component={() => Wrap(<Example33Page />, "Example33Page")} />
          <Route path="/example-34" component={() => Wrap(<Example34Page />, "Example34Page")} />
          <Route path="/example-35" component={() => Wrap(<Example35Page />, "Example35Page")} />
          <Route path="/example-36" component={() => Wrap(<Example36Page />, "Example36Page")} />
          <Route path="/example-37" component={() => Wrap(<Example37Page />, "Example37Page")} />
          <Route path="/example-38" component={() => Wrap(<Example38Page />, "Example38Page")} />
          <Route path="/example-39" component={() => Wrap(<Example39Page />, "Example39Page")} />
          <Route path="/example-40" component={() => Wrap(<Example40Page />, "Example40Page")} />
          <Route path="/example-41" component={() => Wrap(<Example41Page />, "Example41Page")} />
          {featureFlags.hybridStandardsValidity && (
            <Route path="/case/:id/standards-validity"  component={() => CaseScoped(<StandardsValidity />, "StandardsValidity")} />
          )}
          {featureFlags.hybridSessionWorkspace && (
            <Route path="/case/:id/session-workspace"   component={() => CaseScoped(<SessionWorkspace />, "SessionWorkspace")} />
          )}
          {featureFlags.hybridDraftViewer && (
            <Route path="/draft/:id"                    component={() => Wrap(<DraftViewer />, "DraftViewer")} />
          )}
          {(featureFlags.enableCitationGraph || featureFlags.enableCitationExtraction) && (
            <Route path="/case/:id/citation-graph"    component={() => CaseScoped(<CitationGraphPage />, "CitationGraphPage")} />
          )}
          {(featureFlags.enableCaseSimilarity || featureFlags.enableQueryUnderstanding) && (
            <Route path="/case/:id/case-similarity"   component={() => CaseScoped(<CaseSimilarityPage />, "CaseSimilarityPage")} />
          )}
          {(featureFlags.enableJudgeAnalytics || featureFlags.enableCourtAnalytics) && (
            <Route path="/case/:id/judge-analytics"   component={() => CaseScoped(<JudgeAnalyticsPage />, "JudgeAnalyticsPage")} />
          )}
          <Route component={() => Wrap(<NotFound />, "NotFound")} />
        </Switch>
      </Layout>
    </AppErrorBoundary>
  );
}
