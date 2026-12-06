import store from '../app/store';
import { pushToast, removeToast } from '../features/ui/uiSlice';

const actions = new Map();

export const dismissToast = (id) => {
  actions.delete(id);
  store.dispatch(removeToast(id));
};

export const runToastAction = (id) => {
  const fn = actions.get(id);
  if (fn) fn();
  dismissToast(id);
};

const show = (type, message, { duration = 3500, action } = {}) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  if (action) actions.set(id, action.onClick);
  store.dispatch(pushToast({ id, type, message, duration, actionLabel: action ? action.label : '' }));
  setTimeout(() => dismissToast(id), duration);
};

export const toast = {
  success: (message, options) => show('success', message, options),
  error: (message, options) => show('error', message, options),
  info: (message, options) => show('info', message, options),
};