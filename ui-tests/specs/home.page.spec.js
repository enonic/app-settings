const webDriverHelper = require('../libs/WebDriverHelper');
const settingsUtils = require('../libs/settings.utils');
const shellChecks = require('../libs/shell.checks');
const appConst = require('../libs/app_const');
const assert = require('node:assert');
const MenuSectionsRail = require('../page_objects/menu.sections.rail');
const AppShell = require('../page_objects/app.shell');
const SectionsHome = require('../page_objects/sections.home');

describe('home.page.spec - the home page lists the sections with their descriptions, a row leads where the rail item of its section does, a row and its rail item are highlighted together, and the keyboard and the browser history move across it', function () {
  this.timeout(appConst.SUITE_TIMEOUT);
  if (typeof browser === 'undefined') {
    webDriverHelper.setupBrowser();
  }

  // SU passes the access rules of all three sections of the test application.
  const SECTIONS = appConst.TEST_SECTIONS;
  const [USERS, GROUPS, ROLES] = SECTIONS;
  const HOME_HASH = appConst.HOME.HASH;
  // '#/test-provider-groups/some/sub-path?foo=bar&x=1'
  const DEEP_HASH = `#/${GROUPS.path}/some/sub-path?foo=bar&x=1`;

  // The row and the rail item drawn as hovered are those of `titles` - one section, or none - and
  // no rail item is drawn as active: a highlight is never the active state.
  async function waitForHighlighted(titles) {
    const menuSectionsRail = new MenuSectionsRail();
    const sectionsHome = new SectionsHome();
    let actual;
    try {
      await settingsUtils.getBrowser().waitUntil(
        async () => {
          actual = {
            rail: await menuSectionsRail.getHighlightedSectionNames(),
            home: await sectionsHome.getHighlightedSectionNames(),
          };
          return (
            JSON.stringify(actual.rail) === JSON.stringify(titles) &&
            JSON.stringify(actual.home) === JSON.stringify(titles)
          );
        },
        { timeout: appConst.TIMEOUT.MEDIUM },
      );
    } catch (err) {
      throw new Error(
        `[${titles}] should be highlighted in the rail and on the home page: ${JSON.stringify(actual)}`,
        { cause: err },
      );
    }
    assert.deepEqual(await menuSectionsRail.getActiveSectionNames(), []);
  }

  // Presses `key` and waits until `read()` names `expected` as the item holding the focus.
  async function pressAndWaitForFocus(key, read, expected) {
    await settingsUtils.getBrowser().keys(key);
    await new AppShell().waitForValue(`The focus after '${key}'`, read, expected);
  }

  // Where `key` moves the focus from `index` among `count` items filled in reading order into
  // `columns`: left and right follow that order, up and down keep the column, Home and End jump to
  // the ends, and a key that would leave the grid moves nothing.
  function focusTarget(index, key, count, columns) {
    const target = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - columns,
      ArrowDown: index + columns,
      Home: 0,
      End: count - 1,
    }[key];
    return target >= 0 && target < count ? target : index;
  }

  it('GIVEN SU is logged in WHEN the Settings app has been opened THEN each section of the test application should be listed on the home page with its description AND the list should be laid out in two columns', async () => {
    const sectionsHome = new SectionsHome();
    // 1. Log in and open the Settings app: the home page.
    await settingsUtils.navigateToSettingsApp();
    await shellChecks.assertHomeIsShown();
    await settingsUtils.saveScreenshot('home_page');
    // 2. Verify the description under each title.
    for (const section of SECTIONS) {
      assert.equal(await sectionsHome.getDescription(section.title), section.description);
    }
    // 3. More than one section on a wide window: two columns.
    assert.equal(await sectionsHome.getColumnsCount(), 2);
  });

  // Every row, whatever application its section belongs to: the instance may list sections of its
  // own, and the shell opens them all the same way. What a section shows is not looked into.
  it('GIVEN the home page is opened WHEN each row has been clicked THEN the section of that row should be opened at the url of the row AND its rail item, the app bar title and the browser tab should follow', async () => {
    const menuSectionsRail = new MenuSectionsRail();
    const sectionsHome = new SectionsHome();
    await settingsUtils.openSettingsByHash(HOME_HASH);
    const titles = await shellChecks.assertHomeIsShown(HOME_HASH);
    for (const title of titles) {
      // 1. What the row says of its section: where it leads and which mount is its own.
      const href = await sectionsHome.getSectionHref(title);
      const sectionId = await sectionsHome.getSectionId(title);
      // 2. Click on the row: the home page gives way to the section.
      await sectionsHome.clickOnSection(title);
      const mount = await shellChecks.assertSectionIsShown(title, href);
      assert.equal(mount.section, sectionId);
      assert.ok(!(await sectionsHome.isLoaded()), 'The home page should not be shown');
      // 3. Back to the home page for the next row.
      await menuSectionsRail.clickOnHomeButton();
      await shellChecks.assertHomeIsShown(HOME_HASH);
    }
    assert.ok(titles.length >= SECTIONS.length, 'The rows of the test sections were clicked');
  });

  it('GIVEN a section has been left at a sub-path with a query string WHEN the home page has been opened THEN the row of that section should lead back to the same url AND a click on it should reopen the section there', async () => {
    const menuSectionsRail = new MenuSectionsRail();
    const sectionsHome = new SectionsHome();
    // 1. Open a section at a sub-path with a query string and leave it for the home page.
    await settingsUtils.openSettingsByHash(DEEP_HASH);
    await shellChecks.assertTestSectionIsShown(GROUPS, DEEP_HASH);
    await menuSectionsRail.clickOnHomeButton();
    // 2. Verify the row: it remembers what the rail item remembers; the other rows lead to roots.
    await shellChecks.assertHomeIsShown(HOME_HASH);
    assert.equal(await sectionsHome.getSectionHref(GROUPS.title), DEEP_HASH);
    assert.equal(await sectionsHome.getSectionHref(USERS.title), `#/${USERS.path}`);
    // 3. A click on the row: the section where it was left.
    await sectionsHome.clickOnSection(GROUPS.title);
    await shellChecks.assertTestSectionIsShown(GROUPS, DEEP_HASH);
    // 4. A click on the rail item, already active, resets the section - and the row with it.
    await menuSectionsRail.clickOnSectionButton(GROUPS.title);
    await shellChecks.assertTestSectionIsShown(GROUPS);
    await menuSectionsRail.clickOnHomeButton();
    assert.equal(await sectionsHome.getSectionHref(GROUPS.title), `#/${GROUPS.path}`);
  });

  it('GIVEN the home page is opened WHEN a row or a rail item has been pointed at or focused THEN the row and the rail item of that section should both be highlighted AND neither should become the active one', async () => {
    const menuSectionsRail = new MenuSectionsRail();
    const sectionsHome = new SectionsHome();
    const appShell = new AppShell();
    await settingsUtils.openSettingsByHash(HOME_HASH);
    await shellChecks.assertHomeIsShown(HOME_HASH);
    // 1. Nothing is highlighted to begin with.
    await appShell.hoverAppBarTitle();
    await waitForHighlighted([]);
    // 2. Point at a row: its rail item follows.
    await sectionsHome.hoverSection(GROUPS.title);
    await waitForHighlighted([GROUPS.title]);
    await settingsUtils.saveScreenshot('home_row_highlighted');
    // 3. Point at the rail item of another section: its row follows, the first one is let go.
    await menuSectionsRail.hoverSectionButton(ROLES.title);
    await waitForHighlighted([ROLES.title]);
    // 4. Take the pointer off both: nothing is highlighted.
    await appShell.hoverAppBarTitle();
    await waitForHighlighted([]);
    // 5. Focus a row, the pointer elsewhere: the focus highlights as the pointer does.
    await sectionsHome.focusSection(USERS.title);
    await waitForHighlighted([USERS.title]);
    // 6. The pointer and the focus on different sections: the pointer is the one shown, and the
    //    focus is back once the pointer has left.
    await sectionsHome.hoverSection(GROUPS.title);
    await waitForHighlighted([GROUPS.title]);
    await appShell.hoverAppBarTitle();
    await waitForHighlighted([USERS.title]);
  });

  it('GIVEN a section is opened WHEN the rail item of another section has been pointed at THEN no rail item should be highlighted', async () => {
    const menuSectionsRail = new MenuSectionsRail();
    // The highlight ties the rail to the home page; with a section shown there is nothing to tie.
    await menuSectionsRail.clickOnSectionButton(USERS.title);
    await shellChecks.assertTestSectionIsShown(USERS);
    await menuSectionsRail.hoverSectionButton(ROLES.title);
    assert.deepEqual(await menuSectionsRail.getHighlightedSectionNames(), []);
    assert.deepEqual(await menuSectionsRail.getActiveSectionNames(), [USERS.title]);
  });

  it("GIVEN the home page is opened WHEN the arrow keys, 'Home' and 'End' have been pressed on a row THEN the focus should move across the rows in reading order and along the columns AND 'Enter' should open the section of the row focused", async () => {
    const sectionsHome = new SectionsHome();
    await settingsUtils.openSettingsByHash(HOME_HASH);
    await shellChecks.assertHomeIsShown(HOME_HASH);
    // The rows are read off the page: the instance may list sections of its own among them.
    const rows = await sectionsHome.getSectionNames();
    const columns = await sectionsHome.getColumnsCount();
    const readFocus = () => sectionsHome.getFocusedSectionName();
    // 1. Start on the first row and walk the grid: every key from where the one before it led.
    await sectionsHome.focusSection(rows[0]);
    let index = 0;
    for (const key of [
      'ArrowLeft', // nowhere to go from the first row
      'ArrowUp',
      'ArrowRight',
      'ArrowDown',
      'ArrowLeft',
      'ArrowUp',
      'End',
      'ArrowRight', // nor from the last one
      'ArrowDown',
      'ArrowUp',
      'Home',
    ]) {
      index = focusTarget(index, key, rows.length, columns);
      await pressAndWaitForFocus(key, readFocus, rows[index]);
    }
    assert.equal(index, 0, 'The walk should end on the first row');
    // 2. Enter on the row focused opens its section.
    await sectionsHome.focusSection(ROLES.title);
    await settingsUtils.getBrowser().keys('Enter');
    await shellChecks.assertTestSectionIsShown(ROLES);
  });

  it("GIVEN the home page is opened WHEN the arrow keys, 'Home' and 'End' have been pressed in the rail THEN the focus should move along its links, the home link among them", async () => {
    const menuSectionsRail = new MenuSectionsRail();
    await settingsUtils.openSettingsByHash(HOME_HASH);
    await shellChecks.assertHomeIsShown(HOME_HASH);
    // The home link first, then the sections in their order: one column.
    const links = [appConst.HOME.RAIL_LABEL, ...(await menuSectionsRail.getSectionNames())];
    const readFocus = () => menuSectionsRail.getFocusedLabel();
    await menuSectionsRail.focusHomeButton();
    let index = 0;
    for (const key of [
      'ArrowUp',
      'ArrowDown',
      'ArrowDown',
      'ArrowUp',
      'End',
      'ArrowDown',
      'Home',
    ]) {
      index = focusTarget(index, key, links.length, 1);
      await pressAndWaitForFocus(key, readFocus, links[index]);
    }
    assert.equal(index, 0, 'The walk should end on the home link');
  });

  it("GIVEN a section is opened WHEN the rail item of another section has been reached with the arrow keys and 'Enter' has been pressed THEN that section should be opened AND its rail item alone should be the active one, with the focus kept on it", async () => {
    const menuSectionsRail = new MenuSectionsRail();
    const appShell = new AppShell();
    // 1. Open a section and put the focus on its rail item.
    await settingsUtils.openSettingsByHash(`#/${USERS.path}`);
    await shellChecks.assertTestSectionIsShown(USERS);
    await menuSectionsRail.focusSectionButton(USERS.title);
    // 2. Down the rail to the item of another section, one key per item on the way.
    const names = await menuSectionsRail.getSectionNames();
    const readFocus = () => menuSectionsRail.getFocusedLabel();
    const from = names.indexOf(USERS.title);
    const to = names.indexOf(ROLES.title);
    assert.ok(to > from + 1, 'There should be an item to pass between the two');
    for (let index = from + 1; index <= to; index++) {
      await pressAndWaitForFocus('ArrowDown', readFocus, names[index]);
    }
    // 3. The focus alone opens nothing: the first section is still the one shown.
    await shellChecks.assertTestSectionIsShown(USERS);
    // 4. Enter: the section of the item focused is opened.
    await settingsUtils.getBrowser().keys('Enter');
    await shellChecks.assertTestSectionIsShown(ROLES);
    await settingsUtils.saveScreenshot('rail_item_opened_by_keyboard');
    // 5. Verify the rail: this item alone is the active one and the current page, the home link is
    //    not, nothing is highlighted, and the focus stays where it was.
    assert.deepEqual(await menuSectionsRail.getActiveSectionNames(), [ROLES.title]);
    assert.deepEqual(await menuSectionsRail.getCurrentPageSectionNames(), [ROLES.title]);
    assert.ok(!(await menuSectionsRail.isHomeActive()), 'The home link should not be active');
    assert.deepEqual(await menuSectionsRail.getHighlightedSectionNames(), []);
    assert.equal(await menuSectionsRail.getFocusedLabel(), ROLES.title);
    // 6. The item of the section shown leads to its root, the one of the section left to where it
    //    was left - and that section stays mounted, hidden.
    assert.equal(await menuSectionsRail.getSectionHref(ROLES.title), `#/${ROLES.path}`);
    assert.equal(await menuSectionsRail.getSectionHref(USERS.title), `#/${USERS.path}`);
    assert.deepEqual(await appShell.getSectionMount(USERS.id), {
      section: USERS.id,
      active: false,
      displayed: false,
    });
  });

  it("GIVEN a section is opened WHEN the rail item of another section has been clicked and the browser's back and then forward have been pressed THEN the first section and then the second should be shown AND the rail should follow each time", async () => {
    const browser = settingsUtils.getBrowser();
    const menuSectionsRail = new MenuSectionsRail();
    const appShell = new AppShell();
    // What the rail and the mounts say with `shown` on show and `hidden` left behind.
    async function assertRailShows(shown, hidden) {
      await shellChecks.assertTestSectionIsShown(shown);
      // 1. The rail: the item of the section shown alone is the active one and the current page.
      assert.deepEqual(await menuSectionsRail.getActiveSectionNames(), [shown.title]);
      assert.deepEqual(await menuSectionsRail.getCurrentPageSectionNames(), [shown.title]);
      assert.ok(!(await menuSectionsRail.isHomeActive()), 'The home link should not be active');
      // 2. Both items lead to the roots: the one shown by reset, the other one was left there.
      assert.equal(await menuSectionsRail.getSectionHref(shown.title), `#/${shown.path}`);
      assert.equal(await menuSectionsRail.getSectionHref(hidden.title), `#/${hidden.path}`);
      // 3. The section left behind stays mounted, hidden.
      assert.deepEqual(await appShell.getSectionMount(hidden.id), {
        section: hidden.id,
        active: false,
        displayed: false,
      });
    }
    // 1. Open a section, then another one by its rail item: two entries of the history.
    await settingsUtils.openSettingsByHash(`#/${USERS.path}`);
    await shellChecks.assertTestSectionIsShown(USERS);
    await menuSectionsRail.clickOnSectionButton(ROLES.title);
    await assertRailShows(ROLES, USERS);
    // 2. Back: the first section, its rail item the active one again.
    await browser.back();
    await assertRailShows(USERS, ROLES);
    await settingsUtils.saveScreenshot('rail_after_history_back');
    // 3. Forward: the second section.
    await browser.forward();
    await assertRailShows(ROLES, USERS);
    // 4. Neither step mounted anything anew: the two sections visited, no other.
    assert.deepEqual(
      (await appShell.getSectionMounts()).map((mount) => mount.section).sort(),
      [USERS.id, ROLES.id].sort(),
    );
  });

  it("GIVEN a section has been opened from the home page WHEN the browser's back and then forward have been pressed THEN the home page and then the section should be shown", async () => {
    const browser = settingsUtils.getBrowser();
    // 1. The home page, then a section by its row: two entries of the history.
    await settingsUtils.openSettingsByHash(HOME_HASH);
    await shellChecks.assertHomeIsShown(HOME_HASH);
    await new SectionsHome().clickOnSection(USERS.title);
    await shellChecks.assertTestSectionIsShown(USERS);
    // 2. Back: the home page, with the section left mounted.
    await browser.back();
    await shellChecks.assertHomeIsShown(HOME_HASH);
    const mount = await new AppShell().getSectionMount(USERS.id);
    assert.deepEqual(mount, { section: USERS.id, active: false, displayed: false });
    // 3. Forward: the section again.
    await browser.forward();
    await shellChecks.assertTestSectionIsShown(USERS);
  });
});
