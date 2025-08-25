import { useState, useCallback } from 'react';

// Global state for command palette
let isOpen = false;
let setGlobalOpen: ((open: boolean) => void) | null = null;
let setGlobalMode: ((mode: 'command' | 'task') => void) | null = null;

export const useCommandPalette = () => {
  const [open, setOpen] = useState(isOpen);
  const [mode, setMode] = useState<'command' | 'task'>('command');

  // Register the global setters
  if (!setGlobalOpen) {
    setGlobalOpen = setOpen;
    setGlobalMode = setMode;
  }

  const openCommandPalette = useCallback(() => {
    if (setGlobalOpen) {
      setGlobalOpen(true);
      setGlobalMode?.('command');
    }
  }, []);

  const openTaskCreation = useCallback(() => {
    if (setGlobalOpen) {
      setGlobalOpen(true);
      setGlobalMode?.('task');
    }
  }, []);

  const closeCommandPalette = useCallback(() => {
    if (setGlobalOpen) {
      setGlobalOpen(false);
    }
  }, []);

  return {
    open,
    setOpen,
    mode,
    setMode,
    openCommandPalette,
    openTaskCreation,
    closeCommandPalette,
  };
};

// Global functions to trigger command palette from anywhere
export const triggerCommandPalette = () => {
  if (setGlobalOpen) {
    setGlobalOpen(true);
    setGlobalMode?.('command');
  }
};

export const triggerTaskCreation = () => {
  if (setGlobalOpen) {
    setGlobalOpen(true);
    setGlobalMode?.('task');
  }
};