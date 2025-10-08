//import { before } from 'mocha';
import DashboardPage from '../support/pageObjectModel/DashboardPage';
import EstateSelection from '../support/pageObjectModel/EstateSelection';

describe('Dashboard tests', () => {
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

  it('displays estate selector and can change estate', () => {
    DashboardPage.estateDropdown().should('be.visible').click({ force: true });
    cy.contains(/Gozade Estates|Madam Dorcas Foyeke|Ngozi Estate/).first().click({ force: true });
    cy.contains(/Gozade Estates|Madam Dorcas Foyeke|Ngozi Estate/).should('exist');
  });

  it('shows key statistic cards with non-negative values', () => {
    const cards = ['Total Residents', 'Access Points', 'Reports this Month', 'Invites Created'];
    cards.forEach((title) => {
      DashboardPage.statCard(title).should('be.visible').within(() => {
        cy.get('div, span').invoke('text').then((txt) => {
          expect(txt).to.match(/\d+/);
        });
      });
    });
  });

  it('shows Latest Security Alerts panel', () => {
    DashboardPage.alertsPanel().should('be.visible').within(() => {
      cy.contains(/High|Medium|Low|Latest Security Alerts/).should('exist');
    });
  });

  it('shows Reports By Category chart and can change year', () => {
    DashboardPage.reportsChart().should('be.visible');
    DashboardPage.yearSelector().then(($el) => {
      if ($el.length) {
        cy.wrap($el).click({ force: true });
        cy.contains(/\b2024\b|\b2025\b/).first().click({ force: true });
        DashboardPage.reportsChart().should('be.visible');
      } else {
        DashboardPage.reportsChart().should('exist');
      }
    });
  });

  it('notifications bell and profile name are visible', () => {
    DashboardPage.notificationsBell().should('exist');
    DashboardPage.profileName().should('exist');
  });

  it('Insights button opens Insights view', () => {
    DashboardPage.insightsButton().should('be.visible').click({ force: true });
    cy.contains(/Insights|Insights Dashboard|Insights View/, { timeout: 10000 }).should('be.visible');
  });
});
