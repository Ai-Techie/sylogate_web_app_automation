class DashboardPage {
  visit() {
    return cy.visit('/'); // login redirect to dashboard
  }

  header() {
    return cy.contains('h1, h2', 'Overview');
  }

  estateDropdown() {
  
    // Fallbacks:
    // 1) react-select container class (common pattern)
    // 2) visible text match (works if the selected estate text is visible)
    return (
      //cy.contains('Gozade Estates', { timeout: 10000 }).then(() =>
        cy.get('.css-b62m3t-container, .react-select__control', { timeout: 10000 }).then(() =>
          cy.contains(/Estates|Gozade Estates|Madam Dorcas Foyeke|Ngozi Estate/i, { timeout: 10000 })

        )
      );
  }

  selectEstate(name) {
    // open dropdown (if it's a control) then click the option by visible text
    this.estateDropdown().then(($el) => {
      // ensure clickable element is clicked
      cy.wrap($el).click({ force: true });

      // try react-select menu, otherwise find by visible text
      cy.get('.react-select__menu, .css-1pahdxg-menu', { timeout: 8000 })
        .contains(name, { timeout: 8000 })
        .click({ force: true })
        .then(() => {
          // fallback: click the visible text anywhere
          cy.contains(name, { timeout: 8000 }).click({ force: true });
        });
    });
  }

  statCard(title) {
    // find a card by its title text
    return cy.contains(title).closest('div');
  }

  insightsButton() {
    return cy.contains('button', 'Insights');
  }

  // Use safer queries for notification and profile
  notificationsBell() {
    return cy.get('body').then(($body) => {
      if ($body.find('button[aria-label*="notification"]').length) {
        return cy.get('button[aria-label*="notification"]').first();
      }
      // fallback: find any button with a numeric badge inside
      if ($body.find('.notification-badge, .badge').length) {
        return cy.get('button').has('.notification-badge, .badge').first();
      }
      return cy.get('button').contains(/\d/).first();
    });
  }

  profileName() {
    return cy.get('header, nav, body').contains(/Ngozi|Estate Staff|Profile/i).first();
  }

  alertsPanel() {
    return cy.contains(/Latest Security Alerts|Security Alerts/i).closest('div');
  }

  reportsChart() {
    return cy.contains(/Reports By Category|Reports this Month/i).closest('div');
  }

  yearSelector() {
    return cy.get('body').then(($body) => {
      if ($body.find('select').length) return cy.get('select').first();
      return cy.contains(/\b202[0-9]\b|Year/i).first();
    });
  }
}

export default new DashboardPage();