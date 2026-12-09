module.exports = Object.freeze({
  SUITE_TIMEOUT: 180000,
  TIMEOUT: {
    MEDIUM: 3000,
  },
  // The accounts the specs log in as. SU is the instance's own (test-config/system.properties); it
  // passes the access rules of every section. The other two are made by the test application when
  // it starts (uitest-adfs-provider, main.js), fixed, so a spec neither creates nor deletes them.
  ACCOUNT: {
    SU: { name: 'su', password: 'password' },
    // 'Administration Console Login' alone: no section's access rules include it.
    NO_SECTIONS: { name: 'test-provider-no-sections', password: 'Test-Provider-No-Sections-1' },
    // 'Administration Console Login' and the test application's viewer role, 'Test Provider App'.
    VIEWER: { name: 'test-provider-viewer', password: 'Test-Provider-Viewer-1' },
  },
  // The Settings admin tool, relative to 'base.url'.
  SETTINGS_TOOL_PATH: 'com.enonic.xp.app.settings/main',
  // The home page: its title in the app bar (phrase: app.displayName), the label of its link in the
  // rail (nav.home), the browser tab over it (app.tabTitle) and its hash.
  HOME: {
    TITLE: 'Settings',
    RAIL_LABEL: 'Settings Home',
    DOCUMENT_TITLE: 'XP Settings',
    HASH: '#/',
  },
  // The browser tab over a section (phrase: app.tabTitle, then the section's title).
  documentTitle: (section) => `XP Settings / ${section}`,
  // What the home page shows with no section to list (phrases: sections.empty, sections.empty.hint).
  SECTIONS_EMPTY: {
    MESSAGE: 'No administration applications',
    HINT: 'Install one, or check that its access rules include you',
  },
  // The sections of the test application 'Test ADFS ID Provider' (com.enonic.uitest:adfs-idprovider),
  // the only sections the suite knows by name, in the order the rail lists them (`config.order`):
  // each with its title, its description on the home page, the 'data-section' of its mount, its url
  // segment and the line its page shows to a visitor holding the viewer role. The first is open to the test application's admin
  // role alone, the other two to its viewer role as well.
  TEST_SECTIONS: [
    {
      title: 'Test User Extension',
      description: 'Test page of the User extension',
      id: 'com.enonic.uitest.adfs_idprovider:test-users',
      path: 'test-provider-users',
      viewerText: 'Viewer User Extension',
      openToViewer: false,
    },
    {
      title: 'Test Group Extension',
      description: 'Test page of the Group extension',
      id: 'com.enonic.uitest.adfs_idprovider:test-groups',
      path: 'test-provider-groups',
      viewerText: 'Viewer Group Extension',
      openToViewer: true,
    },
    {
      title: 'Test Role Extension',
      description: 'Test page of the Role extension',
      id: 'com.enonic.uitest.adfs_idprovider:test-roles',
      path: 'test-provider-roles',
      viewerText: 'Viewer Role Extension',
      openToViewer: true,
    },
  ],
});
