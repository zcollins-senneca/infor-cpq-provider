import React, { createContext, useCallback, useMemo, useState } from "react";
import type { InputParameters } from "../models/configservice/InputParameters";
import type { UIData } from "../models/ui/UIData";
import type { InitializeParameters } from "../models/ui/InitializeParameters";
import type { ScreenOption } from "../models/ui/ScreenOption";
import type { Page } from "../models/ui/Page";
import type { Screen } from "../models/ui/Screen";
import { postToServer } from './cpqHelpers';

// ---- Context Types ----
export interface CPQContextProps {
  data: UiPage[] | null;
  loading: boolean;
  addSelection: (id: string, value: string | null, doConfig: boolean) => Promise<void>;
  configure: () => Promise<void>;
  cancel: (sessionId: string, redirectUrl: string) => Promise<void>;
  finalize: (sessionId: string, redirectUrl: string) => Promise<void>;
  savePartial: (sessionId: string) => Promise<boolean>;
  saveFull: (sessionId: string) => Promise<boolean>;
  start: (inputs: InputParameters) => Promise<void>;
  initialize: (inputs: InitializeParameters) => Promise<string>;
  screenOptionToFocus: string;
  findScreenOption: (id: string) => ScreenOption | undefined;
  findPage: (index: number) => Page | undefined;
  findScreen: (index: number, pageIdx: number) => Screen | undefined;
}

// ---- UI Models ----
interface UiSection {
  showCaption: boolean;
  showDescription: boolean;
  showSeparator: boolean;
  caption: string | null;
  description: string | null;
  screenOptions: string[];
}

interface UiPage {
  sections: UiSection[];
  caption: string;
}

// ---- Context ----
const CPQContext = createContext<CPQContextProps | undefined>(undefined);

export const CPQProvider: React.FC<{ children: React.ReactNode; serverPort?: number }> = ({
  children,
  serverPort = 3001,
}) => {
  const [uiData, setUiData] = useState<UIData>();
  const [loading, setLoading] = useState(false);
  const [postedSelections, updateSelection] = useState<{ id: string; value: string | null }[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [screenOptionToFocus, setScreenOptionToFocus] = useState("");

  // ---- Derived Pages ----
  const data = useMemo<UiPage[]>(() => {
    if (!uiData) return [];
    return uiData.Pages.filter((p) => p.IsVisible).map((p, pageIndex) => {
      const sections = p.Screens.filter((s) => s.IsVisible).reduce<UiSection[]>((acc, s) => {
        const needsNewSection = s.ShowCaption || s.ShowDescription || s.ShowSeparator || acc.length === 0;
        if (needsNewSection) {
          acc.push({
            showCaption: s.ShowCaption,
            showDescription: s.ShowDescription,
            showSeparator: s.ShowSeparator,
            caption: s.Caption,
            description: s.Description,
            screenOptions: [],
          });
        }
        acc[acc.length - 1].screenOptions.push(
          ...s.ScreenOptions.filter((so) => so.IsVisible).map((so) => so.ID)
        );
        return acc;
      }, []);
      return {
        caption: p.Caption ?? `Page ${pageIndex + 1}`,
        sections,
      };
    });
  }, [uiData]);

  // ---- Actions ----
  const configure = useCallback(async () => {
    setLoading(true);
    try {
      const response = await postToServer<UIData>("configure", serverPort, { sessionId, selections: postedSelections });
      setUiData(response);
      setScreenOptionToFocus((response as UIData).OptionToFocus ?? "");
    } finally {
      setLoading(false);
    }
  }, [sessionId, postedSelections, serverPort]);

  const addSelection = useCallback(
    async (id: string, value: string | null, doConfig: boolean) => {
      updateSelection((prev) => [...prev, { id, value }]);
      if (doConfig) await configure();
    },
    [configure]
  );

  const cancel = useCallback(
    async (sid: string, redirectUrl: string) => {
      try {
        await postToServer("cancel", serverPort, sid);
      } finally {
        window.location.href = redirectUrl;
      }
    },
    [serverPort]
  );

  const finalize = useCallback(
    async (sid: string, redirectUrl: string) => {
      try {
        await postToServer("finalize", serverPort, sid);
      } finally {
        window.location.href = redirectUrl;
      }
    },
    [serverPort]
  );

  const savePartial = useCallback(
    async (sid: string) => {
      try {
        await postToServer("savePartial", serverPort, sid);
        return true;
      } catch {
        return false;
      }
    },
    [serverPort]
  );

  const saveFull = useCallback(
    async (sid: string) => {
      try {
        await postToServer("saveFull", serverPort, sid);
        return true;
      } catch {
        return false;
      }
    },
    [serverPort]
  );

  const start = useCallback(
    async (inputs: InputParameters) => {
      setLoading(true);
      try {
        const response = await postToServer<UIData>("start", serverPort, { inputs });
        setUiData(response);
        setScreenOptionToFocus((response as UIData).OptionToFocus ?? "");
      } finally {
        setLoading(false);
      }
    },
    [serverPort]
  );

  const initialize = useCallback(
    async (inputs: InitializeParameters) => {
      try {
        const response = await postToServer<string>("initialize", serverPort, inputs);
        setSessionId(response);
        return response;
      } catch {
        return "";
      }
    },
    [serverPort]
  );

  // ---- Lookups ----
  const findScreenOption = useCallback(
    (id: string): ScreenOption | undefined => {
      if (!uiData) return undefined;
      for (const page of uiData.Pages) {
        for (const screen of page.Screens) {
          const option = screen.ScreenOptions.find((so) => so.ID === id);
          if (option) return option;
        }
      }
      return undefined;
    },
    [uiData]
  );

  const findPage = useCallback((idx: number) => uiData?.Pages[idx], [uiData]);
  const findScreen = useCallback((idx: number, pidx: number) => uiData?.Pages[pidx]?.Screens[idx], [uiData]);

  return (
    <CPQContext.Provider
      value={{
        data,
        loading,
        addSelection,
        configure,
        cancel,
        finalize,
        savePartial,
        saveFull,
        start,
        initialize,
        screenOptionToFocus,
        findScreenOption,
        findPage,
        findScreen,
      }}
    >
      {children}
    </CPQContext.Provider>
  );
};

export default CPQContext;