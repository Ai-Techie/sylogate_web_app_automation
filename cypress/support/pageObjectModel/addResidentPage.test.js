import addResidentPage from './addResidentPage';

describe('AddResidentPage - selectAccessGroup', () => {
    beforeEach(() => {
        // Stub cy.get and cy.contains for isolation
        cy.stub(Cypress, 'cy', cy);
        cy.visit('about:blank'); // Dummy visit for Cypress context
    });

    it('should select an access group from a native <select> dropdown', () => {
        cy.document().then((doc) => {
            const select = doc.createElement('select');
            select.setAttribute('data-cy', 'access-group-dropdown');
            const option = doc.createElement('option');
            option.text = 'Admin';
            select.appendChild(option);
            doc.body.appendChild(select);
        });

        addResidentPage.selectAccessGroup('Admin');
        cy.get('[data-cy="access-group-dropdown"]').should('have.value', 'Admin');
    });

    it('should select an access group from a custom dropdown', () => {
        cy.document().then((doc) => {
            const dropdown = doc.createElement('div');
            dropdown.className = 'access-group-control';
            dropdown.textContent = 'Select group';
            doc.body.appendChild(dropdown);

            const menu = doc.createElement('div');
            menu.className = 'react-select__menu';
            const option = doc.createElement('div');
            option.textContent = 'User';
            menu.appendChild(option);
            doc.body.appendChild(menu);
        });

        addResidentPage.selectAccessGroup('User');
        cy.get('.react-select__menu').contains('User').should('exist');
    });

    it('should fallback to finding the option anywhere if menu not found', () => {
        cy.document().then((doc) => {
            const dropdown = doc.createElement('div');
            dropdown.className = 'access-group-control';
            doc.body.appendChild(dropdown);

            const option = doc.createElement('div');
            option.textContent = 'Guest';
            doc.body.appendChild(option);
        });

        addResidentPage.selectAccessGroup('Guest');
        cy.contains('Guest').should('exist');
    });
});