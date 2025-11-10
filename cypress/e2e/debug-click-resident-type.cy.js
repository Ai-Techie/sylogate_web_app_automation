// Diagnostic: find candidate edit targets in the first row and try multiple click strategies.
// Run only this spec and paste the Cypress Command Log output back here.

import SignInPage from '../../support/pageObjectModel/sign-inPage';

describe('Debug click: Edit Resident Type', () => {
  before(() => {
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      cy.visit('/signin');
      cy.get('form', { timeout: 15000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      // Select estate if shown
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      cy.url({ timeout: 20000 }).should('include', '/dashboard');
    });
  });

  it('diagnose which click strategy works for Edit icon (first row)', () => {
    const preferSelector = 'span[data-tooltip-id="residentType"][data-tooltip-content="Edit Resident Type"]';
    const classSelector = 'span._editIcon_132pa_49';
    const svgSelector = 'svg[data-id="resident-configuration-resident-type-edit-icon"]';
    const actionContainerSelector = 'div._actionsBtnDiv_132pa_44';

    cy.visit('/dashboard/oversight/configurations');

    // Wait for table
    cy.get('table, .table, .ant-table', { timeout: 15000 }).should('be.visible');

    // Alias the first data row
    cy.get('tbody tr', { timeout: 10000 }).first().as('firstRow');

    // Find candidates within the row and log their details
    cy.get('@firstRow').then(($row) => {
      const row = $row[0];

      const candidates = [
        { name: 'preferSpan', sel: preferSelector },
        { name: 'classSpan', sel: classSelector },
        { name: 'svg', sel: svgSelector },
        { name: 'actionContainer', sel: actionContainerSelector }
      ];

      candidates.forEach((c) => {
        const found = row.querySelector(c.sel);
        if (found) {
          const r = found.getBoundingClientRect();
          // eslint-disable-next-line no-console
          cy.log(`${c.name} found: selector="${c.sel}" visible=${!!(found.offsetWidth || found.offsetHeight)} rect=${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${Math.round(r.height)}`);
        } else {
          cy.log(`${c.name} NOT found with selector "${c.sel}"`);
        }
      });
    });

    // Helper: check modal presence quickly (non-failing)
    const modalPresent = () => Cypress.$('div[role="dialog"]:visible, div._modalWrapper_et6cx_1:visible, div._modalBody_et6cx_18:visible').length > 0;

    // Helper to run native dispatch in page context and return whether modal became present
    const nativeDispatch = (el) => {
      return cy.window({ log: false }).then((win) => {
        try {
          const rect = el.getBoundingClientRect();
          const cx = Math.round(rect.left + rect.width / 2);
          const cyCoord = Math.round(rect.top + rect.height / 2);
          const stacked = win.document.elementsFromPoint(cx, cyCoord) || [];
          const originals = [];
          for (const node of stacked) {
            if (node === el) break;
            originals.push({ node, orig: node.style && node.style.pointerEvents });
            try { node.style.pointerEvents = 'none'; } catch (e) { /* ignore */ }
          }
          const createEvent = (type) => new win.MouseEvent(type, {
            view: win, bubbles: true, cancelable: true, clientX: cx, clientY: cyCoord, button: 0
          });
          el.dispatchEvent(createEvent('mousemove'));
          el.dispatchEvent(createEvent('mouseover'));
          el.dispatchEvent(createEvent('pointerdown'));
          el.dispatchEvent(createEvent('mousedown'));
          el.dispatchEvent(createEvent('mouseup'));
          el.dispatchEvent(createEvent('click'));
          for (const entry of originals) {
            try { entry.node.style.pointerEvents = entry.orig || ''; } catch (e) { /* ignore */ }
          }
        } catch (err) {
          try { el.click(); } catch (e) { /* ignore */ }
        }
        // small delay to let UI respond
        return cy.wait(300).then(() => modalPresent());
      });
    };

    // Step through each candidate and try click strategies
    cy.get('@firstRow').then(($row) => {
      const row = $row[0];

      // Build an ordered list of candidate elements to test
      const elemsToTest = [];

      const preferEl = row.querySelector(preferSelector);
      if (preferEl) elemsToTest.push({ el: preferEl, label: preferSelector });

      const classEl = row.querySelector(classSelector);
      if (classEl && classEl !== preferEl) elemsToTest.push({ el: classEl, label: classSelector });

      const svgEl = row.querySelector(svgSelector);
      if (svgEl && svgEl !== preferEl && svgEl !== classEl) elemsToTest.push({ el: svgEl, label: svgSelector });

      const containerEl = row.querySelector(actionContainerSelector);
      if (containerEl && containerEl !== preferEl && containerEl !== classEl && containerEl !== svgEl) elemsToTest.push({ el: containerEl, label: actionContainerSelector });

      // If nothing found in-row, search globally and add found element(s)
      if (!elemsToTest.length) {
        const globalPrefer = document.querySelector(preferSelector);
        if (globalPrefer) elemsToTest.push({ el: globalPrefer, label: 'global:' + preferSelector });
        const globalSvg = document.querySelector(svgSelector);
        if (globalSvg) elemsToTest.push({ el: globalSvg, label: 'global:' + svgSelector });
      }

      if (!elemsToTest.length) {
        throw new Error('No candidate edit elements were found in row or globally.');
      }

      // Test each element sequentially
      Cypress._.forEach(elemsToTest, (candidate) => {
        const { el, label } = candidate;
        cy.log(`--- Testing candidate: ${label} ---`);

        // 1) Cypress click on element (wrap DOM node)
        cy.wrap(el).scrollIntoView({ offset: { top: -80 } }).click({ force: true });
        cy.wait(300).then(() => {
          cy.log(`After cypress.click on ${label}, modalPresent=${modalPresent()}`);
        });

        // If not open, try trigger sequence
        cy.then(() => {
          if (!modalPresent()) {
            cy.wrap(el).trigger('mousedown', { force: true }).trigger('mouseup', { force: true }).click({ force: true });
            cy.wait(300).then(() => {
              cy.log(`After trigger+click on ${label}, modalPresent=${modalPresent()}`);
            });
          }
        });

        // If still not open, run native dispatch and log result
        cy.then(() => {
          if (!modalPresent()) {
            return nativeDispatch(el).then((present) => {
              cy.log(`After nativeDispatch on ${label}, modalPresent=${present}`);
            });
          }
        });

        // If still not open, try clicking absolute page coordinates (dispatch MouseEvent at cx,cy)
        cy.then(() => {
          if (!modalPresent()) {
            return cy.window({ log: false }).then((win) => {
              const rect = el.getBoundingClientRect();
              const cx = Math.round(rect.left + rect.width / 2);
              const cyCoord = Math.round(rect.top + rect.height / 2);
              cy.log(`Attempting page coordinate click at ${cx},${cyCoord} for ${label}`);
              const nodeAt = win.document.elementFromPoint(cx, cyCoord);
              cy.log('elementFromPoint tag: ' + (nodeAt ? nodeAt.tagName : 'none'));
              // dispatch a native click at those coords
              try {
                const evt = new win.MouseEvent('click', { view: win, bubbles: true, cancelable: true, clientX: cx, clientY: cyCoord });
                win.document.elementFromPoint(cx, cyCoord).dispatchEvent(evt);
              } catch (e) {
                // ignore
              }
              return cy.wait(300).then(() => {
                cy.log(`After page-coordinate click on ${label}, modalPresent=${modalPresent()}`);
              });
            });
          }
        });

        // After testing this candidate, if modal opened, close it so subsequent tests run cleanly
        cy.then(() => {
          if (modalPresent()) {
            cy.log('Modal opened — attempting to close it via Cancel button to continue tests');
            // try clicking cancel inside modal
            const cancel = Cypress.$('button[data-id="resident-configuration-resident-type-cancel-button"]:visible, div[role="dialog"] button:contains("Cancel")').first();
            if (cancel && cancel.length) {
              cy.wrap(cancel).click({ force: true });
              cy.wait(300);
            } else {
              // try Escape
              cy.get('body').type('{esc}');
              cy.wait(300);
            }
            cy.log('Modal closed - continuing tests');
          } else {
            cy.log(`Candidate ${label} did not open modal`);
          }
        });
      }); // end forEach
    }); // end then(@firstRow)
  });
});