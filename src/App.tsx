import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { AppShell } from '@/components/navigation/AppShell';
import { EmptyState, PageLoader } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/button';
import { Onboarding } from '@/features/onboarding/Onboarding';
import { AppProviders } from '@/app/AppProviders';
import { ScrollToTop } from '@/app/ScrollToTop';
import { useForgeStore } from '@/stores/forgeStore';

/* Pages are code-split so the first paint stays fast; Monaco and charts load on demand. */
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const LearningPathPage = lazy(() => import('@/features/curriculum/LearningPathPage'));
const LessonLibraryPage = lazy(() => import('@/features/lessons/LessonLibraryPage'));
const LessonPlayerPage = lazy(() => import('@/features/lessons/LessonPlayerPage'));
const ChallengeLibraryPage = lazy(() => import('@/features/challenges/ChallengeLibraryPage'));
const ChallengePage = lazy(() => import('@/features/challenges/ChallengePage'));
const DsaHubPage = lazy(() => import('@/features/dsa/DsaHubPage'));
const LabHubPage = lazy(() => import('@/features/visualisations/LabHubPage'));
const LabPage = lazy(() => import('@/features/visualisations/LabPage'));
const PracticeArenaPage = lazy(() => import('@/features/practice/PracticeArenaPage'));
const FlashcardsPage = lazy(() => import('@/features/flashcards/FlashcardsPage'));
const ReviewPage = lazy(() => import('@/features/flashcards/ReviewPage'));
const AssessmentListPage = lazy(() => import('@/features/assessments/AssessmentListPage'));
const AssessmentRunnerPage = lazy(() => import('@/features/assessments/AssessmentRunnerPage'));
const AssessmentReportPage = lazy(() => import('@/features/assessments/AssessmentReportPage'));
const ProgressPage = lazy(() => import('@/features/analytics/ProgressPage'));
const ReferencePage = lazy(() => import('@/features/reference/ReferencePage'));
const AccessibilityPage = lazy(() =>
  import('@/features/accessibility/AccessibilityPage').then((module) => ({ default: module.AccessibilityPage })),
);

function NotFoundPage() {
  return (
    <EmptyState
      icon={<Compass aria-hidden="true" />}
      title="This page is off the map"
      description="The address does not match any section of FORGE. Head back to the dashboard and pick up where you left off."
      action={
        <Link to="/">
          <Button>Back to dashboard</Button>
        </Link>
      }
    />
  );
}

export default function App() {
  const profile = useForgeStore((s) => s.profile);

  if (!profile) {
    return (
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="accessibility" element={<AccessibilityPage />} />
            <Route path="*" element={<Onboarding />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    );
  }

  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="path" element={<LearningPathPage />} />
              <Route path="lessons" element={<LessonLibraryPage />} />
              <Route path="lessons/:lessonId" element={<LessonPlayerPage />} />
              <Route path="challenges" element={<ChallengeLibraryPage />} />
              <Route path="challenges/:problemId" element={<ChallengePage />} />
              <Route path="dsa" element={<DsaHubPage />} />
              <Route path="lab" element={<LabHubPage />} />
              <Route path="lab/:labId" element={<LabPage />} />
              <Route path="arena" element={<PracticeArenaPage />} />
              <Route path="flashcards" element={<FlashcardsPage />} />
              <Route path="flashcards/review" element={<ReviewPage />} />
              <Route path="assessments" element={<AssessmentListPage />} />
              <Route path="assessments/:assessmentId" element={<AssessmentRunnerPage />} />
              <Route path="assessments/:assessmentId/take" element={<AssessmentRunnerPage />} />
              <Route path="assessments/:assessmentId/report/:attemptId" element={<AssessmentReportPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="reference" element={<ReferencePage />} />
              <Route path="accessibility" element={<AccessibilityPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProviders>
  );
}
