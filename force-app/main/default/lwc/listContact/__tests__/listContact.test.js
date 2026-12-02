
import { createElement } from '@lwc/engine-dom';
import ListContact from 'c/listContact';
import getContactByAccountId from '@salesforce/apex/ContactController.getContactByAccountId';
import { deleteRecord } from 'lightning/uiRecordApi';
import LightningConfirm from 'lightning/confirm';

jest.mock(
    '@salesforce/apex/ContactController.getContactByAccountId',
    () => {
        const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest');

        return {
            default: createApexTestWireAdapter(jest.fn())
        };
    },
    { virtual: true }
);

jest.mock('lightning/uiRecordApi', () => ({
    deleteRecord: jest.fn()
}));

jest.mock('lightning/confirm', () => ({
    open: jest.fn()
}));

describe('c-list-contact', () => {

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    it('deve abrir o formulário ao clicar em Novo contato', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const botoes = element.shadowRoot.querySelectorAll('lightning-button');

        const botaoNovo = [...botoes].find(
            botao => botao.label === 'Adicionar Contato'
        );

        expect(botaoNovo).not.toBeNull();

        botaoNovo.click();
        await Promise.resolve();

        const formulario = element.shadowRoot.querySelector('lightning-record-edit-form');

        expect(formulario).not.toBeNull();
    });

    it('deve renderizar o botão Novo contato', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const botoes = element.shadowRoot.querySelectorAll('lightning-button');

        expect(botoes.length).toBeGreaterThan(0);
    });

    it('deve renderizar a tabela de contatos', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const datatable = element.shadowRoot.querySelector('lightning-datatable');

        expect(datatable).not.toBeNull();
    });

    it('deve renderizar o componente', () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);

        expect(element).not.toBeNull();
    });

    it('deve fechar o formulário ao clicar no botão Fechar', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const botoes = element.shadowRoot.querySelectorAll('lightning-button');

        const botaoNovo = [...botoes].find(
            botao => botao.label === 'Adicionar Contato'
        );

        expect(botaoNovo).not.toBeNull();
        botaoNovo.click();

        await Promise.resolve();

        const botaoFechar = element.shadowRoot.querySelector('lightning-button-icon');

        expect(botaoFechar).not.toBeNull();
        botaoFechar.click();

        await Promise.resolve();

        const formulario = element.shadowRoot.querySelector('lightning-record-edit-form');

        expect(formulario).toBeNull();
    });

    it('deve abrir a edição de um contato', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const datatable = element.shadowRoot.querySelector('lightning-datatable');

        datatable.dispatchEvent(new CustomEvent('rowaction', {
            detail: {
                action: { name: 'edit' },
                row: {
                    Id: '003000000000001AAA',
                    Phone: '(19) 98765-4321'
                }
            }
        }));

        await Promise.resolve();

        const formulario = element.shadowRoot.querySelector('lightning-record-edit-form');

        expect(formulario).not.toBeNull();

        const campoConta = element.shadowRoot.querySelector(
            'lightning-input-field[field-name="AccountId"]'
        );

        expect(campoConta).toBeNull();
    });

    it('deve pesquisar contato pelo nome', async () => {
        const element = createElement('c-list-contact', {
            is: ListContact
        });

        element.recordId = '001000000000001AAA';

        document.body.appendChild(element);
        await Promise.resolve();

        getContactByAccountId.emit([
            {
                Id: '003000000000001AAA',
                Name: 'João Silva',
                Email: 'joao@email.com',
                Phone: '(19) 98765-4321'
            },
            {
                Id: '003000000000002AAA',
                Name: 'Maria Souza',
                Email: 'maria@email.com',
                Phone: '(19) 91234-5678'
            }
        ]);

        await Promise.resolve();

        const campos = element.shadowRoot.querySelectorAll('lightning-input');

        const campoPesquisa = [...campos].find(
            campo => campo.label === 'Buscar contato'
        );

        expect(campoPesquisa).not.toBeNull();

        campoPesquisa.value = 'João';
        campoPesquisa.dispatchEvent(new CustomEvent('change'));

        await Promise.resolve();

        const datatable = element.shadowRoot.querySelector('lightning-datatable');

        expect(datatable.data).toHaveLength(1);
        expect(datatable.data[0].Name).toBe('João Silva');
    });

    it('deve excluir um contato quando confirmado', async () => {
        LightningConfirm.open.mockResolvedValue(true);
        deleteRecord.mockResolvedValue();

        const element = createElement('c-list-contact', {
            is: ListContact
        });

        document.body.appendChild(element);
        await Promise.resolve();

        const datatable = element.shadowRoot.querySelector('lightning-datatable');

        datatable.dispatchEvent(new CustomEvent('rowaction', {
            detail: {
                action: { name: 'delete' },
                row: {
                    Id: '003000000000001AAA'
                }
            }
        }));

        await Promise.resolve();
        await Promise.resolve();

        expect(LightningConfirm.open).toHaveBeenCalled();
        expect(deleteRecord).toHaveBeenCalledWith('003000000000001AAA');

        
    });

    it('não deve excluir um contato quando a exclusão for cancelada', async () => {
    LightningConfirm.open.mockResolvedValue(false);

    const element = createElement('c-list-contact', {
        is: ListContact
    });

    document.body.appendChild(element);
    await Promise.resolve();

    const datatable = element.shadowRoot.querySelector('lightning-datatable');

    datatable.dispatchEvent(new CustomEvent('rowaction', {
        detail: {
            action: { name: 'delete' },
            row: {
                Id: '003000000000001AAA'
            }
        }
    }));

    await Promise.resolve();
    await Promise.resolve();

    expect(LightningConfirm.open).toHaveBeenCalled();
    expect(deleteRecord).not.toHaveBeenCalled();
});

it('deve tratar erro ao excluir um contato', async () => {
    LightningConfirm.open.mockResolvedValue(true);

    deleteRecord.mockRejectedValue({
        body: {
            message: 'Erro ao excluir contato'
        }
    });

    const element = createElement('c-list-contact', {
        is: ListContact
    });

    document.body.appendChild(element);
    await Promise.resolve();

    const datatable = element.shadowRoot.querySelector('lightning-datatable');

    datatable.dispatchEvent(new CustomEvent('rowaction', {
        detail: {
            action: { name: 'delete' },
            row: {
                Id: '003000000000001AAA'
            }
        }
    }));

    await Promise.resolve();
    await Promise.resolve();

    expect(deleteRecord).toHaveBeenCalledWith('003000000000001AAA');
});

});


