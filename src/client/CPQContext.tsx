import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import axios from "axios";

import type { InputParameters } from "../models/configservice/InputParameters";
import type { UIData } from "../models/ui/UIData";
import type { InitializeParameters } from "../models/ui/InitializeParameters";
import type { ScreenOption } from "../models/ui/ScreenOption";
import type { Page } from "../models/ui/Page";
import type { Screen } from "../models/ui/Screen";

// ---- Context Types ----
interface CPQContextProps {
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

  // ---- API Helper ----
  const postToServer = useCallback(
    async (endpoint: string, payload?: any) => {
      try {
        return await axios.post(`http://localhost:${serverPort}/cpq/${endpoint}`, payload);
      } catch (err) {
        console.error(`${endpoint} error`, err);
        throw err;
      }
    },
    [serverPort]
  );

  // ---- Actions ----
  const configure = useCallback(async () => {
    setLoading(true);
    try {
      const response = await postToServer("configure", { sessionId, selections: postedSelections });
      setUiData(response.data);
      setScreenOptionToFocus((response.data as UIData).OptionToFocus ?? "");
    } catch (err) {
      // error already logged in postToServer
    } finally {
      setLoading(false);
    }
  }, [sessionId, postedSelections, postToServer]);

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
        await postToServer("cancel", sid);
      } finally {
        window.location.href = redirectUrl;
      }
    },
    [postToServer]
  );

  const finalize = useCallback(
    async (sid: string, redirectUrl: string) => {
      try {
        await postToServer("finalize", sid);
      } finally {
        window.location.href = redirectUrl;
      }
    },
    [postToServer]
  );

  const savePartial = useCallback(
    async (sid: string) => {
      try {
        await postToServer("savePartial", sid);
        return true;
      } catch {
        return false;
      }
    },
    [postToServer]
  );

  const saveFull = useCallback(
    async (sid: string) => {
      try {
        await postToServer("saveFull", sid);
        return true;
      } catch {
        return false;
      }
    },
    [postToServer]
  );

  const start = useCallback(
    async (inputs: InputParameters) => {
      setLoading(true);
      try {
        const response = await postToServer("start", { inputs });
        setUiData(response.data);
        setScreenOptionToFocus((response.data as UIData).OptionToFocus ?? "");
      } finally {
        setLoading(false);
      }
    },
    [postToServer]
  );

  const initialize = useCallback(
    async (inputs: InitializeParameters) => {
      try {
        const response = await postToServer("initialize", inputs);
        setSessionId(response.data);
        return response.data;
      } catch {
        return "";
      }
    },
    [postToServer]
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

export function useCPQ() {
  const ctx = useContext(CPQContext);
  if (!ctx) throw new Error("useCPQ must be used within a CPQProvider");
  return ctx;
}
