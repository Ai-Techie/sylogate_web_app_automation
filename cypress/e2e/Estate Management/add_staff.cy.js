
import SignInPage from '../../support/pageObjectModel/sign-inPage';
import StaffPage from '../../support/pageObjectModel/staffPage';

const STAFF_MANAGEMENT_URL = '/dashboard/estate-management/staff-management?tab=estate-staff';

describe('Staff Management - add, edit & delete estate staff', () => {
  beforeEach(() => {
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('Fixture users.validUser not found');
      cy.visit('/signin');
      cy.get('form', { timeout: 10000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      cy.url({ timeout: 30000 }).should('include', '/dashboard');

      // navigate to Staff Management page
      StaffPage.visitStaffManagement();
      cy.contains(/Staff Management|Estate Staff/i, { timeout: 10000 }).should('exist');
    });
  });

  it('creates a new estate staff and verifies it appears in the list (Phone Number access)', () => {
    const rand = Math.floor(Math.random() * 9000) + 1000;
    const email = `e2e.staff${Date.now()}${rand}@example.com`;
    const firstName = `E2EFirst${rand}`;
    const lastName = `E2ELast${rand}`;
    const phone = `0706${Math.floor(1000000 + Math.random() * 9000000)}`;

    StaffPage.clickAddStaff();

    StaffPage.fillStaffForm({
      email,
      firstName,
      lastName,
      genderText: null, // pick first gender option
      phoneNumber: phone,
      roleText: null, // pick first role option
      accessMethod: 'PHONE_NUMBER'
    });

    StaffPage.clickCreate();

    StaffPage.assertStaffCreated();
    StaffPage.assertStaffInList({ email });
  });

  it('creates a new estate staff and verifies it appears in the list (Access Code access)', () => {
    const rand = Math.floor(Math.random() * 9000) + 1000;
    const email = `e2e.staff.accesscode.${Date.now()}${rand}@example.com`;
    const firstName = `E2EFirstAC${rand}`;
    const lastName = `E2ELastAC${rand}`;
    const phone = `0708${Math.floor(1000000 + Math.random() * 9000000)}`;

    StaffPage.clickAddStaff();

    StaffPage.fillStaffForm({
      email,
      firstName,
      lastName,
      genderText: null,
      phoneNumber: phone,
      roleText: null,
      accessMethod: 'ACCESS_CODE'
    });

    StaffPage.clickCreate();

    StaffPage.assertStaffCreated();
    StaffPage.assertStaffInList({ email });
  });

  it('edits the first staff in the list and saves updates (firstName, lastName, gender, phone, role)', () => {
    // capture the first row's email for later verification
    cy.get('table tbody tr').first().as('firstRow');
    cy.get('@firstRow').find('td').eq(2).invoke('text').then((rowEmail) => {
      const rand = Math.floor(Math.random() * 9000) + 1000;
      const newFirst = `EditedFirst${rand}`;
      const newLast = `EditedLast${rand}`;
      const newPhone = `0709${Math.floor(1000000 + Math.random() * 9000000)}`;

      // Click the Edit icon for the first row
      cy.get('@firstRow').scrollIntoView().then(($row) => {
        cy.wrap($row).find('td').last().scrollIntoView({ offset: { top: -50, left: 0 } });
        cy.wrap($row).find('span[data-tooltip-id="estateStaff-tooltip"]').first().then(($icon) => {
          if ($icon.is(':visible')) {
            cy.wrap($icon).click().then(() => cy.wait(250));
            return;
          }
          const $parentBtn = $icon.closest('button');
          if ($parentBtn && $parentBtn.length) {
            cy.wrap($parentBtn).click({ force: true }).then(() => cy.wait(250));
            return;
          }
          cy.wrap($icon).then(($el) => {
            const node = $el[0];
            return cy.window({ log: false }).then((win) => {
              node.dispatchEvent(new win.MouseEvent('mousedown', { bubbles: true, cancelable: true, view: win, button: 0 }));
              node.click();
            }).then(() => cy.wait(250));
          });
        });
      });

      // Wait for the Edit modal to appear
      cy.contains(/Edit\s+Staff|Edit\s*Staff/i, { timeout: 8000 }).should('be.visible');

      // Update fields inside the modal
      // First Name
      cy.get('input[name="firstName"]', { timeout: 7000 }).should('be.visible').clear({ force: true }).type(newFirst, { force: true });

      // Last Name
      cy.get('input[name="lastName"]', { timeout: 7000 }).should('be.visible').clear({ force: true }).type(newLast, { force: true });

      // Select Gender
      StaffPage.selectOptionByDataId('gender-input', 'Female');

      // Phone Number
      cy.get('input[name="phoneNumber"]', { timeout: 7000 }).should('be.visible').clear({ force: true }).type(newPhone, { force: true });

      // Select Role
      StaffPage.selectOptionByDataId('role-input', 'Staff');

      // Click Save button
      cy.contains('button', /^Save$/i, { timeout: 7000 }).filter(':visible').first().click({ force: true });

      // Wait for the success toast to ensure the update completed
      cy.contains(/Estate Staff Updated Successfully/i, { timeout: 10000 }).should('be.visible');

      // a pause to allow table refresh
      cy.wait(500);

      // Trim and verify rowEmail is not empty
      const rowEmailTrimmed = String(rowEmail || '').trim();
      if (!rowEmailTrimmed) {
        throw new Error('rowEmail is empty — cannot verify updated row');
      }

      // Find the row by the email cell and assert updated values in that row
      // cy.get('table', { timeout: 10000 })
      //   .contains('td', rowEmailTrimmed, { timeout: 10000 })
      //   .parents('tr')
      //   .first()
      //   .within(() => {
      //     cy.get('td').then(($cells) => {
      //       cy.wrap($cells).contains(newFirst).should('exist');
      //       cy.wrap($cells).contains(newLast).should('exist');
      //       cy.wrap($cells).contains(newPhone).should('exist');
          });
        });

  it('deletes the first staff in the list and verifies removal', () => {
    // locate the first table row and capture its email cell text for later verification
    cy.get('table tbody tr').first().as('firstRow');
    cy.get('@firstRow').find('td').eq(2).invoke('text').then((rowEmail) => {
      const rowEmailTrimmed = String(rowEmail || '').trim();
      if (!rowEmailTrimmed) {
        throw new Error('Captured row email is empty — cannot proceed with delete test');
      }

      // Scroll the row into view and the actions cell into view
      cy.get('@firstRow').scrollIntoView().then(($row) => {
        cy.wrap($row).find('td').last().scrollIntoView({ offset: { top: -50, left: 0 } });

        // Find the Delete icon
        cy.wrap($row).find('span[data-tooltip-id="estateStaff-tooltip"][data-tooltip-content="Delete Staff"]').first().then(($icon) => {
          // click the icon
          if ($icon.is(':visible')) {
            cy.wrap($icon).click().then(() => cy.wait(200));
            return;
          }

          const $parentBtn = $icon.closest('button');
          if ($parentBtn && $parentBtn.length) {
            cy.wrap($parentBtn).click({ force: true }).then(() => cy.wait(200));
            return;
          }

          // dispatch native click event as last resort
          cy.wrap($icon).then(($el) => {
            const node = $el[0];
            return cy.window({ log: false }).then((win) => {
              node.dispatchEvent(new win.MouseEvent('mousedown', { bubbles: true, cancelable: true, view: win, button: 0 }));
              node.click();
            }).then(() => cy.wait(200));
          });
        });
      });

      // Wait for Delete confirmation modal to appear
      cy.contains(/Do you want to delete this Staff\?|Do you want to delete this staff\?/i, { timeout: 8000 }).should('be.visible');

      // Click the Delete button inside the modal (red Delete button)
      cy.contains('button', /^Delete$/i, { timeout: 7000 }).filter(':visible').first().click({ force: true });

      // Assert success toast appears
      cy.contains(/Staff Deleted Successfully|Estate Staff Deleted Successfully/i, { timeout: 10000 }).should('be.visible');

      // Wait briefly for the table to refresh
      cy.wait(500);

      // Verify that the previously-captured email is no longer present in the table.
      // Use a DOM check inside a Cypress .then() (do NOT chain .catch on Cypress commands).
      cy.get('table', { timeout: 10000 }).then(($table) => {
        // Use the table DOM to check for any td whose trimmed text exactly matches rowEmailTrimmed
        const allTds = Array.from($table.find('td'));
        const found = allTds.some(td => (td.textContent || '').trim() === rowEmailTrimmed);
        expect(found, `Deleted email "${rowEmailTrimmed}" should not be present in table`).to.be.false;
      });
    });
  });
});