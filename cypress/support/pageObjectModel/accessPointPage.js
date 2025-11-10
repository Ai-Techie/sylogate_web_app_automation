
class AccessPointsPage {
    // Method to visit the Access Points page
  visit() {
    // access point url
    return cy.visit('/dashboard/access-control/access-management');
  }

newAccessPointButton() {
  // button with svg and text "New Access Point"
  return cy.contains('button', /New\s*Access\s*Point/i, { timeout: 100000 });
}

// Selector for "Add Access Point" button
get addAccessPointButton() {
  return cy.get('button[data-id="access-management-access-points-add-access-point-button"]');
}

  // Selector for Access Point Name input
  get accessPointNameInput() {
    return cy.get('[data-id="name-input"]');
  }

  // Selector for Description input
  get descriptionInput() {
    return cy.get('[data-id="description-input"]');
  }

  // Selector for Entry checkbox
  get entryCheckbox() {
    return cy.get('[data-id="isEntry-checkbox"]');
  }

  // Selector for Exit checkbox
  get exitCheckbox() {
    return cy.get('[data-id="isExit-checkbox"]');
  }

  // Selector for Main Access Point toggle (assumes a switch or checkbox within label text)
  get mainAccessPointToggle() {
    // This finds the element related to "Main Access Point?"
    return cy.contains('Main Access Point?').parent().find('input[type="checkbox"], [role="switch"], [type="checkbox"]');
  }

  // Selector for Visitor Allowed toggle (assumes a switch or checkbox within label text)
  get visitorAllowedToggle() {
    return cy.contains('Visitor Allowed?').parent().find('input[type="checkbox"], [role="switch"], [type="checkbox"]');
  }

  // Selector for Save button
  get saveButton() {
    return cy.contains('button', 'Save');
  }

  // Selector for Cancel button
  get cancelButton() {
    return cy.contains('button', 'Cancel');
  }

  // Selector for Access Name error message
  get accessNameError() {
    return cy.get('[label="Access Point Name"]').find('.error');
  }

  // Method to fill the Add Access Point form
  fillAccessPointForm(name, description, entry = false, exit = false, mainAccess = false, visitorAllowed = false) {
    this.accessPointNameInput.clear().type(name);
    this.descriptionInput.clear().type(description);
    if (entry) this.entryCheckbox.check();
    if (exit) this.exitCheckbox.check();
    if (mainAccess) this.mainAccessPointToggle.check({ force: true });
    if (visitorAllowed) this.visitorAllowedToggle.check({ force: true });
  }
}

export default new AccessPointsPage();