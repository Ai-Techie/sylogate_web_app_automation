//cypress/support/pageObjects/EstateSelection.js
// Select Estate Page Elements
class EstateSelection {
  // Select an estate by its visible name
  selectEstate(estateName) {
    cy.contains('.MuiTypography-root', estateName)
      .parents('label')
      .find('input[type="radio"]')
      .check({ force: true });
  }

  // Click the Continue button
  clickContinue() {
    cy.contains('button', 'Continue').click();
  }
}

export default new EstateSelection();