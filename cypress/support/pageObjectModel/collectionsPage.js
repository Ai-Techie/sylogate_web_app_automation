
class CollectionsPage {
  // Click the Collections tab label and ensure collections table is visible
  goToCollectionsTab() {
    cy.contains('label', /Collections/i, { timeout: 8000 }).scrollIntoView().click({ force: true });
    cy.get('table tbody tr.h-12.cursor-pointer', { timeout: 10000 }).should('exist');
  }

  // Returns the first collection row as a chainable
  getFirstCollectionRow() {
    return cy.get('table tbody tr.h-12.cursor-pointer', { timeout: 8000 }).first();
  }

  // Returns the status cell text of the collection
  getFirstCollectionStatus() {
    return this.getFirstCollectionRow().find('td').eq(5).invoke('text').then((t) => (t || '').trim());
  }

  // Detect which action icon is visible in the collection row.
  // Resolves to one of: 'pause' (disable icon), 'play' (activate icon), 'any' (some svg present), 'none' (no icon found)
  firstActionIconType() {
    return this.getFirstCollectionRow().then(($row) => {
      const $rowJ = Cypress.$($row);
      const $pause = $rowJ.find('svg._pauseIcon_t4jvc_29').filter(':visible');
      if ($pause.length) return cy.wrap('pause');

      const $play = $rowJ.find('svg._playIcon_t4jvc_32').filter(':visible');
      if ($play.length) return cy.wrap('play');

      // Fallback: any visible svg in the Action
      const $any = $rowJ.find('td').last().find('svg').filter(':visible');
      if ($any.length) return cy.wrap('any');

      return cy.wrap('none');
    });
  }

  // Click the pause (disable) icon
  clickPauseIconOnFirstCollection() {
    return this._clickActionIconInFirstRow([
      'span[data-tooltip-id="collectionsTooltip"] svg._pauseIcon_t4jvc_29',
      'svg._pauseIcon_t4jvc_29',
      'td:last-child svg',
      'svg'
    ]);
  }

  // Click the play (activate) icon
  clickPlayIconOnFirstCollection() {
    return this._clickActionIconInFirstRow([
      'span[data-tooltip-id="collectionsTooltip"] svg._playIcon_t4jvc_32',
      'svg._playIcon_t4jvc_32',
      'td:last-child svg',
      'svg'
    ]);
  }

  _clickActionIconInFirstRow(selectors = []) {
    return this.getFirstCollectionRow().within(() => {
      const combined = selectors.filter(Boolean).join(', ');
      return cy.get(combined, { timeout: 5000 })
        .filter(':visible')
        .first()
        .scrollIntoView()
        .click({ force: true });
    });
  }

  // Generic modal paragraph text getter
  getModalText() {
    return cy.get('body', { timeout: 5000 }).then(($body) => {
      const found = $body.find('p.font-ibm.text-xl.font-medium.text-text-heading').filter(':visible').first();
      if (found && found.length) return cy.wrap(found);
      // Fallback: search by text pattern
      return cy.contains('p', /Do you want to (activate|disable) this bill\?/i, { timeout: 5000 });
    });
  }

  // Click Disable button in modal
  confirmDisable() {
    return cy.get('button[data-action="disable"]', { timeout: 5000 }).scrollIntoView().click({ force: true });
  }

  // Click Activate button in modal
  confirmActivate() {
    return cy.get('button[data-action="enable"]', { timeout: 5000 }).scrollIntoView().click({ force: true });
  }

  // Validate success toast for bill disable/activate
  validateSuccessToast(rx) {
    return cy.contains(rx, { timeout: 10000 }).should('be.visible');
  }
}

export default new CollectionsPage();