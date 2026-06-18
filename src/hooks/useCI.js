import { useEffect, useState } from "react";
import { normalizeCI } from "../utils/normalize";

export function useCI() {
  const [ciData, setCiData] = useState({ tus: {}, index: {} });
  const [ciMap, setCiMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/ci_data.json")
      .then((r) => r.json())
      .then((d) => {
        setCiData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!ciData?.tus) return;

    const map = {};
    Object.entries(ciData.tus).forEach(([tu, tuData]) => {
      (tuData.devices || []).forEach((d) => {
        const full = normalizeCI(d, {
          tu,
          vitri: tuData.vitri,
          mc: tuData.mc,
        });
        if (full.kks) map[full.kks] = full;
        if (full.cap) map[full.cap] = full;
      });
    });

    setCiMap(map);
  }, [ciData]);

  return { ciData, ciMap, loading };
}
