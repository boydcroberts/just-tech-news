const DASHBOARD_TABS = [
  { key: 'posts', label: 'My Posts', href: '/dashboard?tab=posts' },
  { key: 'saved', label: 'Saved', href: '/dashboard?tab=saved' },
  { key: 'comments', label: 'Comments', href: '/dashboard?tab=comments' }
];

const normalizeDashboardTab = tab => {
  if (DASHBOARD_TABS.some(dashboardTab => dashboardTab.key === tab)) {
    return tab;
  }

  return 'posts';
};

const buildDashboardTabs = activeTab =>
  DASHBOARD_TABS.map(tab => ({
    ...tab,
    active: tab.key === activeTab
  }));

module.exports = {
  buildDashboardTabs,
  normalizeDashboardTab
};
