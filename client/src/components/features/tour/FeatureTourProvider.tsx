import { AnnouncementDestination, AnnouncementId, findAnnouncement } from '@lyra/shared';
import { useBackLayer } from '@oreydelman/myui/hooks';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import { FEATURE_TOURS } from '@/components/features/tour/featureTours';
import HighlightRing from '@/components/features/tour/HighlightRing';
import { bringIntoView, waitForVisibleTarget } from '@/components/features/tour/tourDom';
import TourStepLayer from '@/components/features/tour/TourStepLayer';
import { ResolvedStep, resolveStepFrom } from '@/components/features/tour/tourSteps';
import { useAnnouncementTourTracking } from '@/hooks/analytics/useAnnouncementTourTracking';
import { useSettingsDialog } from '@/providers/SettingsDialogProvider';

interface ActiveTour {
  announcementId: AnnouncementId;
  mode: 'highlight' | 'tour';
  stepIndex: number;
  element: HTMLElement;
  pathname: string;
  livesInSettings: boolean;
}

interface FeatureTourContextValue {
  startAnnouncement: (announcementId: AnnouncementId) => void;
}

const FeatureTourContext = createContext<FeatureTourContextValue | undefined>(undefined);

export const FeatureTourProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation('announcements');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isSettingsOpen, openSettings } = useSettingsDialog();
  const trackTourOutcome = useAnnouncementTourTracking();
  const [activeTour, setActiveTour] = useState<ActiveTour | null>(null);
  const runRef = useRef(0);

  const endTour = useCallback(() => {
    runRef.current += 1;
    setActiveTour(null);
  }, []);

  const goToDestination = useCallback(
    (destination: AnnouncementDestination) => {
      if (destination.kind === 'settings') {
        openSettings(destination.tab);

        return;
      }

      navigate(destination.path);
    },
    [navigate, openSettings]
  );

  const startAnnouncement = useCallback(
    async (announcementId: AnnouncementId) => {
      const announcement = findAnnouncement(announcementId);

      if (!announcement) {
        return;
      }

      const run = runRef.current + 1;
      runRef.current = run;
      setActiveTour(null);
      goToDestination(announcement.destination);

      const tour = FEATURE_TOURS[announcementId];
      const isSuperseded = () => runRef.current !== run;
      const isDestinationShown = () =>
        announcement.destination.kind !== 'route' ||
        window.location.pathname === announcement.destination.path;
      const highlighted = await waitForVisibleTarget(
        tour.highlight,
        isSuperseded,
        isDestinationShown
      );

      if (!highlighted || isSuperseded()) {
        return;
      }

      const firstStep: ResolvedStep | null =
        tour.steps.length === 0
          ? { index: 0, element: highlighted }
          : resolveStepFrom(tour.steps, 0, 1);

      if (!firstStep) {
        return;
      }

      bringIntoView(firstStep.element);
      setActiveTour({
        announcementId,
        mode: tour.steps.length === 0 ? 'highlight' : 'tour',
        stepIndex: firstStep.index,
        element: firstStep.element,
        pathname: window.location.pathname,
        livesInSettings: announcement.destination.kind === 'settings',
      });
    },
    [goToDestination]
  );

  const showStep = useCallback((step: ResolvedStep) => {
    bringIntoView(step.element);
    setActiveTour(current =>
      current ? { ...current, stepIndex: step.index, element: step.element } : current
    );
  }, []);

  const finishTour = useCallback(
    (outcome: 'completed' | 'skipped') => {
      if (activeTour) {
        trackTourOutcome(activeTour.announcementId, outcome);
      }

      endTour();
    },
    [activeTour, endTour, trackTourOutcome]
  );

  const goToNextStep = useCallback(() => {
    if (!activeTour) {
      return;
    }

    const next = resolveStepFrom(
      FEATURE_TOURS[activeTour.announcementId].steps,
      activeTour.stepIndex + 1,
      1
    );

    if (!next) {
      finishTour('completed');

      return;
    }

    showStep(next);
  }, [activeTour, finishTour, showStep]);

  const goToPreviousStep = useCallback(() => {
    if (!activeTour) {
      return;
    }

    const previous = resolveStepFrom(
      FEATURE_TOURS[activeTour.announcementId].steps,
      activeTour.stepIndex - 1,
      -1
    );

    if (previous) {
      showStep(previous);
    }
  }, [activeTour, showStep]);

  // The target can unmount under the tour (data reloads, an empty list fills in). Pick the
  // tour up where it can continue, or leave quietly.
  const recoverFromLostTarget = useCallback(() => {
    if (!activeTour) {
      return;
    }

    const steps = FEATURE_TOURS[activeTour.announcementId].steps;
    const recovered = resolveStepFrom(steps, activeTour.stepIndex, 1);

    if (!recovered) {
      endTour();

      return;
    }

    showStep(recovered);
  }, [activeTour, endTour, showStep]);

  const skipTour = useCallback(() => finishTour('skipped'), [finishTour]);

  useBackLayer(activeTour?.mode === 'tour', skipTour);

  // Leaving the screen ends the tour for good; reopening the announcement starts it again.
  useEffect(() => {
    if (activeTour && pathname !== activeTour.pathname) {
      endTour();
    }
  }, [activeTour, pathname, endTour]);

  useEffect(() => {
    if (activeTour?.livesInSettings && !isSettingsOpen) {
      endTour();
    }
  }, [activeTour, isSettingsOpen, endTour]);

  useEffect(() => {
    if (activeTour?.mode !== 'tour') {
      return;
    }

    const skipOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        skipTour();
      }
    };

    window.addEventListener('keydown', skipOnEscape);

    return () => window.removeEventListener('keydown', skipOnEscape);
  }, [activeTour?.mode, skipTour]);

  const value = useMemo(
    () => ({ startAnnouncement: (id: AnnouncementId) => void startAnnouncement(id) }),
    [startAnnouncement]
  );

  const renderActiveTour = () => {
    if (!activeTour) {
      return null;
    }

    if (activeTour.mode === 'highlight') {
      return <HighlightRing element={activeTour.element} dismissHighlight={endTour} />;
    }

    const { announcementId, stepIndex, element } = activeTour;
    const steps = FEATURE_TOURS[announcementId].steps;
    const contentKey = `${announcementId}.steps.${steps[stepIndex].contentKey}`;

    return (
      <TourStepLayer
        key={announcementId}
        element={element}
        title={t(`${contentKey}.title`)}
        body={t(`${contentKey}.body`)}
        position={stepIndex + 1}
        total={steps.length}
        goToNextStep={goToNextStep}
        goToPreviousStep={goToPreviousStep}
        skipTour={skipTour}
        recoverFromLostTarget={recoverFromLostTarget}
      />
    );
  };

  return (
    <FeatureTourContext.Provider value={value}>
      {children}
      {renderActiveTour()}
    </FeatureTourContext.Provider>
  );
};

export const useFeatureTour = () => {
  const context = useContext(FeatureTourContext);

  if (!context) {
    throw new Error('useFeatureTour must be used within FeatureTourProvider');
  }

  return context;
};
