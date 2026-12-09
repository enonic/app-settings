/**
 * The checks several specs make of the shell: that one section is the one shown, and that the home
 * page is. Both read the rail for what is there - the distro may add sections of its own, and the
 * specs pass with them and without them.
 */
const assert = require('node:assert');
const appConst = require('./app_const');
const settingsUtils = require('./settings.utils');
const MenuSectionsRail = require('../page_objects/menu.sections.rail');
const AppShell = require('../page_objects/app.shell');
const SectionsHome = require('../page_objects/sections.home');
const TestExtensionPage = require('../page_objects/test.extension.page');

// The rail, the app bar, the browser tab and the mounts agree that `title` is the section shown,
// and the url is exactly `hash` on the tool's url.
async function assertShellShows(title, hash) {
  const menuSectionsRail = new MenuSectionsRail();
  const appShell = new AppShell();
  // 1. The rail: this item is the active one and the current page, and no other is.
  await menuSectionsRail.waitForSectionActive(title);
  assert.deepEqual(await menuSectionsRail.getCurrentPageSectionNames(), [title]);
  // 2. The app bar, the browser tab and the url.
  await appShell.waitForAppBarTitle(title);
  await appShell.waitForDocumentTitle(appConst.documentTitle(title));
  await appShell.waitForUrl(settingsUtils.getSettingsUrl() + hash);
  // 3. One mount is on show, and it is the active one.
  const displayed = await appShell.getDisplayedSectionMounts();
  assert.equal(displayed.length, 1, `One mount should be on show: ${JSON.stringify(displayed)}`);
  assert.ok(
    displayed[0].active,
    `The mount on show should be the active one: ${JSON.stringify(displayed[0])}`,
  );
  return displayed[0];
}

module.exports = {
  // The section titled `title` is the one shown, at `hash`: any section, whose page is its
  // application's own and is not looked into. Returns its mount, { section, active, displayed }.
  assertSectionIsShown: assertShellShows,

  // The titles of the test application's sections among `names`, in the order `names` has them.
  testSectionsAmong(names) {
    const titles = appConst.TEST_SECTIONS.map((section) => section.title);
    return names.filter((name) => titles.includes(name));
  },

  // `section` (an entry of appConst.TEST_SECTIONS) is the one shown, at `hash` - its root unless
  // given - and its page has rendered inside its mount.
  async assertTestSectionIsShown(section, hash = `#/${section.path}`) {
    const mount = await assertShellShows(section.title, hash);
    assert.equal(mount.section, section.id);
    const page = new TestExtensionPage(section);
    await page.waitForLoaded();
    assert.equal(await page.getTitle(), section.title);
  },

  // The home page is the one shown: the rail, the app bar and the browser tab agree on it, no
  // section is on show, and the page lists the sections of the rail, each row leading where its
  // rail item does. The url is the tool's own, with or without '#/' - exactly `hash` when given.
  // Returns the titles of the sections listed.
  async assertHomeIsShown(hash) {
    const menuSectionsRail = new MenuSectionsRail();
    const appShell = new AppShell();
    const sectionsHome = new SectionsHome();
    // 1. The rail: the home link is the active one and the current page, and no section is.
    await menuSectionsRail.waitForHomeActive();
    assert.equal(await menuSectionsRail.getHomeLabel(), appConst.HOME.RAIL_LABEL);
    assert.deepEqual(await menuSectionsRail.getActiveSectionNames(), []);
    assert.deepEqual(await menuSectionsRail.getCurrentPageSectionNames(), []);
    // 2. The app bar, the browser tab and the url.
    await appShell.waitForAppBarTitle(appConst.HOME.TITLE);
    await appShell.waitForDocumentTitle(appConst.HOME.DOCUMENT_TITLE);
    const settingsUrl = settingsUtils.getSettingsUrl();
    if (hash == null) {
      const url = await settingsUtils.getBrowser().getUrl();
      assert.ok(
        [settingsUrl, settingsUrl + appConst.HOME.HASH].includes(url),
        `The url should be the one of the home page, it is '${url}'`,
      );
    } else {
      await appShell.waitForUrl(settingsUrl + hash);
    }
    // 3. No mount is on show: a section visited before stays mounted, hidden.
    const displayed = await appShell.getDisplayedSectionMounts();
    assert.deepEqual(displayed, [], `No mount should be on show: ${JSON.stringify(displayed)}`);
    // 4. The page lists the sections of the rail, in its order, with the links of its items.
    await sectionsHome.waitForLoaded();
    const railNames = await menuSectionsRail.getSectionNames();
    assert.ok(railNames.length > 0, 'The rail should list a section');
    const railItems = [];
    for (const title of railNames) {
      railItems.push({ title, href: await menuSectionsRail.getSectionHref(title) });
    }
    assert.deepEqual(await sectionsHome.getRows(), railItems);
    return railNames;
  },
};
