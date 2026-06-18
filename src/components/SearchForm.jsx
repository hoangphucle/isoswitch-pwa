import React, { useEffect, useRef, useState } from "react";

const SEARCH_DEBOUNCE_MS = 180;

export default function SearchForm({ onSearch }) {
  const [query, setQuery] = useState("");
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSearchRef.current(query);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [query]);

  const handleChange = (e) => {
    setQuery(e.target.value);
  };

  return (
    <div
      style={{

        width: "100%",

        maxWidth: "600px",

        marginBottom: "14px"

      }}
    >
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="VD: 33MAV61AN001 hoặc 33BMB1016"
        style={{

          width: "100%",

          padding: "16px 18px",

          fontSize: "16px",

          borderRadius: "14px",

          border:
            "1px solid #c9d4d0",

          outline: "none",

          color: "#0f172a",

          background:
            "#fbfaf6",

          boxSizing: "border-box",

          boxShadow:
            "0 12px 28px rgba(15,23,42,.08)",

          backdropFilter: "blur(10px)",

          transition:
            "border .2s ease, box-shadow .2s ease"

        }}
      />
    </div>
  );
}
