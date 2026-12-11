/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
} from 'react';

const STORAGE_KEY = 'athenaeum_reading_list';

export const ADD_BOOK = 'ADD_BOOK';
export const REMOVE_BOOK = 'REMOVE_BOOK';
export const CLEAR_LIST = 'CLEAR_LIST';

export const ReadingListContext = createContext(null);

function loadInitialReadingList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case ADD_BOOK: {
      const book = action.payload;
      if (!book || !book.id) {
        return state;
      }
      if (state.some((item) => item.id === book.id)) {
        return state;
      }
      return [...state, book];
    }
    case REMOVE_BOOK: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) {
        return state;
      }
      return state.filter((item) => item.id !== targetId);
    }
    case CLEAR_LIST:
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(
    readingListReducer,
    [],
    loadInitialReadingList,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or serialization errors
    }
  }, [items]);

  const addBook = useCallback((book) => {
    dispatch({ type: ADD_BOOK, payload: book });
  }, []);

  const removeBook = useCallback((bookOrId) => {
    dispatch({ type: REMOVE_BOOK, payload: bookOrId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: CLEAR_LIST });
  }, []);

  const isInList = useCallback(
    (bookId) => items.some((item) => item.id === bookId),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      addBook,
      removeBook,
      clearList,
      isInList,
      dispatch,
    }),
    [items, addBook, removeBook, clearList, isInList],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}
