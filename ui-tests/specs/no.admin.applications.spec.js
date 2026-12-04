const webDriverHelper = require('../libs/WebDriverHelper');
const settingsUtils = require('../libs/settings.utils');
const appConst = require('../libs/app_const');
const assert = require('node:assert');
const MenuSectionsRail = require('../page_objects/menu.sections.rail');
const SectionsEmpty = require('../page_objects/sections.empty');
const SectionsHome = require('../page_objects/sections.home');
const AppShell = require('../page_objects/app.shell');

describe("no.admin.applications.spec - an account no section's access rules include may open the Settings app but none of its sections: the rail has no section and the home page shows 'No administration applications'", function () {
  this.timeout(appConst.SUITE_TIMEOUT);
  if (typeof browser === 'undefined') {
    webDriverHelper.setupBrowser();
  }

  // The Settings tool is open to everyone who can reach XP admin, and 'Administration Console
  // Login' is all this account holds. SU cannot stand in for it: SU passes every section's rules.
  const ACCOUNT = appConst.ACCOUNT.NO_SECTIONS;

  async function assertNoSections() {
    const sectionsEmpty = new SectionsEmpty();
    const sectionsHome = new SectionsHome();
    const menuSectionsRail = new MenuSectionsRail();
    const appShell = new AppShell();
    // 1. The home page is the one shown: its link in the rail is the active one, and the app bar
    //    and the browser tab carry the app's own name.
    await menuSectionsRail.waitForHomeActive();
    assert.equal(await menuSectionsRail.getHomeLabel(), appConst.HOME.RAIL_LABEL);
    await appShell.waitForAppBarTitle(appConst.HOME.TITLE);
    await appShell.waitForDocumentTitle(appConst.HOME.DOCUMENT_TITLE);
    // 2. In place of its list the page holds the message and, since the visitor is not an
    //    administrator, the hint under it.
    await sectionsHome.waitForLoaded();
    await sectionsEmpty.waitForLoaded();
    assert.ok(await sectionsHome.isEmptyStateDisplayed(), 'The home page should hold the message');
    assert.deepEqual(await sectionsHome.getSectionNames(), []);
    assert.equal(await sectionsEmpty.getMessage(), appConst.SECTIONS_EMPTY.MESSAGE);
    assert.equal(await sectionsEmpty.getHint(), appConst.SECTIONS_EMPTY.HINT);
    assert.equal(await sectionsEmpty.getRole(), 'status');
    // 3. The rail has the home link alone, not a single section.
    assert.deepEqual(await menuSectionsRail.getSectionNames(), []);
    // 4. Nothing is mounted.
    assert.equal(await sectionsEmpty.getSectionMountsCount(), 0, 'No section should be mounted');
  }

  it("GIVEN the account with no section is logged in WHEN the Settings app has been opened THEN the home page should show 'No administration applications' with its hint AND the rail should have no section", async () => {
    // 1. Log in as the fixed account and open the Settings app from the XP menu.
    await settingsUtils.navigateToSettingsApp(ACCOUNT);
    await new SectionsEmpty().waitForLoaded();
    await settingsUtils.saveScreenshot('no_administration_applications');
    // 2. Verify the home page with the message, the rail without sections and nothing mounted.
    await assertNoSections();
  });

  // A path no section answers to leads back to the home page, and with no section that is any path.
  it("GIVEN the account with no section is logged in WHEN the Settings app has been loaded at a path THEN the home page should be opened with 'No administration applications' AND nothing should be mounted", async () => {
    for (const hash of ['#/', '#/no-such-section', '#/no-such-section/with/a/sub-path?foo=bar']) {
      await settingsUtils.openSettingsByHash(hash);
      await assertNoSections();
      await new AppShell().waitForUrl(settingsUtils.getSettingsUrl() + appConst.HOME.HASH);
    }
  });
});
