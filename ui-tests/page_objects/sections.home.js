const Page = require('./page');
const appConst = require('../libs/app_const');

// The Settings home page (SectionsHome), what the shell shows at '#/': one row per section the
// visitor may open, in the order of the rail. A row is
// `<a data-component="SectionsHomeRow" data-section="<app>:<name>" href="#/<path>">` with the
// section's title and, under it, its description; the row of the section pointed at or focused,
// here or in the rail, carries `data-highlighted`. With no section to list, the page holds the
// empty state instead (sections.empty.js). Light DOM, the shell's own, so XPath serves it.
const HOME = "//div[@data-component='SectionsHome']";
const ROW = `${HOME}//a[@data-component='SectionsHomeRow']`;
const XPATH = {
  container: HOME,
  rows: ROW,
  list: `${HOME}/ul`,
  rowTitle: './span/span[1]',
  rowDescription: './span/span[2]',
  rowByTitle: (title) => `${ROW}[span/span[1][text()='${title}']]`,
  emptyState: `${HOME}/div[@data-component='SectionsEmpty']`,
};

class SectionsHome extends Page {
  async waitForLoaded(ms = appConst.TIMEOUT.MEDIUM) {
    try {
      await this.waitForElementDisplayed(XPATH.container, ms);
    } catch (err) {
      await this.handleError('The Settings home page was not loaded', 'err_sections_home', err);
    }
  }

  isLoaded() {
    return this.isElementDisplayed(XPATH.container);
  }

  // The rows in display order, as [{ title, href }]: `href` as written, e.g. '#/test-provider-users'.
  async getRows() {
    const links = await this.findElements(XPATH.rows);
    const rows = [];
    for (const link of links) {
      const title = await link.$(XPATH.rowTitle);
      rows.push({ title: await title.getText(), href: await link.getAttribute('href') });
    }
    return rows;
  }

  // The titles of the sections listed, in display order.
  async getSectionNames() {
    return (await this.getRows()).map(({ title }) => title);
  }

  // The line under the section's title.
  async getDescription(title) {
    const row = await this.findElement(XPATH.rowByTitle(title));
    const description = await row.$(XPATH.rowDescription);
    return (await description.getText()).trim();
  }

  // The `href` of the section's row as written, e.g. '#/test-provider-users'.
  getSectionHref(title) {
    return this.getAttribute(XPATH.rowByTitle(title), 'href');
  }

  // The `data-section` of the section's row, '<app>:<name>' - what its mount carries as well.
  getSectionId(title) {
    return this.getAttribute(XPATH.rowByTitle(title), 'data-section');
  }

  // The titles of the rows drawn as hovered: the one pointed at or focused, here or in the rail.
  async getHighlightedSectionNames() {
    const links = await this.findElements(XPATH.rows);
    const names = [];
    for (const link of links) {
      if ((await link.getAttribute('data-highlighted')) != null) {
        names.push(await (await link.$(XPATH.rowTitle)).getText());
      }
    }
    return names;
  }

  // How many columns the list is laid out in: two on a wide window, one on a narrow one.
  async getColumnsCount() {
    const list = await this.findElement(XPATH.list);
    return this.getBrowser().execute(
      (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length,
      list,
    );
  }

  // Moves the pointer over the section's row.
  async hoverSection(title) {
    const row = await this.findElement(XPATH.rowByTitle(title));
    await row.moveTo();
  }

  // Gives the section's row the keyboard focus, as tabbing to it would.
  async focusSection(title) {
    const row = await this.findElement(XPATH.rowByTitle(title));
    await this.getBrowser().execute((element) => element.focus(), row);
  }

  // The title of the row holding the focus; null while the focus is elsewhere.
  getFocusedSectionName() {
    return this.getBrowser().execute(() => {
      const row = document.activeElement?.closest("a[data-component='SectionsHomeRow']");
      return row ? row.querySelector('span > span').textContent : null;
    });
  }

  // Whether the page holds the empty state in place of the list.
  isEmptyStateDisplayed() {
    return this.isElementDisplayed(XPATH.emptyState);
  }

  async clickOnSection(title) {
    try {
      await this.clickOnElement(XPATH.rowByTitle(title));
    } catch (err) {
      await this.handleError(`Settings home page - '${title}' row`, 'err_home_click_section', err);
    }
  }
}

module.exports = SectionsHome;
