import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const BookmarkContext = createContext(null);

export const BookmarkProvider = ({ children }) => {
  const [bookmarks, setBookmarks] = useState([]); // array of offer ids

  useEffect(() => {
    const saved = localStorage.getItem("localloot_bookmarks");
    if (saved) setBookmarks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("localloot_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  const isBookmarked = (id) => bookmarks.includes(id);

  const toggleBookmark = (id) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const value = useMemo(() => ({ bookmarks, isBookmarked, toggleBookmark }), [bookmarks]);
  return <BookmarkContext.Provider value={value}>{children}</BookmarkContext.Provider>;
};

export const useBookmarks = () => useContext(BookmarkContext);


