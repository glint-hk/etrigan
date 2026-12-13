import ReactGA from 'react-ga4';

export const initGA = () => {
  ReactGA.initialize('G-MGX26XEENY'); // Replace with your GA tracking ID
};

export const logPageView = (userId) => {
  if (userId) {
    ReactGA.set({ userId });
  }
  ReactGA.send({ hitType: 'pageview', page: window.location.pathname + window.location.search });
};

export const logEvent = (category, action, label = '') => {
  ReactGA.event({
    category,
    action,
    label
  });
};

export const logException = (description = '', fatal = false) => {
  if (description) {
    ReactGA.exception({ description, fatal });
  }
};

export const logDailyActiveUser = (userId) => {
  const lastActiveDate = localStorage.getItem('lastActiveDate');
  const today = new Date().toISOString().split('T')[0];

  if (lastActiveDate !== today) {
    localStorage.setItem('lastActiveDate', today);
    logEvent('User', 'Daily Active User', userId);
  }
};
