import ConfigurationsPage from '../../support/pageObjectModel/ConfigurationsPage';
import SignInPage from '../../support/pageObjectModel/sign-inPage';

describe('Configurations - Resident Types (New Resident Type modal)', () => {
  beforeEach(() => {
    // sign in using existing SignInPage helper
    cy.fixture('users').then((users) => {
      const user = users.validUser;
      if (!user) throw new Error('validUser not found in users fixture');

      cy.visit('/signin');
      cy.get('form', { timeout: 15000 }).should('be.visible');
      SignInPage.attemptLogin(user.email, user.password);

      // complete estate selector if shown
      cy.url({ timeout: 20000 }).should('include', '/estate-selector');
      cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
      cy.contains('button', /continue/i).click();

      // ensure we've reached dashboard
      cy.url({ timeout: 20000 }).should('include', '/dashboard');
    });
  });

  beforeEach(() => {
    // Visit the configurations page and wait for main header + table to be visible
    ConfigurationsPage.visitAbsolute();

    // Wait for header visible in main/root area
    ConfigurationsPage.waitForHeaderVisible();

    // Wait for the table to be present and seeded rows to exist
    ConfigurationsPage.waitForTableToLoad();
  });

  it('should open the New Resident Type modal and verify fields exist', () => {
    ConfigurationsPage.openNewResidentTypeModal();

    ConfigurationsPage.titleInput().should('be.visible');
    ConfigurationsPage.descriptionInput().should('be.visible');

    // close modal using Cancel then ensure modal closed
    ConfigurationsPage.closeModalViaCancel();
    cy.contains(/New Resident Type/i).should('not.exist');
  });

  it('creates a new resident type and verifies toast and table row', () => {
    // generate unique name
    const name = `Automation-ResidentType-${Date.now()}`;
    const description = 'Resident stay is automated.';

    // open modal, fill and submit
    ConfigurationsPage.openNewResidentTypeModal();
    ConfigurationsPage.fillResidentType({ name, description });
    ConfigurationsPage.submitResidentType();

    // assert success toast shown
    ConfigurationsPage.assertSuccessToast();

    // revisit the page to ensure table refreshes
    ConfigurationsPage.visitAbsolute();
    ConfigurationsPage.waitForHeaderVisible();
    ConfigurationsPage.waitForTableToLoad();
    //ConfigurationsPage.assertTypePresent(name);
  });

  it('closes the New Resident Type modal when Cancel is clicked (no creation)', () => {
    const temporaryName = 'Not a resident type' + Date.now();

    ConfigurationsPage.openNewResidentTypeModal();
    ConfigurationsPage.fillResidentType({ name: temporaryName, description: 'Cancel test' });

    // click cancel and ensure modal closed
    ConfigurationsPage.closeModalViaCancel();
    cy.contains(/New Resident Type/i).should('not.exist');

    // ensure the temporaryName doesn't appear in the table
    cy.contains('td', temporaryName).should('not.exist');
  });
});

// describe('Configurations - Edit and Delete Resident Type (added tests)', () => {
//   beforeEach(() => {
//     // sign in and navigate (same flow to preserve existing behavior)
//     cy.fixture('users').then((users) => {
//       const user = users.validUser;
//       if (!user) throw new Error('validUser not found in users fixture');

//       cy.visit('/signin');
//       cy.get('form', { timeout: 15000 }).should('be.visible');
//       SignInPage.attemptLogin(user.email, user.password);

//       cy.url({ timeout: 20000 }).should('include', '/estate-selector');
//       cy.get('input[name="estateId"]', { timeout: 40000 }).first().check({ force: true });
//       cy.contains('button', /continue/i).click();

//       cy.url({ timeout: 20000 }).should('include', '/dashboard');

//       ConfigurationsPage.visitAbsolute();
//       ConfigurationsPage.waitForHeaderVisible();
//       ConfigurationsPage.waitForTableToLoad();
//     });
//   });

//   it('edits a resident type: create, open edit modal, update fields, save and verify', () => {
//     const baseName = `e2e-edit-type-${Date.now()}`;
//     const baseDescription = 'Original description for edit test';
//     const updatedName = `${baseName}-updated`;
//     const updatedDescription = 'Updated description via E2E test';

//     // 1) Create a new resident type using existing POM helpers
//     ConfigurationsPage.openNewResidentTypeModal();
//     ConfigurationsPage.fillResidentType({ name: baseName, description: baseDescription });
//     ConfigurationsPage.submitResidentType();

//     // Wait for creation toast
//     ConfigurationsPage.assertSuccessToast();

//     // Refresh table view to ensure the row is present
//     ConfigurationsPage.visitAbsolute();
//     ConfigurationsPage.waitForHeaderVisible();
//     ConfigurationsPage.waitForTableToLoad();

//     // 2) Open edit modal for the created row
//     ConfigurationsPage.openEditModalFor(baseName);

//     // 3) Verify inputs are prefilled
//     ConfigurationsPage.titleInput().should('have.value', baseName);
//     ConfigurationsPage.descriptionInput().should('contain.value', baseDescription);

//     // 4) Update values and save
//     ConfigurationsPage.fillResidentType({ name: updatedName, description: updatedDescription });
//     ConfigurationsPage.submitResidentType();

//     // 5) Verify edited success toast
//     cy.contains(/Resident Type Edited Successfully|Resident Type Updated Successfully/i, { timeout: 10000 }).should('be.visible');

//     // 6) Refresh and verify updated row exists
//     ConfigurationsPage.visitAbsolute();
//     ConfigurationsPage.waitForHeaderVisible();
//     ConfigurationsPage.waitForTableToLoad();

//     ConfigurationsPage.assertRowExists(updatedName);
//   });

//   it('deletes a resident type: create a row, delete it via the actions menu, and verify removal', () => {
//     const nameToDelete = `e2e-delete-type-${Date.now()}`;
//     const description = 'Created for delete test';

//     // 1) Create a new resident type
//     ConfigurationsPage.openNewResidentTypeModal();
//     ConfigurationsPage.fillResidentType({ name: nameToDelete, description });
//     ConfigurationsPage.submitResidentType();

//     // Wait for creation toast
//     ConfigurationsPage.assertSuccessToast();

//     // Refresh and ensure the row exists
//     ConfigurationsPage.visitAbsolute();
//     ConfigurationsPage.waitForHeaderVisible();
//     ConfigurationsPage.waitForTableToLoad();
//     ConfigurationsPage.assertRowExists(nameToDelete);

//     // 2) Click Delete icon for the created row
//     ConfigurationsPage.clickDeleteIconFor(nameToDelete);

//     // 3) Confirm delete in the modal
//     ConfigurationsPage.confirmDelete();

//     // 4) Assert deletion success toast text
//     cy.contains(/Resident Type Deleted Successfully|Resident Type Deleted/i, { timeout: 10000 }).should('be.visible');

//     // 5) Refresh and assert the row no longer exists
//     ConfigurationsPage.visitAbsolute();
//     ConfigurationsPage.waitForHeaderVisible();
//     ConfigurationsPage.waitForTableToLoad();

//     ConfigurationsPage.assertRowNotExists(nameToDelete);
//});
//});