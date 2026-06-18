import { useCallback, useState } from "react";
import { buildSearchResult } from "../utils/searchLogic";

export function useSearchController({ devices, ciData, ciMap }) {
  const [results, setResults] = useState([]);
  const [highlight, setHighlight] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);

  const resetSearch = useCallback(() => {
    setResults([]);
    setHighlight([]);
    setSelectedDevice(null);
  }, []);

  const handleSearch = useCallback(
    (q, type) => {
      const {
        results: nextResults,
        highlight: nextHighlight,
        selectedDevice: nextSelected,
      } = buildSearchResult({ q, type, devices, ciData, ciMap });

      setResults(nextResults);
      setHighlight(nextHighlight);
      setSelectedDevice(nextSelected);
    },
    [ciData, ciMap, devices],
  );

  return {
    results,
    highlight,
    selectedDevice,
    setSelectedDevice,
    resetSearch,
    handleSearch,
  };
}
