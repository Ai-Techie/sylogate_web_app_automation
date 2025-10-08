class DashboardPage {
  visit() {
    return cy.visit('/'); // login redirect to dashboard
  }

  header() {
    return cy.contains('h1, h2', 'Overview');
  }
}

  it('should display the correct page title and welcome text', () => {
    cy.contains('Overview').should('be.visible');
    cy.contains('Welcome to Sylogate system').should('be.visible');
  });

  it('should display dashboard statistics', () => {
    cy.contains('Total Residents').parent().contains('10').should('be.visible');
    cy.contains('Access Points').parent().contains('5').should('be.visible');
    cy.contains('Reports this Month').parent().contains('1').should('be.visible');
    cy.contains('Invites Created').parent().contains('75').should('be.visible');
  });

  it('should have working navigation menu', () => {
    const menuItems = [
      'Overview',
      'Access Management',
      'Residents Management',
      'Estate Management',
      'Security Management',
      'Communication',
      'Support & Resources'
    ];

    menuItems.forEach(item => {
      cy.contains(item).should('be.visible').click();
      cy.url().should('include', item.toLowerCase().replace(/\s+/g, '-'));
      cy.go('back'); // return to dashboard
    });
  });

  it('should allow estate selection from dropdown', () => {
    cy.get('button').contains('Gozade Estates').click(); 

    // Dropdown should open and show options
    cy.get('ul[role="menu"] li').first().click(); 
    cy.get('button').contains('Gozade Estates').should('be.visible'); // still selected or updated
  });

  it('should open Insights panel when clicked', () => {
    cy.contains('Insights').click();
    cy.get('.insights-panel').should('exist'); // Search for a better selector
  });

  it('should show security alerts with severity indicators', () => {
    cy.contains('Latest Security Alerts').should('be.visible');
    ['High', 'Medium', 'Low'].forEach(level => {
      cy.contains(level).should('be.visible');
    });
    cy.contains('See all').click();
    cy.url().should('include', '/alerts');
    cy.go('back');
  });

  it('should display Reports By Category chart', () => {
    cy.contains('Reports By Category').should('be.visible');
    cy.get('canvas').should('exist'); // if chart rendered in canvas
    // Example interaction: change year
    cy.get('select').select('2024');
    cy.get('select').should('have.value', '2024');
  });

  it('should display logged-in user info and allow logout', () => {
    cy.get('header').within(() => {
      cy.contains('Ngozi Ogudu').should('be.visible').click();
    });
    cy.contains('Logout').click(); // if logout button exists
    cy.url().should('include', '/login'); 
  });

  it('should show notifications when bell icon is clicked', () => {
    cy.get('header').find('button[aria-label="notifications"]').click();
    cy.get('.notification-list').should('be.visible'); // Replace with actual selector
  });

