// <reference types="cypress" />

import DashboardPage2 from '../support/pageObjectModel/DashboardPage2';
import EstateSelection from '../support/pageObjectModel/EstateSelection';
describe('Sylogate Dashboard Tests', () => {

 before(() => {
     // A reusable login helper (defined in cypress/support/commands.js)
     // This should visit /signin and perform login via your SignInPage POM.
     cy.login(); // implement this command (see commands.js snippet below)
 
     // wait for redirect to estate selector, then choose estate and continue
     cy.url({ timeout: 20000 }).should('include', '/estate-selector');
 
     cy.get('input[name="estateId"][value="66919b1ced46d70cb74de003"]', { timeout: 20000 })
       .check({ force: true })
       .should('be.checked');
 
     EstateSelection.clickContinue();
 
     // confirm dashboard loaded
     cy.url({ timeout: 20000 }).should('include', '/dashboard');
   });
 
   it('shows Overview header', () => {
     cy.contains('Overview', { timeout: 10000 }).should('be.visible');
   });

  it('should display dashboard title and welcome text', () => {
    DashboardPage.overviewTitle().should('be.visible');
    DashboardPage.welcomeText().should('be.visible');
  });

  it('should verify dashboard statistics', () => {
    DashboardPage.verifyDashboardStats();
  });

  it('should test navigation menu', () => {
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
      DashboardPage.clickMenuItem(item);
      cy.url().should('include', item.toLowerCase().replace(/\s+/g, '-'));
      cy.go('back');
    });
  });

  it('should switch estates from dropdown', () => {
    DashboardPage.selectEstate(1);
    DashboardPage.estateDropdown().should('be.visible');
  });

  it('should open insights panel', () => {
    DashboardPage.openInsights();
    cy.get('.insights-panel').should('exist'); //I need to adjust selector
  });

  it('should open alerts page', () => {
    DashboardPage.viewAllAlerts();
    cy.url().should('include', '/alerts');
  });

  it('should change report year filter', () => {
    DashboardPage.changeReportYear(2024);
    DashboardPage.yearSelect().should('have.value', '2024');
  });

  it('should logout successfully', () => {
    DashboardPage.logout();
    cy.url().should('include', '/login');
  });

  it('should open notifications panel', () => {
    DashboardPage.openNotifications();
  });

});
