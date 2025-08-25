// Utility functions to trigger command palette from anywhere in the app

export const openCommandPalette = () => {
  const event = new CustomEvent('open-command-palette');
  document.dispatchEvent(event);
};

export const openTaskCreation = () => {
  const event = new CustomEvent('open-task-creation');
  document.dispatchEvent(event);
};