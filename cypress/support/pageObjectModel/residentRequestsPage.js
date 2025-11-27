
class ResidentRequestsPage {
  // Return the tab container element for a given tab label
  getTabByLabel(label) {
    // find the label text inside a <p>, then get its parent container
    return cy.contains('p', label, { timeout: 7000 }).parent();
  }

  // Click a tab by visible label text
  clickTabByLabel(label) {
    return this.getTabByLabel(label)
      .should('be.visible')
      .scrollIntoView()
      .click({ force: true });
  }

  // Assert that a tab becomes active
  assertTabIsActive(label) {
    return this.getTabByLabel(label).should('have.class', '_activeTab_w744i_73');
  }
}

export default new ResidentRequestsPage();