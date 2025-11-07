class ConfigurationsActionsPage {
  constructor() {
    // page url
    this.url = '/dashboard/oversight/configurations';

    // stable inputs inside modal
    this.titleInput = 'input[name="title"], input[data-id="title-input"], input[placeholder*="Type name"]';
    this.descriptionInput = 'textarea[name="description"], textarea[data-id="description-input"], textarea[placeholder*="Description"]';

    // prioritized selectors for action controls (mirrors AccessGroupModal style)
    this.editActionSelectors = [
      'span[data-tooltip-id="residentType"][data-tooltip-content="Edit Resident Type"]',
      'span._editIcon_132pa_49',
      'svg[data-id="resident-configuration-resident-type-edit-icon"]'
    ];

    this.deleteActionSelectors = [
      'span[data-tooltip-content="Delete Resident Type"]',
      'span._deleteIcon_132pa_49',
      'button[aria-label="Delete"]',
      'svg[data-id="resident-configuration-resident-type-delete-icon"]'
    ];

    // table & row selectors
    this.tableSelector = 'div._tableContainer_1fd6b_33, table, .table, .ant-table';
    this.tableRowSelector = 'tbody tr';

    // modal related selectors (Access parity)
    this.modalBody = 'div._modalBody_et6cx_18, div._modalBody_et6cx_18';
    this.modalWrapper = 'div[role="dialog"], div._modalWrapper_et6cx_1';
    this.modalHeaderRegex = /Edit Resident Type/i;

    // modal buttons
    this.saveButton = 'button[data-id="resident-configuration-resident-type-save-button"], button:contains("Save")';
    this.cancelButton = 'button[data-id="resident-configuration-resident-type-cancel-button"], button:contains("Cancel")';

    // hidden inputs fallback if any
    this.hiddenIdInput = 'input[name="residentTypeId"], input[data-id="resident-type-id"]';
  }

  visit() {
    return cy.visit(this.url);
  }

  // Access-style modal wait alias (keeps spec compatibility)
  waitForModal({ timeout = 10000 } = {}) {
    return cy.get(this.modalBody, { timeout }).should('be.visible');
  }
  waitForEditModal(opts = { timeout: 10000 }) { return this.waitForModal(opts); }

  // Disable floating overlays and tooltips like AccessGroupModal does
  disableFloatingOverlays() {
    return cy.document().then((doc) => {
      const id = 'cypress-disable-overlays-config';
      if (!doc.getElementById(id)) {
        const style = doc.createElement('style');
        style.id = id;
        style.innerHTML = `
          .chat-widget, .chat-bubble, .floating, .help-widget, .widget, .c-widget, .js-widget, .rcw-launcher,
          .react-tooltip, .tooltip, [role="tooltip"] {
            pointer-events: none !important;
            opacity: 1 !important;
          }
        `;
        doc.head.appendChild(style);
      }
      return cy.wrap(null);
    });
  }

  // scope to main content like AccessGroupModal
  mainScope() {
    return cy.get('main, #root, .main, .page-wrapper, .content', { timeout: 10000 }).filter(':visible').first();
  }

  waitForTable({ timeout = 15000 } = {}) {
    return this.mainScope().within(() => {
      cy.get(this.tableSelector, { timeout }).should('be.visible');
    });
  }

  // Access-style _findControlElement: try modal first then global (returns first jQuery wrapped node or null)
  _findControlElement(selectors = []) {
    const modalEl = Cypress.$(this.modalBody);
    for (const sel of selectors) {
      try {
        const found = modalEl.find(sel);
        if (found && found.length) return Cypress.$(found.first());
      } catch (e) { /* ignore invalid selectors */ }
    }
    for (const sel of selectors) {
      try {
        const found = Cypress.$(sel);
        if (found && found.length) return Cypress.$(found.first());
      } catch (e) { /* ignore */ }
    }
    return null;
  }

  // Access-style performNativeClick helper (dispatches native mouse events at element center)
  performNativeClick(domNode) {
    if (!domNode) return;
    return cy.window({ log: false }).then((win) => {
      try {
        const rect = domNode.getBoundingClientRect();
        const cx = Math.round(rect.left + rect.width / 2);
        const cyCoord = Math.round(rect.top + rect.height / 2);

        const stacked = win.document.elementsFromPoint(cx, cyCoord) || [];
        const originals = [];
        for (const node of stacked) {
          if (node === domNode) break;
          originals.push({ node, orig: node.style && node.style.pointerEvents });
          try { node.style.pointerEvents = 'none'; } catch (e) { /* ignore */ }
        }

        const createMouseEvent = (type) =>
          new win.MouseEvent(type, {
            view: win,
            bubbles: true,
            cancelable: true,
            clientX: cx,
            clientY: cyCoord,
            button: 0
          });

        domNode.dispatchEvent(createMouseEvent('mousemove'));
        domNode.dispatchEvent(createMouseEvent('mouseover'));
        domNode.dispatchEvent(createMouseEvent('pointerdown'));
        domNode.dispatchEvent(createMouseEvent('mousedown'));
        domNode.dispatchEvent(createMouseEvent('mouseup'));
        domNode.dispatchEvent(createMouseEvent('click'));

        for (const entry of originals) {
          try { entry.node.style.pointerEvents = entry.orig || ''; } catch (e) { /* ignore */ }
        }
      } catch (err) {
        try { domNode.click(); } catch (e) { /* ignore */ }
      }
      return cy.wait(300);
    });
  }

  // Access-style open helpers for select-like controls (kept for parity; may be unused)
  openSelectBySelectors(selectors = []) {
    const $control = this._findControlElement(selectors);
    if ($control && $control.length) {
      return cy.wrap($control).click({ force: true }).then(() => cy.wait(150));
    }
    throw new Error('openSelectBySelectors: control not found for selectors: ' + selectors.join(','));
  }

  openSelectByLabel(labelText) {
    return cy
      .contains(`${this.modalBody} label`, labelText, { timeout: 8000 })
      .should('be.visible')
      .then(($label) => {
        const $parent = $label.parent();
        const controlSelectors = this.editActionSelectors;
        let $control = $parent.siblings().find(controlSelectors.join(',')).first();
        if (!$control || !$control.length) {
          const $row = $parent.closest('div');
          $control = $row.find(controlSelectors.join(',')).first();
        }
        if ($control && $control.length) {
          return cy.wrap($control).click({ force: true }).then(() => cy.wait(150));
        }
        throw new Error(`openSelectByLabel: could not find control for label "${labelText}"`);
      });
  }

  // Click the edit icon on the first row (Access-style: Cypress-wrapped finds, prioritized selectors, click fallbacks)
  // NOTE: This version explicitly attempts the inner-SVG wrap-and-click path (like Access) if ancestor clicks don't open the modal.
  clickEditIconOnFirstRow() {
    return this.disableFloatingOverlays().then(() => {
      return this.mainScope().within(() => {
        cy.get(this.tableSelector, { timeout: 15000 }).should('be.visible');

        // alias the first data row
        cy.get(this.tableRowSelector, { timeout: 10000 }).first().as('firstRow');

        // Try to find the edit control inside the row via Cypress (retries)
        cy.get('@firstRow')
          .find(this.editActionSelectors.join(','), { timeout: 8000 })
          .filter(':visible')
          .first()
          .then(($found) => {
            if ($found && $found.length) {
              const node = $found.get(0);

              // Primary clickable candidate: prefer svg (if selector matched svg) then try ancestor
              const svgChild = $found.find('svg').get(0) || (node.tagName && node.tagName.toLowerCase() === 'svg' ? node : null);
              const clickableAncestor = node.tagName && node.tagName.toLowerCase() === 'svg' ? node.parentElement : node;

              // helper to quickly check modal presence
              const modalIsOpen = () => Cypress.$(this.modalWrapper + ':visible, ' + this.modalBody + ':visible').length > 0;

              // 1) Try clicking the ancestor first (keeps parity with previous attempts)
              cy.wrap(clickableAncestor).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
              cy.wait(200);

              // 2) If modal didn't open, try wrapping & clicking the inner svg (Access pattern)
              cy.then(() => {
                if (!modalIsOpen()) {
                  if (svgChild) {
                    cy.wrap(svgChild).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
                    cy.wait(200);
                  }
                }
              });

              // 3) trigger fallback on ancestor
              cy.then(() => {
                if (!modalIsOpen()) {
                  cy.wrap(clickableAncestor).trigger('mousedown', { force: true }).trigger('mouseup', { force: true }).click({ force: true });
                }
              });

              // 4) final native dispatch fallback on ancestor
              cy.then(() => {
                if (!modalIsOpen()) {
                  return this.performNativeClick(clickableAncestor);
                }
              });

              return;
            }

            // If not found in-row, fallback to global search (Cypress get)
            cy.get(this.editActionSelectors.join(','), { timeout: 8000 }).filter(':visible').first().then(($globalFound) => {
              if (!$globalFound || !$globalFound.length) {
                throw new Error('Edit action not found for first row using selectors: ' + this.editActionSelectors.join(','));
              }
              const node = $globalFound.get(0);

              const svgChildG = $globalFound.find('svg').get(0) || (node.tagName && node.tagName.toLowerCase() === 'svg' ? node : null);
              const clickableAncestorG = node.tagName && node.tagName.toLowerCase() === 'svg' ? node.parentElement : node;

              const modalIsOpenGlobal = () => Cypress.$(this.modalWrapper + ':visible, ' + this.modalBody + ':visible').length > 0;

              cy.wrap(clickableAncestorG).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
              cy.wait(200);

              cy.then(() => {
                if (!modalIsOpenGlobal()) {
                  if (svgChildG) {
                    cy.wrap(svgChildG).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
                    cy.wait(200);
                  }
                }
              });

              cy.then(() => {
                if (!modalIsOpenGlobal()) {
                  cy.wrap(clickableAncestorG).trigger('mousedown', { force: true }).trigger('mouseup', { force: true }).click({ force: true });
                }
              });

              cy.then(() => {
                if (!modalIsOpenGlobal()) {
                  return this.performNativeClick(clickableAncestorG);
                }
              });
            });
          });
      });
    });
  }

  // Alternate: click edit by row name (follows Access pattern of re-querying)
  clickEditIconForName(name) {
    return this.disableFloatingOverlays().then(() => {
      return this.mainScope().within(() => {
        cy.get(this.tableSelector, { timeout: 15000 }).should('be.visible');

        cy.contains('td', name, { timeout: 10000 }).should('be.visible').closest('tr').as('namedRow');

        cy.get('@namedRow').find(this.editActionSelectors.join(','), { timeout: 8000 }).filter(':visible').first().then(($found) => {
          if (!$found || !$found.length) throw new Error('Edit action not found for row with name: ' + name);
          const node = $found.get(0);
          const svgChild = $found.find('svg').get(0) || (node.tagName && node.tagName.toLowerCase() === 'svg' ? node : null);
          const clickable = node.tagName && node.tagName.toLowerCase() === 'svg' ? node.parentElement : node;

          cy.wrap(clickable).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
          cy.wait(200);

          cy.then(() => {
            const present = Cypress.$(this.modalWrapper + ':visible, ' + this.modalBody + ':visible').length > 0;
            if (!present && svgChild) {
              cy.wrap(svgChild).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
              cy.wait(200);
            }
          });

          cy.then(() => {
            const present2 = Cypress.$(this.modalWrapper + ':visible, ' + this.modalBody + ':visible').length > 0;
            if (!present2) return this.performNativeClick(clickable);
          });
        });
      });
    });
  }

  // Input setters and getters scoped to visible modal (Access parity)
  setName(name) {
    return cy.get(this.modalBody, { timeout: 10000 }).find(this.titleInput, { timeout: 10000 }).filter(':visible').first().clear({ force: true }).type(name, { force: true });
  }

  setDescription(text) {
    return cy.get(this.modalBody, { timeout: 10000 }).find(this.descriptionInput, { timeout: 10000 }).filter(':visible').first().clear({ force: true }).type(text, { force: true });
  }

  clickSave() {
    return cy.get(this.saveButton, { timeout: 10000 }).filter(':visible').first().click({ force: true });
  }

  clickCancel() {
    return cy.get(this.cancelButton, { timeout: 10000 }).filter(':visible').first().click({ force: true });
  }

  expectValidationMessage(text) {
    return cy.contains(text, { timeout: 10000 }).should('be.visible');
  }

  expectModalClosed({ timeout = 10000 } = {}) {
    return cy.get(this.modalBody, { timeout }).should('not.exist');
  }
}

export default new ConfigurationsActionsPage();