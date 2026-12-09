const Page = require('./page');
const appConst = require('../libs/app_const');

// The rail on the left of the Settings app: the link to the home page and, under it, one link per
// section the visitor may open, in the order the shell sorted them. A section's link is
// `<a href="#/<path>" aria-label="<title>" data-section="<app>:<name>">`, the home link
// `<a data-component="SectionRailHome" href="#/">`; the one of the page shown carries
// `data-status="active"` and `aria-current="page"`. While the home page is shown, the link of the
// section pointed at or focused, here or on that page, carries `data-highlighted`. Light DOM, so
// XPath serves it.
//
// Which sections there are is not the shell's to say, so nothing here names one: a section is
// addressed by its title.
const RAIL = "//nav[@data-component='SectionRail']";
const XPATH = {
  container: RAIL,
  homeButton: `${RAIL}//ul//a[@data-component='SectionRailHome']`,
  sectionButtons: `${RAIL}//ul//a[@data-section]`,
  sectionButtonByLabel: (label) => `${RAIL}//ul//a[@aria-label='${label}']`,
};

class MenuSectionsRail extends Page {
  async waitForLoaded(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.waitForElementDisplayed(XPATH.container, ms);
    } catch (err) {
      await this.handleError('Sections rail was not loaded', 'err_rail', err);
    }
  }

  // The label of the home link: 'Settings Home'.
  getHomeLabel() {
    return this.getAttribute(XPATH.homeButton, 'aria-label');
  }

  // Whether the home link is the active one and the current page: both, or neither.
  async isHomeActive() {
    const status = await this.getAttribute(XPATH.homeButton, 'data-status');
    const current = await this.getAttribute(XPATH.homeButton, 'aria-current');
    return status === 'active' && current === 'page';
  }

  async waitForHomeActive(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.getBrowser().waitUntil(() => this.isHomeActive(), { timeout: ms });
    } catch (err) {
      await this.handleError(
        'Sections rail - the home link should be the active one',
        'err_rail_home_active',
        err,
      );
    }
  }

  // Clicks on the home link and waits until it is the active one.
  async clickOnHomeButton() {
    try {
      await this.clickOnElement(XPATH.homeButton);
    } catch (err) {
      await this.handleError('Sections rail - the home link', 'err_rail_click_home', err);
    }
    await this.waitForHomeActive();
  }

  // The values of `attribute` of the section links, in display order.
  async getSectionAttributes(attribute) {
    const links = await this.findElements(XPATH.sectionButtons);
    const values = [];
    for (const link of links) {
      values.push({
        name: await link.getAttribute('aria-label'),
        value: await link.getAttribute(attribute),
      });
    }
    return values;
  }

  // The titles of all the sections in the rail, in display order.
  async getSectionNames() {
    return (await this.getSectionAttributes('aria-label')).map(({ name }) => name);
  }

  // The titles of the links carrying data-status='active' - one, the section shown.
  async getActiveSectionNames() {
    const links = await this.getSectionAttributes('data-status');
    return links.filter(({ value }) => value === 'active').map(({ name }) => name);
  }

  // The titles of the links marked aria-current='page' - the active one and no other.
  async getCurrentPageSectionNames() {
    const links = await this.getSectionAttributes('aria-current');
    return links.filter(({ value }) => value === 'page').map(({ name }) => name);
  }

  // The titles of the links drawn as hovered: the section pointed at or focused, here or on the
  // home page.
  async getHighlightedSectionNames() {
    const links = await this.getSectionAttributes('data-highlighted');
    return links.filter(({ value }) => value != null).map(({ name }) => name);
  }

  // Moves the pointer over the section's link.
  async hoverSectionButton(label) {
    const link = await this.findElement(XPATH.sectionButtonByLabel(label));
    await link.moveTo();
  }

  // Gives the home link the keyboard focus, as tabbing to it would.
  async focusHomeButton() {
    const link = await this.findElement(XPATH.homeButton);
    await this.getBrowser().execute((element) => element.focus(), link);
  }

  // Gives the section's link the keyboard focus, as tabbing to it would.
  async focusSectionButton(label) {
    const link = await this.findElement(XPATH.sectionButtonByLabel(label));
    await this.getBrowser().execute((element) => element.focus(), link);
  }

  // The label of the rail's link holding the focus, the home link's among them; null while the
  // focus is elsewhere.
  getFocusedLabel() {
    return this.getBrowser().execute(() => {
      const link = document.activeElement?.closest("nav[data-component='SectionRail'] a");
      return link ? link.getAttribute('aria-label') : null;
    });
  }

  // The `href` of the section's link as written, e.g. '#/test-provider-users'.
  getSectionHref(label) {
    return this.getAttribute(XPATH.sectionButtonByLabel(label), 'href');
  }

  isSectionButtonDisplayed(label) {
    return this.isElementDisplayed(XPATH.sectionButtonByLabel(label));
  }

  async waitForSectionActive(label, ms = appConst.TIMEOUT.MEDIUM) {
    let active;
    try {
      await this.getBrowser().waitUntil(
        async () => {
          active = await this.getActiveSectionNames();
          return active.length === 1 && active[0] === label;
        },
        { timeout: ms },
      );
    } catch (err) {
      await this.handleError(
        `Sections rail - '${label}' should be the active section, active: [${active}]`,
        'err_rail_active_section',
        err,
      );
    }
  }

  // Clicks on the section's link and waits until that section is the active one.
  async clickOnSectionButton(label) {
    try {
      await this.clickOnElement(XPATH.sectionButtonByLabel(label));
    } catch (err) {
      await this.handleError(`Sections rail - '${label}' link`, 'err_rail_click_section', err);
    }
    await this.waitForSectionActive(label);
  }
}

module.exports = MenuSectionsRail;
