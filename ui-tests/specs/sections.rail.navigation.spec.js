const webDriverHelper = require('../libs/WebDriverHelper');
const settingsUtils = require('../libs/settings.utils');
const shellChecks = require('../libs/shell.checks');
const appConst = require('../libs/app_const');
const assert = require('node:assert');
const MenuSectionsRail = require('../page_objects/menu.sections.rail');
const AppShell = require('../page_objects/app.shell');
const SectionsHome = require('../page_objects/sections.home');

describe('sections.rail.navigation.spec - the rail lists the sections in their order, the home page opens by default and lists them too, and a click or a url moves the active item, the app bar title, the browser tab and the section shown together', function () {
  this.timeout(appConst.SUITE_TIMEOUT);
  if (typeof browser === 'undefined') {
    webDriverHelper.setupBrowser();
  }

  // The sections of the test application, in the order of their `config.order`. SU passes the
  // access rules of all three.
  const SECTIONS = appConst.TEST_SECTIONS;

  it('GIVEN SU is logged in WHEN the Settings app has been opened from the XP menu THEN the home page should be opened AND the sections of the test application should be listed in the rail and on the home page in their order', async () => {
    // 1. Log in and click on the Settings link in the XP menu.
    const menuSectionsRail = await settingsUtils.navigateToSettingsApp();
    // 2. Verify that the home page is the one opened, listing what the rail lists.
    await shellChecks.assertHomeIsShown();
    await settingsUtils.saveScreenshot('settings_opened');
    // 3. Verify the rail and the home page: the three test sections, in order among whatever else
    //    the instance has.
    for (const names of [
      await menuSectionsRail.getSectionNames(),
      await new SectionsHome().getSectionNames(),
    ]) {
      assert.deepEqual(
        shellChecks.testSectionsAmong(names),
        SECTIONS.map((section) => section.title),
      );
    }
  });

  it('GIVEN the Settings app is opened WHEN each item of the test application has been clicked in the rail THEN the item should become the active one AND the app bar title, the browser tab, the url and the page should follow', async () => {
    let menuSectionsRail = new MenuSectionsRail();
    // Down the rail and back up, so every click is a switch from another section.
    for (const section of [...SECTIONS, ...[...SECTIONS].reverse().slice(1)]) {
      await menuSectionsRail.clickOnSectionButton(section.title);
      await shellChecks.assertTestSectionIsShown(section);
    }
  });

  it('GIVEN a section is opened WHEN the home link has been clicked in the rail THEN the home page should be shown with the section kept mounted AND a click on a row of the home page should open its section', async () => {
    let menuSectionsRail = new MenuSectionsRail();
    let appShell = new AppShell();
    for (const section of SECTIONS) {
      // 1. Leave the section opened by the test before, or by the row clicked last.
      await menuSectionsRail.clickOnHomeButton();
      await shellChecks.assertHomeIsShown(appConst.HOME.HASH);
      // 2. The sections visited are still mounted, none of them on show.
      const mounted = await appShell.getSectionMounts();
      assert.ok(mounted.length > 0, 'The sections visited should stay mounted');
      // 3. Open the section by its row.
      await new SectionsHome().clickOnSection(section.title);
      await shellChecks.assertTestSectionIsShown(section);
    }
    await menuSectionsRail.clickOnHomeButton();
    await settingsUtils.saveScreenshot('settings_home_after_sections');
  });

  it('GIVEN SU is logged in WHEN each section of the test application has been opened by its url THEN that section should be opened', async () => {
    for (const section of SECTIONS) {
      await settingsUtils.openSettingsByHash(`#/${section.path}`);
      await shellChecks.assertTestSectionIsShown(section);
    }
  });

  it('GIVEN SU is logged in WHEN the Settings app has been opened with no section in the url THEN the home page should be opened', async () => {
    for (const hash of ['', '#/']) {
      await settingsUtils.openSettingsByHash(hash);
      await shellChecks.assertHomeIsShown();
    }
  });

  it('GIVEN SU is logged in WHEN the Settings app has been opened at a path no section answers to THEN the home page should be opened instead', async () => {
    for (const hash of [
      '#/no-such-section',
      '#/no-such-section/with/a/sub-path',
      // Starts with a section's path without being it: that section must not answer for it.
      `#/${SECTIONS[0].path}-admin`,
    ]) {
      await settingsUtils.openSettingsByHash(hash);
      await shellChecks.assertHomeIsShown(appConst.HOME.HASH);
    }
    await settingsUtils.saveScreenshot('unknown_section_path');
  });
});
