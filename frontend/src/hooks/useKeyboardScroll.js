import { useState, useEffect, useCallback, useRef } from 'react';
import { Keyboard, View } from 'react-native';

/**
 * useKeyboardScroll
 * Provides scroll ref, keyboard height, layout callbacks and focus helper
 * for authentication screens with scrollable forms.
 */
export default function useKeyboardScroll() {
  const [kb, setKb] = useState(0);
  const scrollRef = useRef(null);
  const fieldRefs = useRef({});

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKb(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKb(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const fieldLayout = useCallback((name) => (e) => {
    fieldRefs.current[name] = e.nativeEvent.layout;
  }, []);

  const formLayout = useCallback((e) => {
    // Stored for potential future use
  }, []);

  const focus = useCallback((name) => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current.scrollToEnd({ animated: true });
      }, 50);
    }
  }, []);

  return {
    scrollRef,
    kb,
    formLayout,
    fieldLayout,
    focus,
  };
}
