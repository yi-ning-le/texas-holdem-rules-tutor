import { useEffect, useState } from "react";
import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Navigate,
  Outlet,
} from "@tanstack/react-router";
import { sequentialChapterPrefix } from "./domain/progress";
import { ChapterSummary } from "./pages/ChapterSummary";
import { CourseMap } from "./pages/CourseMap";
import { GraduationGame } from "./pages/GraduationGame";
import { GuidedGame } from "./pages/GuidedGame";
import { Home } from "./pages/Home";
import { LearningSummary } from "./pages/LearningSummary";
import { Lesson } from "./pages/Lesson";
import { useCourseStore } from "./store/courseStore";
import { useI18n } from "./i18n";

function ChapterRoute() {
  const chapterId = Number(chapterRoute.useParams().chapterId);
  const current = useCourseStore((state) => state.currentChapter);
  const completed = useCourseStore((state) => state.completedChapters);
  const openChapter = useCourseStore((state) => state.openChapter);
  const unlockedThrough = sequentialChapterPrefix(completed).length + 1;
  const valid = Number.isInteger(chapterId) && chapterId >= 1 && chapterId <= 7;
  const unlocked = valid && chapterId <= unlockedThrough;

  useEffect(() => {
    if (unlocked && current !== chapterId) openChapter(chapterId);
  }, [chapterId, current, openChapter, unlocked]);

  if (!unlocked) return <Navigate to="/course" replace />;
  if (current !== chapterId) return null;
  return <Lesson />;
}

function ChapterSummaryRoute() {
  const chapterId = Number(chapterSummaryRoute.useParams().chapterId);
  const completed = useCourseStore((state) => state.completedChapters);
  if (!Number.isInteger(chapterId) || !completed.includes(chapterId))
    return <Navigate to="/course" replace />;
  return <ChapterSummary chapterId={chapterId} />;
}

function GuidedRoute() {
  const completed = useCourseStore((state) => state.completedChapters);
  return sequentialChapterPrefix(completed).length >= 7 ? (
    <GuidedGame />
  ) : (
    <Navigate to="/course" replace />
  );
}

function GraduationRoute() {
  const completed = useCourseStore((state) => state.completedChapters);
  const graduationCompleted = useCourseStore((state) => state.graduationCompleted);
  const graduationStep = useCourseStore((state) => state.graduationStep);
  if (sequentialChapterPrefix(completed).length < 8) return <Navigate to="/course" replace />;
  if (graduationCompleted && graduationStep === 3)
    return <Navigate to="/learning-summary" replace />;
  return <GraduationGame />;
}

function SummaryRoute() {
  const completed = useCourseStore((state) => state.graduationCompleted);
  return completed ? <LearningSummary /> : <Navigate to="/graduation" replace />;
}

function App() {
  const { t } = useI18n();
  const [hydrated, setHydrated] = useState(() => useCourseStore.persist.hasHydrated());
  useEffect(() => {
    setHydrated(useCourseStore.persist.hasHydrated());
    return useCourseStore.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  if (!hydrated) return null;
  return (
    <>
      <a
        className="skip-link fixed top-[max(0.5rem,env(safe-area-inset-top))] left-[max(0.5rem,env(safe-area-inset-left))] z-[100] rounded-[0.6rem] bg-white px-4 py-[0.7rem] font-extrabold text-[#070a0d] [transform:translateY(-200%)] focus-visible:[transform:translateY(0)]"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {t("app.skipToContent")}
      </a>
      <Outlet />
    </>
  );
}

const rootRoute = createRootRoute({
  component: App,
  notFoundComponent: () => <Navigate to="/" replace />,
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Home });
const courseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/course",
  component: CourseMap,
});
const chapterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/chapter/$chapterId",
  component: ChapterRoute,
});
const chapterSummaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/chapter/$chapterId/summary",
  component: ChapterSummaryRoute,
});
const guidedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/guided",
  component: GuidedRoute,
});
const graduationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/graduation",
  component: GraduationRoute,
});
const summaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learning-summary",
  component: SummaryRoute,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  courseRoute,
  chapterRoute,
  chapterSummaryRoute,
  guidedRoute,
  graduationRoute,
  summaryRoute,
]);

export const router = createRouter({ routeTree, history: createHashHistory() });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
