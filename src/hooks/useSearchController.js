import { useCallback, useState } from "react";
import { buildSearchResult } from "../utils/searchLogic";

export function useSearchController({ devices, ciData, ciMap, catalog }) {
  const [results, setResults] = useState([]);
  const [highlight, setHighlight] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [searchMode, setSearchMode] = useState(null);

  const resetSearch = useCallback(() => {
    setResults([]);
    setHighlight([]);
    setSelectedDevice(null);
    setSearchMode(null);
  }, []);

  const handleSearch = useCallback(
    (q, type) => {
      const {
        results: nextResults,
        highlight: nextHighlight,
        selectedDevice: nextSelected,
        searchMode: nextSearchMode,
      } = buildSearchResult({ q, type, devices, ciData, ciMap, catalog });

      setResults(nextResults);
      setHighlight(nextHighlight);
      setSelectedDevice(nextSelected);
      setSearchMode(nextSearchMode);
    },
    [ciData, ciMap, devices, catalog],
  );

  return {
    results,
    highlight,
    selectedDevice,
    searchMode,
    setSelectedDevice,
    resetSearch,
    handleSearch,
  };
}
