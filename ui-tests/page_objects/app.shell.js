const Page = require('./page');
const appConst = require('../libs/app_const');

// What the shell renders around the sections, all light DOM: the app bar with the title of the page
// shown and the theme switcher, and one SectionMount per section visited - the visible one carries
// data-status='active', the others stay mounted in a wrapper with display: none.
const XPATH = {
  appBarTitle: "//header[@data-component='AppBar']//h1",
  themeSwitcher: "//header[@data-component='AppBar']//button[@data-component='ThemeSwitcher']",
};

class AppShell extends Page {
  // Waits until `read()` returns `expected`; the failure names what was read last.
  async waitForValue(what, read, expected, ms = appConst.TIMEOUT.MEDIUM) {
    let actual;
    try {
      await this.getBrowser().waitUntil(
        async () => {
          actual = await read();
          return actual === expected;
        },
        { timeout: ms },
      );
    } catch (err) {
      throw new Error(`${what} should be '${expected}', it is '${actual}'`, { cause: err });
    }
  }

  // The title in the app bar: the active section's, or the app's own name on the home page.
  async getAppBarTitle() {
    const title = await this.findElement(XPATH.appBarTitle);
    return (await title.getText()).trim();
  }

  // Moves the pointer over the title in the app bar: off the rail and off the page under the bar.
  async hoverAppBarTitle() {
    const title = await this.findElement(XPATH.appBarTitle);
    await title.moveTo();
  }

  waitForAppBarTitle(expected, ms) {
    return this.waitForValue('The app bar title', () => this.getAppBarTitle(), expected, ms);
  }

  // The browser tab: 'XP Settings / <section>', or 'XP Settings' alone on the home page.
  waitForDocumentTitle(expected, ms) {
    return this.waitForValue('The browser tab title', () => this.getTitle(), expected, ms);
  }

  waitForUrl(expected, ms) {
    return this.waitForValue('The url', () => this.getBrowser().getUrl(), expected, ms);
  }

  // The sections mounted, in DOM order, as [{ section, active, displayed }]: `section` is the
  // mount's data-section ('<app>:<name>'), `displayed` is false for one kept hidden.
  getSectionMounts() {
    return this.getBrowser().execute(() =>
      [...document.querySelectorAll("[data-component='SectionMount']")].map((mount) => ({
        section: mount.dataset.section,
        active: mount.dataset.status === 'active',
        displayed: mount.getClientRects().length > 0,
      })),
    );
  }

  async getSectionMount(sectionId) {
    return (await this.getSectionMounts()).find((mount) => mount.section === sectionId);
  }

  // The mounts on show - one, the active section's.
  async getDisplayedSectionMounts() {
    return (await this.getSectionMounts()).filter((mount) => mount.displayed);
  }

  // Theme. The switcher in the app bar steps through system → light → dark; its label names the
  // step a click takes ('Switch to light theme', 'Switch to dark theme', 'Use system theme'). The
  // choice is kept in localStorage ('enonic:theme'), absent until the first click.

  getThemeSwitcherLabel() {
    return this.getAttribute(XPATH.themeSwitcher, 'aria-label');
  }

  // 'system', 'light', 'dark', or null while the visitor has not chosen.
  getStoredTheme() {
    return this.getBrowser().execute(() => localStorage.getItem('enonic:theme'));
  }

  async clickOnThemeSwitcher() {
    try {
      const before = await this.getThemeSwitcherLabel();
      await this.clickOnElement(XPATH.themeSwitcher);
      await this.getBrowser().waitUntil(
        async () => (await this.getThemeSwitcherLabel()) !== before,
        { timeout: appConst.TIMEOUT.MEDIUM, timeoutMsg: 'The theme switcher did not step' },
      );
    } catch (err) {
      await this.handleError('Theme switcher', 'err_theme_switcher', err);
    }
  }

  // Clicks the switcher until the stored choice is `theme` ('system', 'light' or 'dark').
  async selectTheme(theme) {
    for (let step = 0; step < 3 && (await this.getStoredTheme()) !== theme; step++) {
      await this.clickOnThemeSwitcher();
    }
    const stored = await this.getStoredTheme();
    if (stored !== theme) {
      throw new Error(`The theme switcher was stepped to '${stored}', not to '${theme}'`);
    }
  }

  // Forgets the visitor's choice, so the next load starts from the system theme.
  clearStoredTheme() {
    return this.getBrowser().execute(() => localStorage.removeItem('enonic:theme'));
  }

  // Whether the shell is dark: the 'dark' class on <html>, which its own styles hang on.
  isShellDark() {
    return this.getBrowser().execute(() => document.documentElement.classList.contains('dark'));
  }

  // The colour the app bar is painted in, as the browser computed it.
  getAppBarBackgroundColor() {
    return this.getBrowser().execute(
      () =>
        getComputedStyle(document.querySelector("header[data-component='AppBar']")).backgroundColor,
    );
  }
}

module.exports = AppShell;
